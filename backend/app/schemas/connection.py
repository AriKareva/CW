from pydantic import BaseModel, Field
from typing import Optional
from datetime import datetime

class DBConnectionBase(BaseModel):
    name: str = Field(..., min_length=1, max_length=255, description="Название подключения")
    host: str = Field(..., description="Хост БД")
    port: int = Field(default=5432, ge=1, le=65535, description="Порт БД")
    database: str = Field(..., description="Имя базы данных")
    username: str = Field(..., description="Пользователь БД")
    password_encrypted: str = Field(..., description="Пароль БД")
    connection_type: str = Field(default="postgresql", description="Тип БД (postgresql, mysql, etc)")

class DBConnectionCreate(DBConnectionBase):
    pass

class DBConnectionUpdate(BaseModel):
    name: Optional[str] = Field(None, min_length=1, max_length=255)
    password_encrypted: Optional[str] = None
    host: Optional[int] = Field(None, ge=1, le=65535)
    port: Optional[int] = Field(None, ge=1, le=65535)
    database: Optional[str] = None

class DBConnectionResponse(DBConnectionBase):
    id: int
    user_id: int
    created_at: datetime

    password_encrypted: str = Field(exclude=True)
    
    class Config:
        from_attributes = True

class DBConnectionList(BaseModel):
    id: int
    name: str
    host: str
    database: str
    connection_type: str
    created_at: datetime
    
    class Config:
        from_attributes = True

class DBTestConnection(BaseModel):
    success: bool
    message: str
    tables_count: Optional[int] = None
