import { useMemo } from 'react';
import useSWR from 'swr';
import { fetcher, API_BASE_URL } from '../../../core/fetcher';
import { 
  moduloAdapter, 
  modeloMaterialAdapter, 
  articulosCategorizacionAdapter,
  medidasAdapter,
  costadosAdapter
} from '../../../adapters/diccionarios.adapter';

// Definimos los tipos de datos basándonos en lo que envía el backend
export interface Modulo {
  id: number;
  codigo_modulo: string;
  descripcion: string;
}

export interface ModeloMaterial {
  id: string;
  grupo_modelo: string;
  modelo: string;
}

export interface ArticuloCategorizacion {
  id: number;
  nombre_categoria: string;
  cod_categoria: string;
  nombre_subcategoria: string;
  cod_subcategoria: string;
  url: string;
  altura: number;
}

export interface Medida {
  id: number;
  codigos_categoria: string[];
  cod_subcategoria: string;
  medidas_disponibles: string[];
}


export function useDiccionarios() {
  // Usamos SWR para gestionar las peticiones en paralelo
  const { data: rawModulos, error: errorModulos, isLoading: loadingModulos } = useSWR<any[]>(`${API_BASE_URL}/modulos`, fetcher);
  const { data: rawModelos, error: errorModelos, isLoading: loadingModelos } = useSWR<any[]>(`${API_BASE_URL}/modelos`, fetcher);
  const { data: rawCategorias, error: errorCategorias, isLoading: loadingCategorias } = useSWR<any[]>(`${API_BASE_URL}/categorias`, fetcher);
  const { data: rawMedidas, error: errorMedidas, isLoading: loadingMedidas } = useSWR<any[]>(`${API_BASE_URL}/medidas`, fetcher);
  const { data: rawCostados } = useSWR<any[]>(`${API_BASE_URL}/costados`, fetcher);

  // Adaptamos los datos solo cuando SWR recibe información nueva (useMemo)
  const modulos = useMemo(() => moduloAdapter(rawModulos), [rawModulos]);
  const modelos = useMemo(() => modeloMaterialAdapter(rawModelos), [rawModelos]);
  const categoriasData = useMemo(() => articulosCategorizacionAdapter(rawCategorias), [rawCategorias]);
  const medidasData = useMemo(() => medidasAdapter(rawMedidas), [rawMedidas]);
  const costados = useMemo(() => costadosAdapter(rawCostados), [rawCostados]);

  // Consolidamos estados
  const isLoading = loadingModulos || loadingModelos || loadingCategorias || loadingMedidas;
  const isError = !!(errorModulos || errorModelos || errorCategorias || errorMedidas);

  return {
    modulos,
    modelos,
    categoriasData,
    medidasData,
    costados,
    isLoading,
    isError,
  };
}
