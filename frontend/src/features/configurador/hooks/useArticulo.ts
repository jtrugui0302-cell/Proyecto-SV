import useSWR from 'swr';
import { fetcher, API_BASE_URL } from '../../../core/fetcher';

export interface Articulo {
  codigo: string;
  descripcion: string;
  precio_venta: number;
}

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
