import logging
from typing import List, Dict, Any
from psycopg2.extras import RealDictConnection

logger = logging.getLogger(__name__)

def obtener_todos_los_articulos(db: RealDictConnection) -> List[Dict[str, Any]]:
    """
    Obtiene todos los artículos desde la base de datos inyectada.
    """
    cursor = db.cursor()
    try:
        consulta = "SELECT codigo, descripcion, precio_venta FROM articulos;"
        cursor.execute(consulta)
        return cursor.fetchall()
    except Exception as e:
        logger.error(f"Error al obtener los artículos: {e}")
        raise e
    finally:
        cursor.close()
