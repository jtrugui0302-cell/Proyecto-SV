import os
import psycopg2

# Configuración
BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DB_CONFIG = "dbname=bd_pg_sv user=db_readonly password=SV.501010 host=localhost"
SQL_FILE = os.path.join(BASE_DIR, "scripts", "01_migration_tables.sql")

def apply_migration():
    print(f"Aplicando migración SQL desde {SQL_FILE}...")
    
    try:
        # Abrimos el archivo SQL
        with open(SQL_FILE, 'r', encoding='utf-8') as f:
            sql_script = f.read()

        # Conectamos y ejecutamos
        # Nota: La base de datos asume permisos de escritura para la migración.
        conn = psycopg2.connect(DB_CONFIG)
        conn.autocommit = False # Usaremos la transaccion del archivo SQL
        cursor = conn.cursor()
        
        cursor.execute(sql_script)
        conn.commit()
        
        cursor.close()
        conn.close()
        print("[+] Migración aplicada exitosamente. Estructura normalizada.")
    except Exception as e:
        print(f"[-] Error crítico al aplicar migración: {e}")

if __name__ == "__main__":
    apply_migration()
