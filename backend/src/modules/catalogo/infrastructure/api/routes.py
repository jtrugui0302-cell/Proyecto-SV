from fastapi import APIRouter, Depends
from typing import List
from psycopg2.extras import RealDictConnection

from backend.src.core.database import get_db
from backend.src.modules.catalogo.infrastructure.persistence import catalogo_repo
from backend.src.modules.catalogo.infrastructure.api.schemas import (
    ModuloResponse,
    ModeloMaterialResponse,
    ArticuloCategorizacionResponse,
    MedidaResponse
)

router = APIRouter(
    prefix="/api/catalogo",
    tags=["Catálogo"]
)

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
