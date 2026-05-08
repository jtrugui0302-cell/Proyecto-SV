import { useContext } from 'react';
import { CarritoContext } from '../../../context/CarritoContext';

/**
 * Custom Hook: useCarrito
 * 
 * Consume el contexto global del carrito. Debe usarse dentro de un CarritoProvider.
 */
export function useCarrito() {
  const context = useContext(CarritoContext);
  
  if (context === undefined) {
    throw new Error('useCarrito debe ser usado dentro de un CarritoProvider');
  }

  return context;
}
