from __future__ import annotations
import logging
from typing import Optional, Dict, Any, List
from sqlalchemy import create_engine, text, inspect
from sqlalchemy.engine import Engine
from sqlalchemy.exc import SQLAlchemyError
from sqlalchemy.engine import URL
from datetime import datetime


logger = logging.getLogger(__name__)


class UserDBConnection:
    SUPPORTED_DB_TYPES = {
        'postgresql+psycopg2': 'PostgreSQL',
    }

    DEFAULT_POOL_CONFIG = {
        'pool_size': 5,
        'max_overflow': 10,
        'pool_timeout': 30,
        'pool_recycle': 3600
    }

    MAX_RETRIES = 3
    RETRY_DELAY = 2

    host: str
    port: int
    user_name: str
    password: str
    dbname: str
    engine_name: str
    engine: Optional[Engine]

    def __init__(self, host: str, port: int, user_name: str, password: str, dbname: str, engine_name: str):
        self.host = host
        self.port = int(port)
        self.user_name = user_name
        self.password = password
        self.dbname = dbname
        self.engine_name = engine_name
        self.engine = None
        self._last_connection_time: Optional[datetime] = None

    def validate_credentials(self) -> bool:
        if not isinstance(self.host, str) or not self.host.strip():
            raise ValueError("host должен быть непустой строкой.")
        if not isinstance(self.port, int) or not (1 <= self.port <= 65535):
            raise ValueError("port должен быть целым числом в диапазоне 1-65535.")
        if not isinstance(self.user_name, str) or not self.user_name.strip():
            raise ValueError("username должен быть непустой строкой.")
        if not isinstance(self.dbname, str) or not self.dbname.strip():
            raise ValueError("dbname должен быть непустой строкой.")
        if self.engine_name not in self.SUPPORTED_DB_TYPES:
            raise ValueError(f"engine_name '{self.engine_name}' не поддерживается.")
        return True

    def set_connection(self) -> bool:
        self.validate_credentials()

        connection_data = URL.create(
            drivername=self.engine_name,
            username=self.user_name,
            password=self.password,
            host=self.host,
            port=self.port,
            database=self.dbname
        )

        pool_cfg = self.DEFAULT_POOL_CONFIG.copy()

        try:
            engine = create_engine(
                connection_data,
                pool_size=pool_cfg['pool_size'],
                max_overflow=pool_cfg['max_overflow'],
                pool_timeout=pool_cfg['pool_timeout'],
                echo=False,
                pool_recycle=pool_cfg['pool_recycle']
            )

            with engine.connect() as db_connection:
                init_query_result = db_connection.execute(text('SELECT 1;'))
                self.engine = engine
                self._last_connection_time = datetime.utcnow()
                return True

        except SQLAlchemyError as err:
            logger.error(f'Connection error! {err}')
            raise ConnectionError(f"Не удалось подключиться к БД: {err}")

    def is_connected(self) -> bool:
        if self.engine is None:
            return False
        try:
            with self.engine.connect() as conn:
                conn.execute(text('SELECT 1;'))
            return True
        except SQLAlchemyError:
            return False

    def disconnect(self) -> None:
        try:
            if self.engine is not None:
                self.engine.dispose()
        finally:
            self.engine = None
            self._last_connection_time = None

    def reconnect(self, max_retries: int | None = None) -> bool:
        retries = max_retries if max_retries is not None else self.MAX_RETRIES
        last_err = None
        for attempt in range(1, retries + 1):
            try:
                self.disconnect()
                if attempt > 1:
                    import time
                    time.sleep(self.RETRY_DELAY)
                self.set_connection()
                return True
            except Exception as e:
                last_err = e
                logger.warning(f"Reconnect attempt {attempt}/{retries} failed: {e}")
        raise ConnectionError(f"Не удалось переподключиться после {retries} попыток: {last_err}")

    def get_engine(self) -> Engine:
        if self.engine is None:
            raise RuntimeError("Нет активного подключения.")
        return self.engine


    def get_related_tables_for_visualization(
        self, 
        schema: str = 'public',
        start_table: str = None
    ) -> Dict[str, Any]:
        """
        Получить выбранную таблицу и все связанные с ней таблицы для визуализации.
        Если связей нет - возвращает только выбранную таблицу.
        Возвращает структуру с таблицами, колонками, связями и позициями для рисования.
        """
        if not self.engine:
            raise ValueError("Подключение не установлено. Вызови set_connection() сначала.")
        
        if not start_table:
            raise ValueError("Параметр start_table обязателен")

        inspector = inspect(self.engine)
        
        # ===== 1. Получи все таблицы в схеме =====
        all_tables = inspector.get_table_names(schema=schema)
        if start_table not in all_tables:
            raise ValueError(f"Таблица '{start_table}' не найдена в схеме '{schema}'")

        # ===== 2. Найди все связи =====
        all_relationships = self._get_all_relationships(schema)

        # ===== 3. Найди таблицы, связанные с выбранной (BFS) =====
        related_tables_set = {start_table}
        queue = [start_table]
        
        while queue:
            current_table = queue.pop(0)
            
            for rel in all_relationships:
                # Ищем связи ГДЕ текущая таблица — FROM
                if rel['from_table'] == current_table and rel['to_table'] not in related_tables_set:
                    related_tables_set.add(rel['to_table'])
                    queue.append(rel['to_table'])
                
                # Или ГДЕ текущая таблица — TO
                if rel['to_table'] == current_table and rel['from_table'] not in related_tables_set:
                    related_tables_set.add(rel['from_table'])
                    queue.append(rel['from_table'])

        # ===== 4. Если нет связей - только выбранная таблица =====
        if len(related_tables_set) == 1:
            # Нет связанных таблиц, только стартовая
            filtered_relationships = []
        else:
            # Есть связанные таблицы
            filtered_relationships = [
                rel for rel in all_relationships
                if rel['from_table'] in related_tables_set and rel['to_table'] in related_tables_set
            ]

        # ===== 5. Построй объекты таблиц с колонками и позициями =====
        tables_data = []
        position_x = 50
        position_y = 50
        cols_per_row = 3
        col_index = 0

        for table_name in sorted(related_tables_set):
            columns = inspector.get_columns(table_name, schema=schema)
            pk_constraint = inspector.get_pk_constraint(table_name, schema=schema)
            pk_columns = set(pk_constraint['constrained_columns']) if pk_constraint else set()

            table_obj = {
                'id': table_name,
                'name': table_name,
                'label': table_name,
                'columns': [
                    {
                        'name': col['name'],
                        'type': str(col['type']),
                        'primary_key': col['name'] in pk_columns,
                        'nullable': col['nullable'],
                        'unique': False,
                    }
                    for col in columns
                ],
                'position': {
                    'x': position_x + col_index * 350,
                    'y': position_y + (col_index // cols_per_row) * 250
                },
                'is_start_table': table_name == start_table,
                'row_count': self._get_table_row_count(table_name, schema),
            }
            tables_data.append(table_obj)
            col_index += 1

        # ===== 6. Построй финальный JSON =====
        result = {
            'tables': tables_data,
            'relationships': filtered_relationships,
            'stats': {
                'total_tables': len(tables_data),
                'total_relationships': len(filtered_relationships),
                'start_table': start_table,
                'has_relationships': len(filtered_relationships) > 0,  # ← Добавлено
            }
        }

        return result

    def _get_all_relationships(self, schema: str = 'public') -> List[Dict[str, Any]]:
        """
        Получить все связи (FK) в схеме.
        """
        inspector = inspect(self.engine)
        relationships = []

        for table_name in inspector.get_table_names(schema=schema):
            fks = inspector.get_foreign_keys(table_name, schema=schema)
            
            for fk in fks:
                rel = {
                    'from_table': table_name,
                    'from_column': fk['constrained_columns'][0] if fk['constrained_columns'] else None,
                    'to_table': fk['referred_table'],
                    'to_column': fk['referred_columns'][0] if fk['referred_columns'] else None,
                }
                relationships.append(rel)

        return relationships

    def _get_table_row_count(self, table_name: str, schema: str = 'public') -> int:
        """
        Получить количество строк в таблице (быстрая оценка).
        """
        try:
            with self.engine.connect() as conn:
                query = text(f"SELECT COUNT(*) FROM {schema}.{table_name}")
                result = conn.execute(query)
                count = result.scalar()
                return int(count) if count else 0
        except Exception as e:
            logger.warning(f"Не удалось получить кол-во строк для {table_name}: {e}")
            return 0
