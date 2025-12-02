import logging
from typing import List, Dict, Any
import re
from docx import Document
import io

logger = logging.getLogger(__name__)

class EntityRecognitionService:
    
    def read_domain_description(self, file_content: bytes, filename: str) -> str:
        try:
            if filename.lower().endswith('.docx'):
                doc = Document(io.BytesIO(file_content))
                text = '\n'.join([para.text for para in doc.paragraphs])
            elif filename.lower().endswith('.doc'):
                # Для .doc нужна библиотека python-docx или другая
                # Для простоты попробуем через базовое декодирование
                text = file_content.decode('utf-8', errors='ignore')
            elif filename.lower().endswith('.txt'):
                text = file_content.decode('utf-8', errors='ignore')
            else:
                raise ValueError("Неподдерживаемый формат файла")
            
            logger.info(f"Прочитан файл {filename}: {len(text)} символов")
            return text
        
        except Exception as e:
            logger.error(f"Ошибка чтения файла: {e}")
            raise
    