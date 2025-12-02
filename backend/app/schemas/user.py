from pydantic import BaseModel, EmailStr, Field
from typing import Optional
from datetime import datetime

class UserBase(BaseModel):
    email: EmailStr = Field(..., description="Email пользователя")
    username: Optional[str] = Field(None, min_length=3, max_length=50)

class UserRegister(UserBase):
    password: str = Field(..., min_length=8, description="Пароль (минимум 8 символов)")
    password_confirm: str = Field(..., description="Подтверждение пароля")
    
    def validate_passwords(self):
        if self.password != self.password_confirm:
            raise ValueError("Пароли не совпадают")

class UserLogin(BaseModel):
    email: EmailStr
    password: str

class UserTwoFactor(BaseModel):
    token: str = Field(..., min_length=6, max_length=6, description="6-значный код")

class UserResponse(UserBase):
    id: int
    created_at: datetime
    has_2fa_enabled: bool = False
    
    class Config:
        from_attributes = True  # Для SQLAlchemy моделей

class UserUpdate(BaseModel):
    username: Optional[str] = Field(None, min_length=3, max_length=50)
    email: Optional[EmailStr] = None
