import os
import json
import shutil
from datetime import datetime
import psycopg2
from psycopg2.extras import RealDictCursor

# Configuración
BASE_DIR = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
BACKUP_DIR = os.path.join(BASE_DIR, "backups_preventivos", datetime.now().strftime("%Y%m%d_%H%M%S"))
DB_CONFIG = "dbname=bd_pg_sv user=db_readonly password=SV.501010 host=localhost"

# Archivos a resguardar
FILES_TO_BACKUP = [
    r"backend\src\core\database.py",
    r"backend\src\modules\catalogo\infrastructure\persistence\catalogo_repo.py",
    r"backend\src\modules\catalogo\infrastructure\api\routes.py",
    r"frontend\src\features\configurador\types\configuradorProductos.ts",
    r"frontend\src\features\configurador\hooks\useDiccionarios.ts",
    r"frontend\src\features\configurador\hooks\useConfigurador.ts"
]

def backup_database():
    print("Iniciando backup de base de datos...")
    os.makedirs(BACKUP_DIR, exist_ok=True)
    
    try:
        conn = psycopg2.connect(DB_CONFIG)
        cursor = conn.cursor(cursor_factory=RealDictCursor)
        
        tablas = ["articulos", "modelos_material", "modulos", "articulos_categorizacion", "medidas"]
        
        for tabla in tablas:
            print(f"Exportando tabla: {tabla}")
            cursor.execute(f"SELECT * FROM {tabla}")
            filas = cursor.fetchall()
            
            # Convertimos tipos no serializables si los hubiera
            def default_serializer(obj):
                if isinstance(obj, list):
                    return obj
                return str(obj)

            filepath = os.path.join(BACKUP_DIR, f"{tabla}.json")
            with open(filepath, 'w', encoding='utf-8') as f:
                json.dump(filas, f, indent=2, default=default_serializer)
                
        conn.close()
        print("[+] Backup de base de datos completado.")
    except Exception as e:
        print(f"[-] Error en backup de DB: {e}")

def backup_files():
    print("Iniciando backup de archivos de código...")
    files_dir = os.path.join(BACKUP_DIR, "codigo_fuente")
    os.makedirs(files_dir, exist_ok=True)
    
    for relative_path in FILES_TO_BACKUP:
        source = os.path.join(BASE_DIR, relative_path)
        if os.path.exists(source):
            # Mantener estructura de carpetas
            dest_dir = os.path.join(files_dir, os.path.dirname(relative_path))
            os.makedirs(dest_dir, exist_ok=True)
            dest_file = os.path.join(files_dir, relative_path)
            shutil.copy2(source, dest_file)
            print(f"Copiado: {relative_path}")
        else:
            print(f"Advertencia: No se encontró {source}")
            
    print("[+] Backup de archivos completado.")

if __name__ == "__main__":
    print(f"Directorio de backup: {BACKUP_DIR}")
    backup_database()
    backup_files()
    print("[+] TODO EL PROCESO DE RESPALDO FINALIZÓ CON ÉXITO.")
