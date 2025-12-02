# Временное хранилище документов (в памяти)
DOMAIN_DOCUMENTS_CACHE = {}  # {job_id: document_text}

def save_domain_document(job_id: int, document_text: str):
    """Сохранить документ в кэш"""
    DOMAIN_DOCUMENTS_CACHE[job_id] = document_text

def get_domain_document(job_id: int) -> str | None:
    """Получить документ из кэша"""
    return DOMAIN_DOCUMENTS_CACHE.get(job_id)

def delete_domain_document(job_id: int):
    """Удалить документ из кэша"""
    if job_id in DOMAIN_DOCUMENTS_CACHE:
        del DOMAIN_DOCUMENTS_CACHE[job_id]

def clear_cache():
    """Очистить весь кэш"""
    global DOMAIN_DOCUMENTS_CACHE
    DOMAIN_DOCUMENTS_CACHE = {}
