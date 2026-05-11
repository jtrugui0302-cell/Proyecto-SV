import { createContext, useState, useEffect, useMemo } from 'react';
import type { ReactNode, FC } from 'react';
import type { ItemCarrito } from '../features/configurador/types/carrito.interface';

interface CarritoContextType {
  items: ItemCarrito[];
  totalPedido: number;
  agregarItem: (nuevoItem: ItemCarrito) => void;
  eliminarItem: (id: string) => void;
  actualizarCantidad: (id: string, variacion: number) => void;
}

export const CarritoContext = createContext<CarritoContextType | undefined>(undefined);

const STORAGE_KEY = 'sv_configurador_carrito';

export const CarritoProvider: FC<{ children: ReactNode }> = ({ children }) => {
  const [items, setItems] = useState<ItemCarrito[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch (e) {
      console.error('Error al cargar carrito de localStorage', e);
      return [];
    }
  });

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  }, [items]);

  const calcularPrecioTotal = (item: ItemCarrito, cantidad: number): number => {
    const descuento = item.descuentoAplicado || 0;
    const precioConDescuento = item.precioUnitario - descuento;
    return cantidad * precioConDescuento;
  };

  const agregarItem = (nuevoItem: ItemCarrito) => {
    setItems((prev) => {
      const index = prev.findIndex((item) => item.id === nuevoItem.id);

      if (index !== -1) {
        // El item ya existe, actualizamos cantidad y precio
        const nuevosItems = [...prev];
        const itemExistente = nuevosItems[index];
        const nuevaCantidad = itemExistente.cantidad + nuevoItem.cantidad;
        
        nuevosItems[index] = {
          ...itemExistente,
          cantidad: nuevaCantidad,
          precioTotal: calcularPrecioTotal(itemExistente, nuevaCantidad),
        };
        
        return nuevosItems;
      }

      // El item no existe, lo agregamos
      return [...prev, {
        ...nuevoItem,
        precioTotal: calcularPrecioTotal(nuevoItem, nuevoItem.cantidad)
      }];
    });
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
          precioTotal: calcularPrecioTotal(item, nuevaCantidad),
        };
      })
    );
  };

  const totalPedido = useMemo(() => 
    items.reduce((acc, item) => acc + item.precioTotal, 0),
    [items]
  );

  return (
    <CarritoContext.Provider value={{
      items,
      totalPedido,
      agregarItem,
      eliminarItem,
      actualizarCantidad,
    }}>
      {children}
    </CarritoContext.Provider>
  );
};
