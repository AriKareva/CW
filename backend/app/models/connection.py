# from sqlalchemy import Column, Integer, String, Boolean, DateTime, ForeignKey, func
# from sqlalchemy.orm import declarative_base, relationship
# from datetime import datetime

# Base = declarative_base()

# class DBConnection(Base):
#     __tablename__ = "db_connections"
    
#     id = Column(Integer, primary_key=True, index=True)
#     user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    
#     # Параметры подключения
#     name = Column(String(255), nullable=False)
#     host = Column(String(255), nullable=False)
#     port = Column(Integer, default=5432)
#     database = Column(String(255), nullable=False)
#     username = Column(String(255), nullable=False)
#     password_encrypted = Column(String(255), nullable=False)  # Зашифрованный пароль!
#     connection_type = Column(String(50), default="postgresql")
    
#     # Статус
#     is_active = Column(Boolean, default=True)
    
#     # Метаданные
#     created_at = Column(DateTime, server_default=func.now())
#     updated_at = Column(DateTime, server_default=func.now(), onupdate=func.now())
    
#     def __repr__(self):
#         return f"<DBConnection(id={self.id}, name={self.name}, user_id={self.user_id})>"
