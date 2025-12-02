import os
from pydantic_settings import BaseSettings
from dotenv import load_dotenv

load_dotenv()

class Settings(BaseSettings):
    # Database
    DATABASE_URL: str = "postgresql://postgres:password@localhost:5433/postgres"
    
    # JWT
    SECRET_KEY: str = "your-secret-key-change-in-production-12345678"
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 30
    
    # 2FA
    TOTP_ISSUER: str = "NormalizationSystem"
    
    # Perplexity API
    PERPLEXITY_API_KEY: str = ""
    
    class Config:
        env_file = ".env"

settings = Settings()
