import { renderHook, waitFor } from '@testing-library/react';
import { useDiccionarios } from '../hooks/useDiccionarios';

// Mock simple de fetch
const mockFetch = jest.fn();
globalThis.fetch = mockFetch as any;

describe('useDiccionarios', () => {
  beforeEach(() => {
    mockFetch.mockClear();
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
      .mockResolvedValueOnce({ ok: true, json: async () => mockCategorias });

    const { result } = renderHook(() => useDiccionarios());

    expect(result.current.isLoading).toBe(true);

    await waitFor(() => expect(result.current.isLoading).toBe(false));

    expect(result.current.modulos).toHaveLength(1);
    expect(result.current.modelos).toHaveLength(1);
    expect(result.current.categoriasUnicas).toHaveLength(1);
    expect(result.current.isError).toBe(false);
  });

  test('debe manejar errores de fetch', async () => {
    mockFetch.mockResolvedValue({ ok: false });

    const { result } = renderHook(() => useDiccionarios());

    await waitFor(() => expect(result.current.isLoading).toBe(false));

    expect(result.current.isError).toBe(true);
  });
});
