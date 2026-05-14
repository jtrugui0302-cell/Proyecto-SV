export interface ItemCarrito {
  id: string;
  titulo: string;
  detalles: string;
  cantidad: number;
  precioUnitario: number;
  precioTotal: number;
  descuentoAplicado?: number;
  // Opciones adicionales
  costadoTipo?: string;
  costadoCantidad?: number;
}
