import useSWR from 'swr';
import { fetcher } from '../../../core/fetcher';

const API_BASE_URL = 'http://localhost:8000/api/catalogo';

/**
 * Hook: useManos
 * Obtiene la lista de manos (0, 1, 2) disponibles para un prefijo de 14 dígitos.
 */
export function useManos(prefix: string | null) {
  const { data, error, isLoading } = useSWR<string[]>(
    prefix && prefix.length === 14 ? `${API_BASE_URL}/manos-disponibles/${prefix}` : null,
    fetcher,
    {
      revalidateOnFocus: false,
      shouldRetryOnError: false
    }
  );

  return {
    manosDisponibles: data || [],
    isLoading,
    isError: error
  };
}
