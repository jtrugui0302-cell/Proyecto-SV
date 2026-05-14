import { renderHook, waitFor } from '@testing-library/react';
import { useDiccionarios } from '../features/configurador/hooks/useDiccionarios';
import { SWRConfig } from 'swr';
import React from 'react';

// Mock simple de fetch
const mockFetch = jest.fn();
globalThis.fetch = mockFetch as any;

// Proveedor de SWR limpio para cada test
const wrapper = ({ children }: { children: React.ReactNode }) => (
  <SWRConfig value={{ provider: () => new Map(), dedupingInterval: 0, shouldRetryOnError: false }}>
    {children}
  </SWRConfig>
);

describe('useDiccionarios', () => {
  beforeEach(() => {
    mockFetch.mockClear();
    jest.clearAllMocks();
  });

  test('debe cargar los datos correctamente', async () => {
    const mockModulos = [{ id: 1, codigo_modulo: 'M1', descripcion: 'D1' }];
    const mockModelos = [{ id: '1', grupo_modelo: 'G1', modelo: 'MOD1' }];
    const mockCategorias = [{ 
      id: 1, 
      nombre_categoria: 'C1', 
      cod_categoria: 'CC1', 
      nombre_subcategoria: 'S1', 
      cod_subcategoria: 'CS1', 
      url: '' 
    }];

    mockFetch
      .mockResolvedValueOnce({ ok: true, json: async () => mockModulos })
      .mockResolvedValueOnce({ ok: true, json: async () => mockModelos })
      .mockResolvedValueOnce({ ok: true, json: async () => mockCategorias })
      .mockResolvedValueOnce({ ok: true, json: async () => [] }) // Medidas
      .mockResolvedValueOnce({ ok: true, json: async () => [] }); // Costados

    const { result } = renderHook(() => useDiccionarios(), { wrapper });

    await waitFor(() => expect(result.current.isLoading).toBe(false), { timeout: 3000 });

    expect(result.current.modulos).toHaveLength(1);
    expect(result.current.modelos).toHaveLength(1);
    expect(result.current.isError).toBe(false);
  });

  test('debe manejar errores de fetch', async () => {
    // Simulamos un error de API prolijo
    mockFetch.mockResolvedValue({ 
      ok: false, 
      json: async () => ({ message: 'API Error' }) 
    });

    const { result } = renderHook(() => useDiccionarios(), { wrapper });

    // Con SWRConfig limpio y dedupingInterval: 0, el error debe saltar rápido
    await waitFor(() => expect(result.current.isError).toBe(true), { timeout: 3000 });
    expect(result.current.isLoading).toBe(false);
  });
});
