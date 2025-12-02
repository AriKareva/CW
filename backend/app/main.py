from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.openapi.utils import get_openapi
from sqlalchemy.orm import Session
from app.database import engine, get_db
from app.models import Base, User, DBConnection
from app.api import auth, connections, normalization
from app.config import settings
import logging

# Логирование
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# Создаём таблицы
Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="Intelligent Normalization System",
    version="1.0.0",
    description="API для автоматизированной нормализации баз данных"
)

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.on_event("startup")
def startup_event():
    """Событие при запуске приложения"""
    db: Session = next(get_db())
    try:
        # Проверяем соединение с БД
        db.query(User).first()
        print("Таблицы БД созданы")
        # print(f"DATABASE_URL: {settings.DATABASE_URL}")
    except Exception as e:
        print(f"Ошибка БД: {e}")
    finally:
        db.close()

@app.get("/")
def root():
    return {
        "message": "Intelligent Normalization System API",
        "docs": "http://localhost:8000/docs",
        "version": "1.0.0"
    }

# Регистрируем маршруты
app.include_router(auth.router)
app.include_router(connections.router)
app.include_router(normalization.router)
# app.include_router(user_db.router)

# Конфигурация OpenAPI для Swagger с поддержкой Bearer токена
def custom_openapi():
    if app.openapi_schema:
        return app.openapi_schema
    
    openapi_schema = get_openapi(
        title="Intelligent Normalization System",
        version="1.0.0",
        description="API для автоматизированной нормализации баз данных",
        routes=app.routes,
    )
    
    openapi_schema["components"]["securitySchemes"] = {
        "Bearer": {
            "type": "http",
            "scheme": "bearer",
            "bearerFormat": "JWT",
        }
    }
    
    # Добавляем Bearer ко всем protected endpoints
    for path in openapi_schema["paths"].values():
        for method in path.values():
            if isinstance(method, dict):
                if "connections" in str(method):
                    method["security"] = [{"Bearer": []}]
    
    app.openapi_schema = openapi_schema
    return app.openapi_schema

app.openapi = custom_openapi