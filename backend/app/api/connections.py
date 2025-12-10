from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app.database import get_db
from app.schemas import DBConnectionCreate, DBConnectionUpdate, DBConnectionResponse, DBConnectionList, DBTestConnection
from app.services.connection_service import ConnectionService
from app.security.dependencies import get_current_user
from app.models import User, DBConnection as Connection
import psycopg2

from app.schemas.user_db import SchemaRequest, SchemaResponse
from app.services.core.user_db_connection import UserDBConnection

router = APIRouter(prefix="/connections", tags=["connections"])

@router.post("", response_model=DBConnectionResponse)
async def create_connection(
    conn_data: DBConnectionCreate,
    db: Session = Depends(get_db),
    user: dict = Depends(get_current_user)
):
    """
    Создаёт новое подключение к БД для пользователя
    
    Пример запроса:
    POST /connections
    Authorization: Bearer <token>
    {
        "name": "My Database",
        "host": "localhost",
        "port": 5432,
        "database": "mydb",
        "username": "postgres",
        "password": "password123",
        "connection_type": "postgresql"
    }
    """
    # Получаем текущего пользователя из БД
    current_user = db.query(User).filter(User.id == user["user_id"]).first()
    if not current_user:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Пользователь не найден")
    
    connection = ConnectionService.create_connection(db, current_user, conn_data)
    
    return {
        "id": connection.id,
        "user_id": connection.user_id,
        "name": connection.name,
        "host": connection.host,
        "port": connection.port,
        "database": connection.database,
        "username": connection.username,
        "connection_type": connection.connection_type,
        "created_at": connection.created_at,
        "password_encrypted": connection.password_encrypted
    }

@router.get("", response_model=list[DBConnectionList])
async def get_connections(
    db: Session = Depends(get_db),
    user: dict = Depends(get_current_user)
):
    """
    Получает все подключения пользователя
    
    Пример запроса:
    GET /connections
    Authorization: Bearer <token>
    
    Ответ:
    [
        {
            "id": 1,
            "name": "My Database",
            "host": "localhost",
            "database": "mydb",
            "connection_type": "postgresql",
            "created_at": "2025-11-25T..."
        }
    ]
    """
    current_user = db.query(User).filter(User.id == user["user_id"]).first()
    if not current_user:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Пользователь не найден")
    
    connections = ConnectionService.get_user_connections(db, current_user)
    
    return [
        {
            "id": conn.id,
            "name": conn.name,
            "host": conn.host,
            "database": conn.database,
            "connection_type": conn.connection_type,
            "created_at": conn.created_at
        }
        for conn in connections
    ]


@router.get("/{connection_id}", response_model=DBConnectionResponse)
async def get_connection(
    connection_id: int,
    db: Session = Depends(get_db),
    user: dict = Depends(get_current_user)
):
    """
    Получает конкретное подключение
    
    Пример запроса:
    GET /connections/1
    Authorization: Bearer <token>
    """
    current_user = db.query(User).filter(User.id == user["user_id"]).first()
    connection = ConnectionService.get_connection_by_id(db, current_user, connection_id)
    
    return {
        "id": connection.id,
        "user_id": connection.user_id,
        "name": connection.name,
        "host": connection.host,
        "port": connection.port,
        "database": connection.database,
        "username": connection.username,
        "connection_type": connection.connection_type,
        "created_at": connection.created_at,
        "password_encrypted": connection.password_encrypted
    }

@router.put("/{connection_id}", response_model=DBConnectionResponse)
async def update_connection(
    connection_id: int,
    update_data: DBConnectionUpdate,
    db: Session = Depends(get_db),
    user: dict = Depends(get_current_user)
):
    """
    Обновляет подключение
    
    Пример запроса:
    PUT /connections/1
    Authorization: Bearer <token>
    {
        "name": "Updated Name",
        "password": "new_password"
    }
    """
    current_user = db.query(User).filter(User.id == user["user_id"]).first()
    connection = ConnectionService.update_connection(db, current_user, connection_id, update_data)
    
    return {
        "id": connection.id,
        "user_id": connection.user_id,
        "name": connection.name,
        "host": connection.host,
        "port": connection.port,
        "database": connection.database,
        "username": connection.username,
        "connection_type": connection.connection_type,
        "created_at": connection.created_at,
        "password_encrypted": ""
    }

