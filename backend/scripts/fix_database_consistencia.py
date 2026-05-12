import psycopg2

# Configuración de conexión
DB_CONFIG = "dbname=bd_pg_sv user=db_readonly password=SV.501010 host=localhost"

def fix_database():
    try:
        # Intentamos conectar con usuario con permisos de escritura si es posible, 
        # pero según .env el usuario es db_readonly. 
        # Si falla, informaré que necesito un usuario con permisos.
        conn = psycopg2.connect(DB_CONFIG)
        conn.autocommit = True
        cursor = conn.cursor()
        
        print("Corrigiendo inconsistencias de alturas...")
        
        # SQL para actualizar articulos_categorizacion basándose en la realidad de los artículos
        sql_fix_alturas = """
        UPDATE articulos_categorizacion ac
        SET altura = sub.altura_real::int
        FROM (
            SELECT 
                SUBSTRING(codigo, 10, 2) as cat, 
                SUBSTRING(codigo, 12, 1) as subcat, 
                SUBSTRING(codigo, 9, 1) as altura_real
            FROM articulos
            GROUP BY cat, subcat, altura_real
        ) as sub
        WHERE ac.cod_categoria = sub.cat 
          AND ac.cod_subcategoria = sub.subcat
          AND ac.altura != sub.altura_real::int;
        """
        
        cursor.execute(sql_fix_alturas)
        print(f"Filas actualizadas en articulos_categorizacion: {cursor.rowcount}")
        
        conn.close()
        print("[+] Base de datos sincronizada con éxito.")
        
    except Exception as e:
        print(f"[-] Error al actualizar la base de datos: {e}")
        print("NOTA: Es posible que el usuario 'db_readonly' no tenga permisos de escritura.")

if __name__ == "__main__":
    fix_database()
