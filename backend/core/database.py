import os
import psycopg2
from psycopg2.extras import RealDictCursor
from dotenv import load_dotenv

# Cargar variables de entorno
load_dotenv()

DB_HOST = os.getenv("DB_HOST")
DB_PORT = os.getenv("DB_PORT")
DB_NAME = os.getenv("DB_NAME")
DB_USER = os.getenv("DB_USER")
DB_PASSWORD = os.getenv("DB_PASSWORD")

def get_db_connection():
    """
    Retorna una conexión directa a la base de datos.
    Responsabilidad del llamador cerrarla.
    """
    return psycopg2.connect(
        host=DB_HOST,
        port=DB_PORT,
        database=DB_NAME,
        user=DB_USER,
        password=DB_PASSWORD,
        cursor_factory=RealDictCursor
    )

def get_db():
    """
    Dependencia para obtener la conexión de la base de datos con psycopg2.
    Utiliza RealDictCursor para que los resultados sean diccionarios.
    """
    conn = get_db_connection()
    try:
        yield conn
    finally:
        conn.close()
