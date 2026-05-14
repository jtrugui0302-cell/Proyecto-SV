import { renderHook, act } from '@testing-library/react';
import { useCarrito } from '../features/configurador/hooks/useCarrito';
import { CarritoProvider } from '../context/CarritoContext';
import type { ItemCarrito } from '../features/configurador/types/carrito.interface';

describe('useCarrito', () => {
  const mockItem: ItemCarrito = {
    id: '1',
    titulo: 'Test Item',
    detalles: 'Test details',
    cantidad: 1,
    precioUnitario: 100,
    precioTotal: 100
  };

  beforeAll(() => {
    const mockStorage: { [key: string]: string } = {};
    globalThis.localStorage = {
      getItem: (key: string) => mockStorage[key] || null,
      setItem: (key: string, value: string) => { mockStorage[key] = value },
      removeItem: (key: string) => { delete mockStorage[key] },
      clear: () => { Object.keys(mockStorage).forEach(key => delete mockStorage[key]) },
      length: 0,
      key: (index: number) => Object.keys(mockStorage)[index] || null,
    } as any;
  });

  beforeEach(() => {
    localStorage.clear();
    jest.clearAllMocks();
  });

  test('debe inicializar con un carrito vacío', () => {
    const { result } = renderHook(() => useCarrito(), { wrapper: CarritoProvider });
    expect(result.current.items).toEqual([]);
    expect(result.current.totalPedido).toBe(0);
  });

  test('debe agregar un item al carrito', () => {
    const { result } = renderHook(() => useCarrito(), { wrapper: CarritoProvider });
    
    act(() => {
      result.current.agregarItem(mockItem);
    });

    expect(result.current.items).toHaveLength(1);
    expect(result.current.items[0]).toEqual(mockItem);
    expect(result.current.totalPedido).toBe(100);
  });

  test('debe eliminar un item del carrito', () => {
    const { result } = renderHook(() => useCarrito(), { wrapper: CarritoProvider });
    
    act(() => {
      result.current.agregarItem(mockItem);
    });

    act(() => {
      result.current.eliminarItem('1');
    });

    expect(result.current.items).toHaveLength(0);
    expect(result.current.totalPedido).toBe(0);
  });

  test('debe actualizar la cantidad de un item', () => {
    const { result } = renderHook(() => useCarrito(), { wrapper: CarritoProvider });
    
    act(() => {
      result.current.agregarItem(mockItem);
      result.current.actualizarCantidad('1', 1); // 1 + 1 = 2
    });

    expect(result.current.items[0].cantidad).toBe(2);
    expect(result.current.items[0].precioTotal).toBe(200);
    expect(result.current.totalPedido).toBe(200);
  });

  test('no debe reducir la cantidad por debajo de 1', () => {
    const { result } = renderHook(() => useCarrito(), { wrapper: CarritoProvider });
    
    act(() => {
      result.current.agregarItem(mockItem);
    });

    act(() => {
      result.current.actualizarCantidad('1', -1); // 1 - 1 = 0 (debería ignorarse)
    });

    expect(result.current.items[0].cantidad).toBe(1);
  });

  test('debe incrementar cantidad si se agrega un item duplicado', () => {
    const { result } = renderHook(() => useCarrito(), { wrapper: CarritoProvider });
    
    act(() => {
      result.current.agregarItem(mockItem);
    });
    
    act(() => {
      result.current.agregarItem(mockItem);
    });

    expect(result.current.items).toHaveLength(1);
    expect(result.current.items[0].cantidad).toBe(2);
    expect(result.current.totalPedido).toBe(200);
  });

  test('debe aplicar descuentos en el cálculo del precio total', () => {
    const itemConDescuento: ItemCarrito = {
      ...mockItem,
      id: '2',
      precioUnitario: 100,
      descuentoAplicado: 20, // 100 - 20 = 80
      cantidad: 2,
      precioTotal: 0
    };

    const { result } = renderHook(() => useCarrito(), { wrapper: CarritoProvider });
    
    act(() => {
      result.current.agregarItem(itemConDescuento);
    });

    expect(result.current.items[0].precioTotal).toBe(160); // 80 * 2
    expect(result.current.totalPedido).toBe(160);
  });
});
