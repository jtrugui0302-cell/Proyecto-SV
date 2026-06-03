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
        sql = """
        SELECT 
            cod_categoria, 
            cod_subcategoria, 
            nombre_categoria, 
            nombre_subcategoria, 
            altura, 
            url_imagen 
        FROM muebles_categorizacion
        ORDER BY cod_categoria, cod_subcategoria
        """
        cursor.execute(sql)
        return cursor.fetchall()
    finally:
        cursor.close()


def get_all_medidas(db: RealDictConnection) -> List[Dict[str, Any]]:
    cursor = db.cursor()
    try:
        sql = """
        SELECT 
            cod_categoria, 
            cod_subcategoria, 
            codigo_medida, 
            valor_medida 
        FROM mapeo_medidas_mueble
        ORDER BY cod_categoria, cod_subcategoria, codigo_medida
        """
        cursor.execute(sql)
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

def get_medidas_varios(db: RealDictConnection, grupo_modelo: str) -> List[Dict[str, Any]]:
    """
    Obtiene las dimensiones distintas disponibles para regletas (R) y costados (C)
    del modelo dado. Extrae el tipo, ancho y alto directamente del codigo.
    """
    cursor = db.cursor()
    try:
        sql = """
        SELECT 
            SUBSTRING(codigo, 7, 1) as tipo, 
            SUBSTRING(codigo, 8, 4) as ancho, 
            SUBSTRING(codigo, 12, 4) as alto 
        FROM articulos 
        WHERE codigo LIKE %s AND SUBSTRING(codigo, 7, 1) IN ('R', 'C') 
        GROUP BY tipo, ancho, alto
        ORDER BY tipo, ancho, alto
        """
        pattern = f"36{grupo_modelo}%"
        cursor.execute(sql, (pattern,))
        return cursor.fetchall()
    finally:
        cursor.close()