@router.delete("/{connection_id}")
async def delete_connection(
    connection_id: int,
    db: Session = Depends(get_db),
    user: dict = Depends(get_current_user)
):
    """
    Удаляет подключение
    
    Пример запроса:
    DELETE /connections/1
    Authorization: Bearer <token>
    """
    current_user = db.query(User).filter(User.id == user["user_id"]).first()
    ConnectionService.delete_connection(db, current_user, connection_id)
    
    return {"success": True, "message": "Подключение удалено"}


@router.post("/{connection_id}/test", response_model=DBTestConnection)
async def test_connection(
    connection_id: int,
    db: Session = Depends(get_db),
    user: dict = Depends(get_current_user)
):
    """
    Тестирует подключение к БД
    
    Пример запроса:
    POST /connections/1/test
    Authorization: Bearer <token>
    
    Ответ:
    {
        "success": true,
        "message": "Подключение успешно",
        "tables_count": 5
    }
    """
    current_user = db.query(User).filter(User.id == user["user_id"]).first()
    result = ConnectionService.test_connection(db, current_user, connection_id)
    
    return result


@router.get("/{connection_id}/schemas")
async def get_schemas(connection_id: int, db: Session = Depends(get_db)):
    """Получить список схем из базы данных"""
    conn = db.query(Connection).filter(Connection.id == connection_id).first()
    if not conn:
        raise HTTPException(status_code=404, detail="Connection not found")
    
    try:
        # Если пароль зашифрован, нужно его расшифровать
        # Пока используем как есть, если это plaintext
        pg_conn = psycopg2.connect(
            host=conn.host,
            port=conn.port,
            database=conn.database,
            user=conn.username,
            password=conn.password_encrypted  # ← исправлено с password на password_encrypted
        )
        cursor = pg_conn.cursor()
        
        cursor.execute("""
            SELECT schema_name 
            FROM information_schema.schemata 
            WHERE schema_name NOT IN ('pg_catalog', 'information_schema')
            ORDER BY schema_name
        """)
        schemas = [row[0] for row in cursor.fetchall()]
        
        cursor.close()
        pg_conn.close()
        
        return {"schemas": schemas}
    
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/{connection_id}/schemas/{schema_name}/tables")
async def get_tables(
    connection_id: int, 
    schema_name: str, 
    db: Session = Depends(get_db)
):
    """Получить список таблиц в схеме"""
    conn = db.query(Connection).filter(Connection.id == connection_id).first()
    if not conn:
        raise HTTPException(status_code=404, detail="Подключение не найдено")
    
    try:
        pg_conn = psycopg2.connect(
            host=conn.host,
            port=conn.port,
            database=conn.database,
            user=conn.username,
            password=conn.password_encrypted  # ← исправлено
        )
        cursor = pg_conn.cursor()
        
        cursor.execute(f"""
            SELECT table_name 
            FROM information_schema.tables 
            WHERE table_schema = %s
            ORDER BY table_name
        """, (schema_name,))
        
        tables = [row for row in cursor.fetchall()]
        
        cursor.close()
        pg_conn.close()
        
        return {"tables": tables}
    
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
    
@router.post("/related-tables")
async def get_related_tables(
    request: SchemaRequest,
    db: Session = Depends(get_db),
    user: dict = Depends(get_current_user)
):
    """Получить связанные таблицы для выбранной таблицы"""
    
    if not request.start_table:
        raise HTTPException(status_code=400, detail="Параметр start_table обязателен")

    connection = db.query(Connection).filter(
        Connection.id == request.connection_id,
        Connection.user_id == user["user_id"]
    ).first()

    if not connection:
        raise HTTPException(status_code=404, detail="Подключение не найдено")

    user_conn = UserDBConnection(
        host=connection.host,
        port=connection.port,
        user_name=connection.username,
        password=connection.password_encrypted,
        dbname=connection.database,
        engine_name='postgresql+psycopg2'
    )

    try:
        user_conn.set_connection()
        
        # ===== ЛОГИРОВАНИЕ =====
        print(f"📊 request.schema: {request.schema}")
        print(f"📊 request.start_table: {request.start_table}")
        # ===== КОНЕЦ ЛОГИРОВАНИЯ =====
        
        # Убедись что используешь переданную схему, не 'public' по дефолту
        schema_name = request.schema if request.schema else 'public'
        
        print(f"📊 Используем схему: {schema_name}")
        
        schema_data = user_conn.get_related_tables_for_visualization(
            schema=schema_name,  # ← ВОТ ЗДЕСЬ!
            start_table=request.start_table
        )
        return SchemaResponse(status='success', data=schema_data)
    except Exception as e:
        print(f"❌ Ошибка: {e}")
        raise HTTPException(status_code=500, detail=str(e))
    finally:
        user_conn.disconnect()


