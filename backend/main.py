from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from fastapi.responses import JSONResponse
import os
import logging
from backend.src.modules.catalogo.infrastructure.api import routes as catalogo

# Configuración de logs
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

app = FastAPI(title="Configurador SV API")

# Manejador global de excepciones
@app.exception_handler(Exception)
async def global_exception_handler(request: Request, exc: Exception):
    logger.error(f"Error no manejado: {exc}", exc_info=True)
    return JSONResponse(
        status_code=500,
        content={"message": "Ha ocurrido un error interno en el servidor", "detail": str(exc)},
    )

# Configuración de archivos estáticos para las imágenes
IMAGENES_PATH = r"c:\Users\Oficina\Desktop\IMAGENES MODELOS"
if os.path.exists(IMAGENES_PATH):
    app.mount("/imagenes", StaticFiles(directory=IMAGENES_PATH), name="imagenes")

# Configuración de CORS
# En producción se debería definir la variable de entorno ALLOWED_ORIGINS
allowed_origins = os.getenv("ALLOWED_ORIGINS", "http://localhost:5173,http://127.0.0.1:5173").split(",")

app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Incluir las rutas
app.include_router(catalogo.router)

@app.get("/")
def read_root():
    return {"message": "API del Configurador SV funcionando correctamente"}
