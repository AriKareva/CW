from pydantic import BaseModel, EmailStr, Field, field_validator
from typing import Any, Dict, List, Optional, Union
from datetime import datetime



class DBConfig(BaseModel):
    host: str
    port: int
    username: str
    password: str
    dbname: str
    schema: str = 'public'


class SchemaResponse(BaseModel):
    status: str
    data: Dict[str, Any]


class SchemaRequest(BaseModel):
    connection_id: int
    start_table: Union[str, List[str]]  # ← Принимай оба варианта
    schema: Optional[str] = None
    
    @field_validator('start_table', mode='before')
    @classmethod
    def validate_start_table(cls, v):
        """Если приходит массив - возьми первый элемент"""
        if isinstance(v, list):
            if len(v) > 0:
                return v[0]  # ← Берём первый элемент
            raise ValueError('start_table не может быть пустым массивом')
        return v
