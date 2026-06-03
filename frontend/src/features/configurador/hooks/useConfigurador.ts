import { useState, useMemo } from 'react';
import type { ConfiguracionProducto } from '../types/configuradorProductos';
import { generarCodigoSV } from '../types/configuradorProductos';

// Valores por defecto para inicializar el configurador
const CONFIGURACION_INICIAL: ConfiguracionProducto = {
  modeloPuerta: '',
  codigoModulo: '',
  acabado: -1,
  tirador: -1,
  altura: -1,
  categoria: '',
  subcategoria: '',
  medida: '',
  ancho: '',
  alto: '',
  direccionPuerta: -1,
};

interface UseConfiguradoResult {
  config: ConfiguracionProducto;
  codigo: string;
  handleChange: (field: keyof ConfiguracionProducto, value: string | number) => void;
}

/**
 * Custom Hook: useConfigurador
 * 
 * Gestiona el estado del configurador de productos y calcula el código en tiempo real.
 * 
 * @returns Objeto con:
 *  - config: estado actual de la configuración
 *  - codigo: código generado de 15 dígitos
 *  - handleChange: función para actualizar cualquier campo
 */
export function useConfigurador(): UseConfiguradoResult {
  const [config, setConfig] = useState<ConfiguracionProducto>(CONFIGURACION_INICIAL);

  // Calcular el código en tiempo real usando useMemo para optimización
  const codigo = useMemo(() => {
    try {
      return generarCodigoSV(config);
    } catch {
      return 'Pendiente de configuración';
    }
  }, [config]);

  // Manejador de cambios que acepta cualquier campo de ConfiguracionProducto
  const handleChange = (field: keyof ConfiguracionProducto, value: string | number) => {
    setConfig((prevConfig) => {
      const nextConfig = {
        ...prevConfig,
        [field]: value,
      };

      // Si cambia la altura, reseteamos la selección de muebles para evitar estados inconsistentes
      if (field === 'altura') {
        nextConfig.categoria = '';
        nextConfig.subcategoria = '';
        nextConfig.medida = '';
        nextConfig.ancho = '';
        nextConfig.alto = '';
      }

      // Si cambia la categoría o subcategoría, también reseteamos las medidas
      if (field === 'categoria' || field === 'subcategoria') {
        nextConfig.medida = '';
        nextConfig.ancho = '';
        nextConfig.alto = '';
      }

      return nextConfig;
    });
  };

  return {
    config,
    codigo,
    handleChange,
  };
}
