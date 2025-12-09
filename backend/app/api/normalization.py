from fastapi import APIRouter, UploadFile, File, Form, HTTPException, Depends
from sqlalchemy.orm import Session
from app.database import get_db
from app.models import DBConnection as Connection
from app.security.dependencies import get_current_user
# from .app.api.connections import get_connection
from app.services.ml.entity_recognition import EntityRecognitionService
import logging


logger = logging.getLogger(__name__)
router = APIRouter(prefix="/normalization", tags=["normalization"])

@router.post("/process-domain-description")
async def process_domain_description(
    file: UploadFile = File(...),
    connection_id: int = Form(...),
    schema: str = Form(...),
    start_table: str = Form(...),
    db: Session = Depends(get_db),
    user: dict = Depends(get_current_user)
):
   # Проверка подключения
    connection = db.query(Connection).filter(
        Connection.id == connection_id,
        Connection.user_id == user["user_id"]
    ).first()
    
    if not connection:
        raise HTTPException(status_code=404, detail="Подключение не найдено")
    
    try:
        # Валидация файла на бэке
        if file.filename.endswith(('.doc', '.docx', '.txt')):
            file_content = await file.read()
        else:
            raise HTTPException(status_code=400, detail="Допустимы только .doc, .docx, .txt файлы")
        
        logger.info(f"Получен файл: {file.filename} ({len(file_content)} байт)")
        
        # Обработка файла через EntityRecognitionService
        entity_service = EntityRecognitionService()
        
        # Читаем содержимое файла
        text_content = entity_service.read_domain_description(file_content, file.filename)
        logger.info(f"Извлечено текста: {len(text_content)} символов")
        

        return {
            'status': 'success',
            'data': {
                'file_name': file.filename,
                'text_length': len(text_content)
            }
        }
    
    except Exception as e:
        logger.error(f"Ошибка обработки файла: {e}")
        raise HTTPException(status_code=500, detail=str(e))
