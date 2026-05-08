import { useState, useMemo, useEffect } from 'react';
import type { ItemCarrito } from '../types/carrito.interface';

const STORAGE_KEY = 'sv_configurador_carrito';

/**
 * Custom Hook: useCarrito
 * 
 * Centraliza la lógica de gestión del carrito de compras con persistencia local.
 */
export function useCarrito() {
  // Inicializar estado desde localStorage si existe
  const [items, setItems] = useState<ItemCarrito[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch (e) {
      console.error('Error al cargar carrito de localStorage', e);
      return [];
    }
  });

  // Guardar en localStorage cada vez que cambie el carrito
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  }, [items]);

  const agregarItem = (nuevoItem: ItemCarrito) => {
    setItems((prev) => [...prev, nuevoItem]);
  };

  const eliminarItem = (id: string) => {
    setItems((prev) => prev.filter((item) => item.id !== id));
  };

  const actualizarCantidad = (id: string, variacion: number) => {
    setItems((prev) =>
      prev.map((item) => {
        if (item.id !== id) return item;

        const nuevaCantidad = item.cantidad + variacion;
        if (nuevaCantidad < 1) return item;

        return {
          ...item,
          cantidad: nuevaCantidad,
          precioTotal: nuevaCantidad * item.precioUnitario,
        };
      })
    );
  };

  const totalPedido = useMemo(() => 
    items.reduce((acc, item) => acc + item.precioTotal, 0),
    [items]
  );

  return {
    items,
    totalPedido,
    agregarItem,
    eliminarItem,
    actualizarCantidad,
  };
}
