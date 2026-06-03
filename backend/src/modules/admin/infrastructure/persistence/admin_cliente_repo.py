from psycopg2.extras import RealDictConnection

def get_all_clientes_admin(db: RealDictConnection) -> list[dict]:
    """
    Obtiene todos los clientes del sistema para la vista de administración.
    """
    query = """
        SELECT codigo, nombre_comercial, email, rol, activo 
        FROM clientes 
        ORDER BY codigo;
    """
    cursor = db.cursor()
    try:
        cursor.execute(query)
        return cursor.fetchall()
    finally:
        cursor.close()

def toggle_estado_cliente(db: RealDictConnection, codigo: str, activar: bool) -> bool:
    """
    Activa o desactiva a un cliente en el sistema.
    """
    query = """
        UPDATE clientes 
        SET activo = %s 
        WHERE codigo = %s;
    """
    cursor = db.cursor()
    try:
        cursor.execute(query, (activar, codigo))
        db.commit()
        return cursor.rowcount > 0
    finally:
        cursor.close()