@router.get("/{connection_id}/schemas/{schema_name}/tables/{table_name}/columns")
async def get_table_columns(
    connection_id: int, 
    schema_name: str,
    table_name: str,
    db: Session = Depends(get_db)
):
    """Получить колонки таблицы"""
    conn = db.query(Connection).filter(Connection.id == connection_id).first()
    if not conn:
        raise HTTPException(status_code=404, detail="Подключение не найдено")
    
    try:
        pg_conn = psycopg2.connect(
            host=conn.host,
            port=conn.port,
            database=conn.database,
            user=conn.username,
            password=conn.password_encrypted
        )
        cursor = pg_conn.cursor()
        
        cursor.execute(f"""
            SELECT column_name, data_type, is_nullable, column_default
            FROM information_schema.columns
            WHERE table_schema = %s AND table_name = %s
            ORDER BY ordinal_position
        """, (schema_name, table_name))
        
        columns = [
            {
                'name': row[0],
                'type': row[1],
                'nullable': row[2] == 'YES',
                'primary_key': False,
                'unique': False
            }
            for row in cursor.fetchall()
        ]
        
        # Получаем primary key
        cursor.execute(f"""
            SELECT column_name
            FROM information_schema.table_constraints AS tc
            JOIN information_schema.key_column_usage AS kcu
              ON tc.constraint_name = kcu.constraint_name
            WHERE tc.constraint_type = 'PRIMARY KEY' 
            AND tc.table_schema = %s
            AND tc.table_name = %s
        """, (schema_name, table_name))
        
        pk_columns = {row[0] for row in cursor.fetchall()}
        for col in columns:
            if col['name'] in pk_columns:
                col['primary_key'] = True
        
        cursor.close()
        pg_conn.close()
        
        return {
            'status': 'success',
            'columns': columns
        }
    
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/{connection_id}/schemas/{schema_name}/relationships")
async def get_schema_relationships(
    connection_id: int, 
    schema_name: str,
    db: Session = Depends(get_db)
):
    """Получить связи между таблицами (FK)"""
    conn = db.query(Connection).filter(Connection.id == connection_id).first()
    if not conn:
        raise HTTPException(status_code=404, detail="Подключение не найдено")
    
    try:
        pg_conn = psycopg2.connect(
            host=conn.host,
            port=conn.port,
            database=conn.database,
            user=conn.username,
            password=conn.password_encrypted
        )
        cursor = pg_conn.cursor()
        
        cursor.execute(f"""
            SELECT 
                tc.table_name as from_table,
                kcu.column_name as from_column,
                ccu.table_name as to_table,
                ccu.column_name as to_column
            FROM information_schema.table_constraints AS tc
            JOIN information_schema.key_column_usage AS kcu
              ON tc.constraint_name = kcu.constraint_name
            JOIN information_schema.constraint_column_usage AS ccu
              ON ccu.constraint_name = tc.constraint_name
            WHERE tc.constraint_type = 'FOREIGN KEY'
            AND tc.table_schema = %s
        """, (schema_name,))
        
        relationships = [
            {
                'from_table': row[0],
                'from_column': row[1],
                'to_table': row[2],
                'to_column': row[3]
            }
            for row in cursor.fetchall()
        ]
        
        cursor.close()
        pg_conn.close()
        
        return {
            'status': 'success',
            'relationships': relationships
        }
    
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
