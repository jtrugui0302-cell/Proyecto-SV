import useSWR from 'swr';
import { fetcher, API_BASE_URL } from '../../../core/fetcher';

export interface MedidaVarios {
  tipo: string;
  ancho: string;
  alto: string;
}

export const useMedidasVarios = (grupoModelo?: string) => {
  const { data, error, isLoading } = useSWR<MedidaVarios[]>(
    grupoModelo && grupoModelo.length === 4 
      ? `${API_BASE_URL}/medidas-varios/${grupoModelo}` 
      : null,
    fetcher,
    {
      revalidateOnFocus: false,
    }
  );

  return {
    medidasVarios: data || [],
    isLoading,
    isError: error,
  };
};
