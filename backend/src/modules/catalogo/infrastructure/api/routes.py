from fastapi import APIRouter, Depends, HTTPException

from typing import List
from psycopg2.extras import RealDictConnection

from backend.src.core.database import get_db
from backend.src.modules.catalogo.infrastructure.persistence import catalogo_repo
from backend.src.modules.catalogo.infrastructure.api.schemas import (
    ModuloResponse,
    ModeloMaterialResponse,
    ArticuloCategorizacionResponse,
    MedidaResponse,
    ArticuloResponse,
    MedidaVariosResponse
)

router = APIRouter(
    prefix="/api/v1/catalogo",
    tags=["Catálogo"]
)

@router.get("/articulo/{codigo}", response_model=ArticuloResponse)
def get_articulo(codigo: str, db: RealDictConnection = Depends(get_db)):
    """
    Obtiene los detalles de un artículo (precio, descripción) basado en su código de 15 dígitos.
    """
    articulo = catalogo_repo.get_articulo_by_codigo(db, codigo)
    if not articulo:
        raise HTTPException(status_code=404, detail="Artículo no encontrado")
    return articulo

@router.get("/manos-disponibles/{prefix}", response_model=List[str])
def get_manos_disponibles(prefix: str, db: RealDictConnection = Depends(get_db)):
    """
    Obtiene las manos (último dígito) disponibles para un prefijo de 14 dígitos.
    """
    if len(prefix) != 14:
        raise HTTPException(status_code=400, detail="El prefijo debe tener exactamente 14 caracteres")
    return catalogo_repo.get_manos_disponibles(db, prefix)




@router.get("/modulos", response_model=List[ModuloResponse])
def get_modulos(db: RealDictConnection = Depends(get_db)):
    """
    Retorna todos los colores de módulos para el desplegable.
    """
    return catalogo_repo.get_all_modulos(db)

@router.get("/modelos", response_model=List[ModeloMaterialResponse])
def get_modelos(db: RealDictConnection = Depends(get_db)):
    """
    Retorna todos los modelos/materiales de puerta.
    """
    return catalogo_repo.get_all_modelos(db)

@router.get("/categorias", response_model=List[ArticuloCategorizacionResponse])
def get_categorias(db: RealDictConnection = Depends(get_db)):
    """
    Retorna todas las categorías y subcategorías para poblar los desplegables.
    """
    return catalogo_repo.get_all_categorias(db)

@router.get("/medidas", response_model=List[MedidaResponse])
def get_medidas(db: RealDictConnection = Depends(get_db)):
    """
    Retorna las medidas configuradas agrupadas por categoría y subcategoría.
    """
    return catalogo_repo.get_all_medidas(db)

@router.get("/medidas-varios/{grupo_modelo}", response_model=List[MedidaVariosResponse])
def get_medidas_varios(grupo_modelo: str, db: RealDictConnection = Depends(get_db)):
    """
    Retorna las combinaciones distintas de ancho y alto para regletas y costados (Varios)
    del modelo especificado.
    """
    if len(grupo_modelo) != 4:
        raise HTTPException(status_code=400, detail="El grupo_modelo debe tener exactamente 4 caracteres")
    return catalogo_repo.get_medidas_varios(db, grupo_modelo)
