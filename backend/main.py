from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
import os
from backend.routers import catalogo

app = FastAPI(title="Configurador SV API")

# Configuración de archivos estáticos para las imágenes
IMAGENES_PATH = r"c:\Users\Oficina\Desktop\IMAGENES MODELOS"
if os.path.exists(IMAGENES_PATH):
    app.mount("/imagenes", StaticFiles(directory=IMAGENES_PATH), name="imagenes")

# Configuración básica de CORS para que el frontend React (Vite) pueda comunicarse
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # En producción cambiar por la URL del frontend ej: ["http://localhost:5173"]
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Incluir las rutas
app.include_router(catalogo.router)

@app.get("/")
def read_root():
    return {"message": "API del Configurador SV funcionando correctamente"}
