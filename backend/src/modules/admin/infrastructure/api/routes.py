from fastapi import APIRouter, Depends, HTTPException, status
from psycopg2.extras import RealDictConnection
from pydantic import BaseModel

from backend.src.core.security import get_current_admin_user
from backend.src.core.database import get_db
from backend.src.modules.admin.infrastructure.persistence.admin_cliente_repo import (
    get_all_clientes_admin,
    toggle_estado_cliente
)

router = APIRouter(
    prefix="/api/v1/admin/clientes",
    tags=["Admin Clientes"],
    # Protege todo el router inyectando el candado de seguridad a nivel de bloque
    dependencies=[Depends(get_current_admin_user)]
)

class EstadoClienteUpdate(BaseModel):
    activo: bool

@router.get("/")
def listar_clientes(db: RealDictConnection = Depends(get_db)):
    """
    Obtiene la lista completa de clientes.
    Acceso restringido únicamente a usuarios con rol ADMIN.
    """
    clientes = get_all_clientes_admin(db)
    return clientes

@router.patch("/{codigo}/estado")
def actualizar_estado_cliente(codigo: str, update_data: EstadoClienteUpdate, db: RealDictConnection = Depends(get_db)):
    """
    Activa o desactiva a un cliente en el sistema.
    Acceso restringido únicamente a usuarios con rol ADMIN.
    """
    success = toggle_estado_cliente(db, codigo, update_data.activo)
    if not success:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, 
            detail=f"Cliente con código {codigo} no encontrado."
        )
    return {
        "message": "Estado del cliente actualizado correctamente", 
        "codigo": codigo, 
        "activo": update_data.activo
    }
