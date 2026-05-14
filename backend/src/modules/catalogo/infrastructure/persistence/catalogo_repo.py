from typing import List, Dict, Any
from psycopg2.extras import RealDictConnection

def get_all_modulos(db: RealDictConnection) -> List[Dict[str, Any]]:
    cursor = db.cursor()
    try:
        cursor.execute("SELECT id, codigo_modulo, descripcion FROM modulos")
        return cursor.fetchall()
    finally:
        cursor.close()

def get_all_modelos(db: RealDictConnection) -> List[Dict[str, Any]]:
    cursor = db.cursor()
    try:
        cursor.execute("SELECT id, grupo_modelo, modelo FROM modelos_material ORDER BY id")
        return cursor.fetchall()
    finally:
        cursor.close()

def get_all_categorias(db: RealDictConnection) -> List[Dict[str, Any]]:
    cursor = db.cursor()
    try:
        # En lugar de confiar en ac.altura, buscamos la altura real (digito 9) en la tabla articulos
        # Esto asegura que el configurador genere codigos que REALMENTE existen.
        sql = """
        SELECT 
            ac.id, 
            ac.nombre_categoria, 
            ac.cod_categoria, 
            ac.nombre_subcategoria, 
            ac.cod_subcategoria, 
            ac.url, 
            COALESCE(
                (SELECT SUBSTRING(codigo, 9, 1)::int 
                 FROM articulos 
                 WHERE SUBSTRING(codigo, 10, 2) = ac.cod_categoria 
                   AND SUBSTRING(codigo, 12, 1) = ac.cod_subcategoria 
                 LIMIT 1), 
                ac.altura
            ) as altura
        FROM articulos_categorizacion ac
        """
        cursor.execute(sql)
        return cursor.fetchall()
    finally:
        cursor.close()


def get_all_medidas(db: RealDictConnection) -> List[Dict[str, Any]]:
    cursor = db.cursor()
    try:
        cursor.execute("SELECT id, codigos_categoria, cod_subcategoria, medidas_disponibles FROM medidas")
        return cursor.fetchall()
    finally:
        cursor.close()

def get_articulo_by_codigo(db: RealDictConnection, codigo: str) -> Dict[str, Any]:
    cursor = db.cursor()
    try:
        cursor.execute("SELECT codigo, precio_venta, descripcion FROM articulos WHERE codigo = %s", (codigo,))
        return cursor.fetchone()
    finally:
        cursor.close()

def get_manos_disponibles(db: RealDictConnection, prefix: str) -> List[str]:
    """
    Obtiene las manos (ultimo digito) disponibles para un prefijo de 14 digitos.
    Usa comodines en acabado/tirador/altura para ser mas flexible.
    """
    cursor = db.cursor()
    try:
        # El prefijo tiene 14 caracteres. Posiciones 7, 8, 9 (indices 6, 7, 8) son acabado, tirador, altura.
        # Usamos '_' como comodin para esas posiciones y ILIKE para ignorar case sensitivity.
        pattern = prefix[:6] + "___" + prefix[9:] + "%"
        
        sql = "SELECT DISTINCT SUBSTRING(codigo, 15, 1) as mano FROM articulos WHERE codigo ILIKE %s"
        cursor.execute(sql, (pattern,))
        
        rows = cursor.fetchall()
        # Nos aseguramos de devolver strings limpios
        return [str(r['mano']) for r in rows if r['mano'] is not None]
    finally:
        cursor.close()

# def get_all_costados(db: RealDictConnection) -> List[Dict[str, Any]]:
#     cursor = db.cursor()
#     try:
#         cursor.execute("SELECT id, tipo, precio_extra, descripcion FROM costados ORDER BY id")
#         return cursor.fetchall()
#     finally:
#         cursor.close()
