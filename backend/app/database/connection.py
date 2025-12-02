from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from app.config import settings
from app.models import Base

# Создаём engine для подключения
engine = create_engine(
    settings.DATABASE_URL,
    echo=True,  # True для логирования SQL запросов
    pool_size=20,
    max_overflow=0,
    pool_pre_ping=True,  # Проверка подключения перед использованием
)

# Создаём factory для сессий
SessionLocal = sessionmaker(
    autocommit=False,
    autoflush=False,
    bind=engine
)

def create_tables():
    Base.metadata.create_all(bind=engine)

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
