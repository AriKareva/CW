from sqlalchemy.orm import Session
from app.models import DBConnection, User
from app.schemas import DBConnectionCreate, DBConnectionUpdate
from fastapi import HTTPException, status


class ConnectionService:
    """Сервис для работы с подключениями БД"""
    
    @staticmethod
    def encrypt_password(password: str) -> str:
        """Временно сохраняем пароль как есть"""
        return password
    
    @staticmethod
    def decrypt_password(encrypted_password: str) -> str:
        """Временно возвращаем пароль как есть"""
        return encrypted_password

    @staticmethod
    def create_connection(db: Session, user: User, conn_data: DBConnectionCreate) -> DBConnection:
        """
        Создаёт новое подключение для пользователя
        
        Args:
            db: сессия БД
            user: текущий пользователь (из JWT)
            conn_data: данные подключения
            
        Returns:
            созданное подключение
        """
        # Проверяем, нет ли уже подключения с таким именем
        existing = db.query(DBConnection).filter(
            DBConnection.user_id == user.id,
            DBConnection.name == conn_data.name
        ).first()
        
        if existing:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Подключение с таким названием уже существует"
            )
        
        # Шифруем пароль перед сохранением
        encrypted_password = ConnectionService.encrypt_password(conn_data.password)
        
        new_connection = DBConnection(
            user_id=user.id,
            name=conn_data.name,
            host=conn_data.host,
            port=conn_data.port,
            database=conn_data.database,
            username=conn_data.username,
            password_encrypted=encrypted_password,
            connection_type=conn_data.connection_type,
            is_active=True
        )
        
        db.add(new_connection)
        db.commit()
        db.refresh(new_connection)
        
        return new_connection
    
    @staticmethod
    def get_user_connections(db: Session, user: User):
        """
        Получает все подключения пользователя
        
        Args:
            db: сессия БД
            user: текущий пользователь
            
        Returns:
            список подключений (БЕЗ паролей!)
        """
        return db.query(DBConnection).filter(
            DBConnection.user_id == user.id
        ).all()
    
    @staticmethod
    def get_connection_by_id(db: Session, user: User, connection_id: int) -> DBConnection:
        """
        Получает конкретное подключение пользователя
        
        Args:
            db: сессия БД
            user: текущий пользователь
            connection_id: ID подключения
            
        Returns:
            объект подключения
            
        Raises:
            HTTPException 404: если подключение не найдено
            HTTPException 403: если подключение принадлежит другому пользователю
        """
        connection = db.query(DBConnection).filter(
            DBConnection.id == connection_id
        ).first()
        
        if not connection:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Подключение не найдено"
            )
        
        # Проверяем, что это подключение пользователя
        if connection.user_id != user.id:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Доступ запрещён"
            )
        
        return connection
    
    @staticmethod
    def update_connection(db: Session, user: User, connection_id: int, 
                         update_data: DBConnectionUpdate) -> DBConnection:
        """
        Обновляет подключение
        
        Args:
            db: сессия БД
            user: текущий пользователь
            connection_id: ID подключения
            update_data: новые данные
            
        Returns:
            обновленное подключение
        """
        connection = ConnectionService.get_connection_by_id(db, user, connection_id)
        
        # Обновляем только переданные поля
        if update_data.name is not None:
            connection.name = update_data.name
        if update_data.password is not None:
            connection.password_encrypted = ConnectionService.encrypt_password(update_data.password)
        if update_data.port is not None:
            connection.port = update_data.port
        if update_data.database is not None:
            connection.database = update_data.database
        
        db.commit()
        db.refresh(connection)
        
        return connection
    
    @staticmethod
    def delete_connection(db: Session, user: User, connection_id: int) -> bool:
        """
        Удаляет подключение
        
        Args:
            db: сессия БД
            user: текущий пользователь
            connection_id: ID подключения
            
        Returns:
            True если удалено
        """
        connection = ConnectionService.get_connection_by_id(db, user, connection_id)
        
        db.delete(connection)
        db.commit()
        
        return True
    
    @staticmethod
    def test_connection(db: Session, user: User, connection_id: int) -> dict:
        """
        Тестирует подключение к БД
        
        Args:
            db: сессия БД
            user: текущий пользователь
            connection_id: ID подключения
            
        Returns:
            dict с результатом теста
        """
        import psycopg2
        
        connection = ConnectionService.get_connection_by_id(db, user, connection_id)
        
        try:
            # Расшифровываем пароль
            password = ConnectionService.decrypt_password(connection.password_encrypted)
            
            # Пытаемся подключиться
            conn = psycopg2.connect(
                host=connection.host,
                port=connection.port,
                database=connection.database,
                user=connection.username,
                password=password
            )
            
            # Получаем список таблиц
            cursor = conn.cursor()
            cursor.execute("""
                SELECT table_name FROM information_schema.tables 
                WHERE table_schema = 'public'
            """)
            tables = cursor.fetchall()
            
            cursor.close()
            conn.close()
            
            return {
                "success": True,
                "message": "Подключение успешно",
                "tables_count": len(tables)
            }
        except Exception as e:
            return {
                "success": False,
                "message": f"Ошибка подключения: {str(e)}"
            }
