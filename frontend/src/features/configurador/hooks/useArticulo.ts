import useSWR from 'swr';
import { fetcher } from '../../../core/fetcher';

export interface Articulo {
  codigo: string;
  descripcion: string;
  precio_venta: number;
}

const API_BASE_URL = 'http://localhost:8000/api/catalogo';

export function useArticulo(codigo: string | null) {
  const { data, error, isLoading } = useSWR<Articulo>(
    codigo && codigo.length === 15 ? `${API_BASE_URL}/articulo/${codigo}` : null,
    fetcher,
    {
      revalidateOnFocus: false,
      shouldRetryOnError: false
    }
  );

  return {
    articulo: data,
    isLoading,
    isError: error
  };
}
