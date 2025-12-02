from fastapi import APIRouter, HTTPException, Query, Depends
from app.schemas import SchemaResponse, DBConfig, SchemaRequest
from app.services.core.user_db_connection import UserDBConnection
from sqlalchemy.orm import Session
from app.database import get_db
from app.security.dependencies import get_current_user
from app.models import User, DBConnection as Connection

router = APIRouter(prefix="/schema", tags=["schema"])


@router.get("/schemas")
async def list_schemas(
    connection_id: int = Query(...),
    db: Session = Depends(get_db),
    user: dict = Depends(get_current_user)
):
    """
    Получить список схем для сохранённого подключения.
    """
    connection = db.query(Connection).filter(
        Connection.id == connection_id,
        Connection.user_id == user["user_id"]
    ).first()

    if not connection:
        raise HTTPException(status_code=404, detail="Подключение не найдено")

    user_conn = UserDBConnection(
        host=connection.host,
        port=connection.port,
        user_name=connection.username,
        password=connection.password_encrypted,
        dbname=connection.database,
        engine_name='postgresql+psycopg2'
    )

    try:
        user_conn.set_connection()
        # тут используй тот метод, который реально есть у UserDBConnection
        schemas = user_conn.get_schemas_list()  # пример: ['public', 'schema1', ...]
    finally:
        user_conn.disconnect()

    return {"status": "success", "schemas": schemas}


@router.get("/tables-by-schema")
async def list_tables_by_schema(
    connection_id: int = Query(...),
    schema: str = Query(...),
    db: Session = Depends(get_db),
    user: dict = Depends(get_current_user)
):
    """
    Получить список таблиц в указанной схеме.
    """
    connection = db.query(Connection).filter(
        Connection.id == connection_id,
        Connection.user_id == user["user_id"]
    ).first()

    if not connection:
        raise HTTPException(status_code=404, detail="Подключение не найдено")

    user_conn = UserDBConnection(
        host=connection.host,
        port=connection.port,
        user_name=connection.username,
        password=connection.password_encrypted,
        dbname=connection.database,
        engine_name='postgresql+psycopg2'
    )

    try:
        user_conn.set_connection()
        schema_data = user_conn.get_database_schema(schema=schema)
        tables = [t["name"] for t in schema_data["tables"]]
    finally:
        user_conn.disconnect()

    return {"status": "success", "tables": tables}



# @router.post("/structure")
# async def get_database_structure(
#     request: SchemaRequest,
#     db: Session = Depends(get_db),
#     user: dict = Depends(get_current_user)
# ):
#     """
#     Получить структуру БД используя сохранённое подключение.
#     """
#     try:
#         # Получи подключение из БД
#         connection = db.query(Connection).filter(
#             Connection.id == request.connection_id,
#             Connection.user_id == user["user_id"]
#         ).first()
        
#         if not connection:
#             raise HTTPException(status_code=404, detail="Подключение не найдено")
        
#         # Используй сохранённые данные подключения
#         user_conn = UserDBConnection(
#             host=connection.host,
#             port=connection.port,
#             user_name=connection.username,
#             password=connection.password_encrypted,
#             dbname=connection.database,
#             engine_name='postgresql+psycopg2'
#         )
        
#         user_conn.set_connection()
#         schema_data = user_conn.get_schema_for_visualization(schema='public')
#         user_conn.disconnect()
        
#         return SchemaResponse(
#             status='success',
#             data=schema_data
#         )
    
#     except Exception as e:
#         raise HTTPException(status_code=500, detail=str(e))



# @router.post("/raw", response_model=SchemaResponse)
# async def get_database_schema_raw(config: DBConfig):
#     """
#     Получить полную информацию о структуре БД.
#     """
#     try:
#         user_conn = UserDBConnection(
#             host=config.host,
#             port=config.port,
#             user_name=config.username,
#             password=config.password,
#             dbname=config.dbname,
#             engine_name='postgresql+psycopg2'
#         )
        
#         user_conn.set_connection()
#         schema_data = user_conn.get_database_schema(schema=config.schema)
#         user_conn.disconnect()
        
#         return SchemaResponse(
#             status='success',
#             data=schema_data
#         )
    
#     except Exception as e:
#         raise HTTPException(status_code=500, detail=str(e))


# @router.get("/tables")
# async def list_tables(host: str, port: int, username: str, password: str, dbname: str, schema: str = 'public'):
#     """Получить список таблиц"""
#     try:
#         user_conn = UserDBConnection(host, port, username, password, dbname, 'postgresql+psycopg2')
#         user_conn.set_connection()
#         schema_data = user_conn.get_database_schema(schema)
#         user_conn.disconnect()
        
#         tables = [t['name'] for t in schema_data['tables']]
        
#         return {
#             'status': 'success',
#             'tables': tables,
#             'count': len(tables)
#         }
#     except Exception as e:
#         raise HTTPException(status_code=500, detail=str(e))


# @router.get("/relationships")
# async def get_relationships(host: str, port: int, username: str, password: str, dbname: str, schema: str = 'public'):
#     """Получить только связи между таблицами"""
#     try:
#         user_conn = UserDBConnection(host, port, username, password, dbname, 'postgresql+psycopg2')
#         user_conn.set_connection()
#         schema_data = user_conn.get_database_schema(schema)
#         user_conn.disconnect()
        
#         return {
#             'status': 'success',
#             'relationships': schema_data['relationships'],
#             'count': len(schema_data['relationships'])
#         }
#     except Exception as e:
#         raise HTTPException(status_code=500, detail=str(e))
    

@router.post("/related-tables")
async def get_related_tables(
    request: SchemaRequest,   # connection_id: int, start_table: str, schema: str
    db: Session = Depends(get_db),
    user: dict = Depends(get_current_user)
):
    """
    Получить выбранную таблицу и все с ней связанные для визуализации.
    """
    if not request.start_table:
        raise HTTPException(status_code=400, detail="Параметр start_table обязателен")

    connection = db.query(Connection).filter(
        Connection.id == request.connection_id,
        Connection.user_id == user["user_id"]
    ).first()

    if not connection:
        raise HTTPException(status_code=404, detail="Подключение не найдено")

    user_conn = UserDBConnection(
        host=connection.host,
        port=connection.port,
        user_name=connection.username,
        password=connection.password_encrypted,
        dbname=connection.database,
        engine_name='postgresql+psycopg2'
    )

    try:
        user_conn.set_connection()
        schema_data = user_conn.get_related_tables_for_visualization(
            schema=request.schema,
            start_table=request.start_table
        )
    finally:
        user_conn.disconnect()

    return SchemaResponse(status="success", data=schema_data)
