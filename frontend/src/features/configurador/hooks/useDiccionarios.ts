import { useMemo } from 'react';
import useSWR from 'swr';
import { fetcher } from '../../../core/fetcher';
import { 
  moduloAdapter, 
  modeloMaterialAdapter, 
  articulosCategorizacionAdapter 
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
}

// URL base de la API - Alineada con el backend (/api/catalogo)
const API_BASE_URL = 'http://localhost:8000/api/catalogo';

export function useDiccionarios() {
  // Usamos SWR para gestionar las tres peticiones en paralelo
  const { data: rawModulos, error: errorModulos, isLoading: loadingModulos } = useSWR<any[]>(`${API_BASE_URL}/modulos`, fetcher);
  const { data: rawModelos, error: errorModelos, isLoading: loadingModelos } = useSWR<any[]>(`${API_BASE_URL}/modelos`, fetcher);
  const { data: rawCategorias, error: errorCategorias, isLoading: loadingCategorias } = useSWR<any[]>(`${API_BASE_URL}/categorias`, fetcher);

  // Adaptamos los datos solo cuando SWR recibe información nueva (useMemo)
  const modulos = useMemo(() => moduloAdapter(rawModulos), [rawModulos]);
  const modelos = useMemo(() => modeloMaterialAdapter(rawModelos), [rawModelos]);
  const categoriasData = useMemo(() => articulosCategorizacionAdapter(rawCategorias), [rawCategorias]);

  // Derivamos las categorías únicas de forma optimizada
  const categoriasUnicas = useMemo(() => {
    if (!categoriasData.length) return [];
    
    return Array.from(
      new Map(
        categoriasData.map((c) => [
          c.cod_categoria, 
          { cod_categoria: c.cod_categoria, nombre_categoria: c.nombre_categoria }
        ])
      ).values()
    );
  }, [categoriasData]);

  // Consolidamos estados
  const isLoading = loadingModulos || loadingModelos || loadingCategorias;
  const isError = !!(errorModulos || errorModelos || errorCategorias);

  return {
    modulos,
    modelos,
    categoriasData,
    categoriasUnicas,
    isLoading,
    isError,
  };
}
