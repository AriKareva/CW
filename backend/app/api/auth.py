from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app.database import get_db
from app.schemas import UserRegister, UserLogin, UserResponse
from app.services.user_service import UserService
from app.security.jwt_handler import create_access_token
from app.models import User

router = APIRouter(prefix="/auth", tags=["auth"])

@router.post("/register", response_model=UserResponse)
async def register(user_data: UserRegister, db: Session = Depends(get_db)):
    user = UserService.register_user(db, user_data)
    return user

@router.post("/login")
async def login(user_data: UserLogin, db: Session = Depends(get_db)):
    user = UserService.verify_credentials(db, user_data)
    access_token = create_access_token(user.id, user.email)
    return {"access_token": access_token, "token_type": "bearer"}
