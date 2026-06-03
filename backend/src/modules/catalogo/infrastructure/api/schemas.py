from pydantic import BaseModel, ConfigDict
from typing import List, Optional

class ModuloResponse(BaseModel):
    id: int
    codigo_modulo: str
    descripcion: str

    model_config = ConfigDict(from_attributes=True)

class ModeloMaterialResponse(BaseModel):
    id: str
    grupo_modelo: str
    modelo: str

    model_config = ConfigDict(from_attributes=True)

class ArticuloCategorizacionResponse(BaseModel):
    cod_categoria: str
    cod_subcategoria: Optional[str] = None
    nombre_categoria: str
    nombre_subcategoria: Optional[str] = None
    altura: int
    url_imagen: str

    model_config = ConfigDict(from_attributes=True)

class MedidaResponse(BaseModel):
    cod_categoria: str
    cod_subcategoria: str
    codigo_medida: str
    valor_medida: str

    model_config = ConfigDict(from_attributes=True)

class ArticuloResponse(BaseModel):
    codigo: str
    descripcion: str
    precio_venta: float

    model_config = ConfigDict(from_attributes=True)

class MedidaVariosResponse(BaseModel):
    tipo: str
    ancho: str
    alto: str

    model_config = ConfigDict(from_attributes=True)
