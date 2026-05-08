import sys
import os

# Añadimos el directorio actual al path para simular ejecución desde el root
current_dir = os.getcwd()
if current_dir not in sys.path:
    sys.path.append(current_dir)

print(f"--- Diagnostico de Entorno ---")
print(f"Python executable: {sys.executable}")
print(f"CWD: {os.getcwd()}")

try:
    import fastapi
    print(f"OK: FastAPI detectado (v{fastapi.__version__})")
except ImportError as e:
    print(f"Error: Error importando fastapi: {e}")

print(f"\n--- Diagnostico de Imports Internos ---")
try:
    # Intentamos la forma que usa catalogo.py
    from backend.core.database import get_db
    print("OK: Import 'backend.core.database' OK")
except ImportError as e:
    print(f"Error: Error importando 'backend.core.database': {e}")
    print("Tip: Si estas dentro de la carpeta 'backend', el prefijo 'backend.' fallara")
    print("a menos que el directorio superior este en el PYTHONPATH.")

try:
    from backend.repositories import catalogo_repo
    print("OK: Import 'backend.repositories' OK")
except ImportError as e:
    print(f"Error: Error importando 'backend.repositories': {e}")
