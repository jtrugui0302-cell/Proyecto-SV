import { useMemo, useEffect } from 'react';
import { RadioButton } from '../../../shared/components/RadioButton';
import type { ConfiguracionProducto } from '../types/configuradorProductos';
import { useDiccionarios, type ArticuloCategorizacion } from '../hooks/useDiccionarios';
import { useMedidasVarios } from '../hooks/useMedidasVarios';
import {
  traduccionAcabado,
  traduccionTirador,
  traduccionAltura,
  traduccionMano
} from '../traducciones';

interface OpcionesDetalleProps {
  config: ConfiguracionProducto;
  cantidad: number;
  errorValidacion: string | null;
  handleChange: (field: keyof ConfiguracionProducto, value: string | number) => void;
  onIncrementar: () => void;
  onDecrementar: () => void;
  onSetCantidad: (val: number) => void;
  onAgregar: () => void;
  isLoadingArticulo?: boolean;
  manosDisponibles?: string[];
}



/**
 * Componente: OpcionesDetalle
 * Responsabilidad: Control de categorías, subcategorías, medidas, mano y cantidad.
 * Incluye el resumen de selección y el disparador para añadir al carrito.
 */
export function OpcionesDetalle({
  config,
  cantidad,
  errorValidacion,
  handleChange,
  onIncrementar,
  onDecrementar,
  onSetCantidad,
  onAgregar,
  isLoadingArticulo = false,
  manosDisponibles = [],
}: OpcionesDetalleProps) {


  const { categoriasData, medidasData, modelos: modelosData, isLoading, isError } = useDiccionarios();

  const grupoModelo = useMemo(() => {
    if (!modelosData || !config.modeloPuerta) return undefined;
    const match = modelosData.find((m: any) => m.id === config.modeloPuerta);
    return match?.grupo_modelo;
  }, [modelosData, config.modeloPuerta]);

  const { medidasVarios } = useMedidasVarios(config.altura === 3 ? grupoModelo : undefined);

  // Filtrar categorías basándose en la altura (seguro desde la BD)
  const categoriasUnicasFiltradas = useMemo(() => {
    if (config.altura === 3) {
      return [
        { cod_categoria: 'R', nombre_categoria: 'REGLETA' },
        { cod_categoria: 'C', nombre_categoria: 'COSTADO' }
      ] as any[];
    }

    if (!categoriasData.length) return [];

    let filtradas: ArticuloCategorizacion[] = [];

    if (config.altura === 0) {
      // Módulos Altos: Son los que tienen altura 1 en BD pero su nombre contiene ALTOS o COLUMNAS
      filtradas = categoriasData.filter(c =>
        c.altura === 1 && (
          c.nombre_categoria.toUpperCase().includes('ALTOS') ||
          c.nombre_categoria.toUpperCase().includes('COLUMNAS')
        )
      );
    } else if (config.altura === 1) {
      // Módulos 70: Son altura 1 en BD pero EXCLUIMOS los altos y columnas
      filtradas = categoriasData.filter(c =>
        c.altura === 1 &&
        !c.nombre_categoria.toUpperCase().includes('ALTOS') &&
        !c.nombre_categoria.toUpperCase().includes('COLUMNAS')
      );
    } else if (config.altura === 2) {
      // Módulos 80: Filtro directo por altura 2
      filtradas = categoriasData.filter(c => c.altura === 2);
    }

    return Array.from(
      new Map(
        filtradas.map((c: ArticuloCategorizacion) => [c.cod_categoria, { cod_categoria: c.cod_categoria, nombre_categoria: c.nombre_categoria }])
      ).values()
    );
  }, [categoriasData, config.altura]);

  // Filtrar subcategorías basándose en la categoría seleccionada (Regla 5.1: Calculate Derived State)
  const subcategoriasFiltradas = useMemo(() => {
    if (config.altura === 3) return [];
    if (!config.categoria || !categoriasData.length) return [];

    const subcats = categoriasData.filter(c => c.cod_categoria === config.categoria);

    // Eliminamos duplicados por cod_subcategoria
    return Array.from(
      new Map(
        subcats.map((c: ArticuloCategorizacion) => [c.cod_subcategoria, { cod_subcategoria: c.cod_subcategoria, nombre_subcategoria: c.nombre_subcategoria }])
      ).values()
    );
  }, [categoriasData, config.categoria]);

  // Derivar las medidas disponibles
  const medidasDisponibles = useMemo(() => {
    if (config.altura === 3) {
      if (!medidasVarios.length || !config.categoria) return [];
      return medidasVarios
        .filter((m) => m.tipo === config.categoria)
        .map((m) => {
          const w = parseInt(m.ancho, 10).toString();
          const h = parseInt(m.alto, 10).toString();
          return {
            cod_categoria: config.categoria,
            cod_subcategoria: '',
            codigo_medida: m.ancho + m.alto, // ej. '00100060'
            valor_medida: `${w}x${h}`,
          };
        });
    }

    if (!config.categoria || !config.subcategoria || !medidasData.length) return [];

    // Ahora filtramos directamente los registros exactos (inmutables) de mapeo_medidas_mueble
    return medidasData.filter((m: any) =>
      m.cod_categoria === config.categoria &&
      m.cod_subcategoria === config.subcategoria
    );
  }, [medidasData, medidasVarios, config.categoria, config.subcategoria, config.altura]);

  // Sincronizar ancho/alto virtuales si config.medida viene pre-seteada pero los campos virtuales están vacíos
  useEffect(() => {
    if (config.medida && medidasDisponibles.length) {
      const match = medidasDisponibles.find((m: any) => m.codigo_medida === config.medida);
      if (match) {
        const parts = match.valor_medida.split('x');
        const parsedAncho = parts[0];
        const parsedAlto = parts.length > 1 ? parts[1] : (config.altura === 1 ? '70' : config.altura === 2 ? '80' : '');

        // Si no están sincronizados en el estado, los sincronizamos llamando a handleChange
        if (config.ancho !== parsedAncho) {
          handleChange('ancho', parsedAncho);
        }
        if (config.alto !== parsedAlto) {
          handleChange('alto', parsedAlto);
        }
      }
    }
  }, [config.medida, medidasDisponibles, config.ancho, config.alto, config.altura, handleChange]);

  // Obtener todos los anchos únicos disponibles para el mueble seleccionado
  const anchosDisponibles = useMemo(() => {
    if (!medidasDisponibles.length) return [];

    // Obtenemos los valores de ancho únicos (primera parte antes de la 'x')
    const anchos = medidasDisponibles.map((m: any) => m.valor_medida.split('x')[0]);
    return Array.from(new Set(anchos)).sort((a: any, b: any) => Number(a) - Number(b));
  }, [medidasDisponibles]);

  // Obtener todos los altos únicos disponibles para el mueble seleccionado
  const altosDisponibles = useMemo(() => {
    if (!medidasDisponibles.length) return [];

    let altos: string[] = [];
    medidasDisponibles.forEach((m: any) => {
      const parts = m.valor_medida.split('x');
      if (parts.length > 1) {
        altos.push(parts[1]);
      } else {
        // Alto implícito según Tipo/Altura
        if (config.altura === 1) altos.push('70');
        else if (config.altura === 2) altos.push('80');
      }
    });

    return Array.from(new Set(altos)).sort((a: any, b: any) => Number(a) - Number(b));
  }, [medidasDisponibles, config.altura]);

  // Filtrar los altos disponibles en base al ancho seleccionado
  const altosFiltrados = useMemo(() => {
    if (!config.ancho) return altosDisponibles;

    const altos: string[] = [];
    medidasDisponibles.forEach((m: any) => {
      const parts = m.valor_medida.split('x');
      const widthVal = parts[0];
      if (widthVal === config.ancho) {
        if (parts.length > 1) {
          altos.push(parts[1]);
        } else {
          if (config.altura === 1) altos.push('70');
          else if (config.altura === 2) altos.push('80');
        }
      }
    });
    return Array.from(new Set(altos)).sort((a: any, b: any) => Number(a) - Number(b));
  }, [config.ancho, altosDisponibles, medidasDisponibles, config.altura]);

  // Filtrar los anchos disponibles en base al alto seleccionado
  const anchosFiltrados = useMemo(() => {
    if (!config.alto) return anchosDisponibles;

    const anchos: string[] = [];
    medidasDisponibles.forEach((m: any) => {
      const parts = m.valor_medida.split('x');
      const hasHeight = parts.length > 1;
      const heightVal = hasHeight ? parts[1] : (config.altura === 1 ? '70' : config.altura === 2 ? '80' : '');
      if (heightVal === config.alto) {
        anchos.push(parts[0]);
      }
    });
    return Array.from(new Set(anchos)).sort((a: any, b: any) => Number(a) - Number(b));
  }, [config.alto, anchosDisponibles, medidasDisponibles, config.altura]);

  const resolverMedidaFisica = (anchoVal: string, altoVal: string) => {
    if (!anchoVal) {
      handleChange('medida', '');
      return;
    }

    const match = medidasDisponibles.find((m: any) => {
      const parts = m.valor_medida.split('x');
      const w = parts[0];
      const h = parts.length > 1 ? parts[1] : (config.altura === 1 ? '70' : config.altura === 2 ? '80' : '');

      if (altoVal) {
        return w === anchoVal && h === altoVal;
      } else {
        return w === anchoVal && parts.length === 1;
      }
    });

    if (match) {
      handleChange('medida', match.codigo_medida);
    } else {
      const fallbackMatch = medidasDisponibles.find((m: any) => {
        const parts = m.valor_medida.split('x');
        return parts[0] === anchoVal && parts.length === 1;
      });

      if (fallbackMatch) {
        handleChange('medida', fallbackMatch.codigo_medida);
      } else {
        handleChange('medida', '');
      }
    }
  };

  const handleAnchoChange = (nuevoAncho: string) => {
    handleChange('ancho', nuevoAncho);

    let nuevoAlto = config.alto || '';
    if (config.altura === 1) nuevoAlto = '70';
    else if (config.altura === 2) nuevoAlto = '80';

    const altosValidos: string[] = [];
    medidasDisponibles.forEach((m: any) => {
      const parts = m.valor_medida.split('x');
      const widthVal = parts[0];
      if (widthVal === nuevoAncho) {
        if (parts.length > 1) {
          altosValidos.push(parts[1]);
        } else {
          if (config.altura === 1) altosValidos.push('70');
          else if (config.altura === 2) altosValidos.push('80');
        }
      }
    });

    if (!altosValidos.includes(nuevoAlto)) {
      if (altosValidos.length === 1) {
        nuevoAlto = altosValidos[0];
        handleChange('alto', nuevoAlto);
      } else {
        nuevoAlto = '';
        handleChange('alto', '');
      }
    }

    resolverMedidaFisica(nuevoAncho, nuevoAlto);
  };

  const handleAltoChange = (nuevoAlto: string) => {
    handleChange('alto', nuevoAlto);

    let nuevoAncho = config.ancho || '';
    const anchosValidos: string[] = [];
    medidasDisponibles.forEach((m: any) => {
      const parts = m.valor_medida.split('x');
      const hasHeight = parts.length > 1;
      const heightVal = hasHeight ? parts[1] : (config.altura === 1 ? '70' : config.altura === 2 ? '80' : '');
      if (heightVal === nuevoAlto) {
        anchosValidos.push(parts[0]);
      }
    });

    if (!anchosValidos.includes(nuevoAncho)) {
      if (anchosValidos.length === 1) {
        nuevoAncho = anchosValidos[0];
        handleChange('ancho', nuevoAncho);
      } else {
        nuevoAncho = '';
        handleChange('ancho', '');
      }
    }

    resolverMedidaFisica(nuevoAncho, nuevoAlto);
  };

  if (isError) return <div className="text-red-500 text-center py-4">Error al cargar datos de categorías.</div>;

  return (
    <div className="col-span-12 lg:col-span-3 flex flex-col gap-6">
      {/* Categoría */}
      <div className="bg-white p-5 rounded-xl shadow-sm border border-gray-200">
        <label className="block text-xs font-semibold text-gray-700 mb-2 uppercase">Categoría</label>
        <select
          value={config.categoria}
          onChange={(e) => {
            handleChange('categoria', e.target.value);
            handleChange('subcategoria', ''); // Resetear subcategoría al cambiar categoría
            handleChange('medida', ''); // Resetear medida
          }}
          className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg bg-white cursor-pointer"
          disabled={isLoading}
        >
          <option value="" disabled>{isLoading ? 'Cargando...' : 'Selecciona...'}</option>
          {categoriasUnicasFiltradas.map(cat => (
            <option key={cat.cod_categoria} value={cat.cod_categoria}>{cat.nombre_categoria}</option>
          ))}
        </select>
      </div>

      {/* Subcategoría */}
      {config.altura !== 3 && (
      <div className="bg-white p-5 rounded-xl shadow-sm border border-gray-200">
        <label className="block text-xs font-semibold text-gray-700 mb-2 uppercase">Subcategoría</label>
        <select
          value={config.subcategoria}
          onChange={(e) => {
            handleChange('subcategoria', e.target.value);
            handleChange('medida', ''); // IMPORTANTE: Resetear medida al cambiar subcat
          }}
          className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg bg-white cursor-pointer"
          disabled={isLoading || !config.categoria}
        >
          <option value="" disabled>
            {isLoading ? 'Cargando...' : !config.categoria ? 'Elige categoría primero' : 'Selecciona...'}
          </option>
          {subcategoriasFiltradas.map(sub => (
            <option key={sub.cod_subcategoria} value={sub.cod_subcategoria}>{sub.nombre_subcategoria}</option>
          ))}
        </select>
      </div>
      )}

      {/* Medidas (Ancho y Alto) */}
      <div className="bg-white p-5 rounded-xl shadow-sm border border-gray-200">
        <label className="block text-xs font-semibold text-gray-700 mb-3 uppercase">Medidas</label>
        <div className="grid grid-cols-2 gap-3">
          {/* Ancho */}
          <div>
            <label className="block text-[11px] font-medium text-gray-500 mb-1">Ancho</label>
            <select
              value={config.ancho || ''}
              onChange={(e) => handleAnchoChange(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg bg-white cursor-pointer"
              disabled={(!config.subcategoria && config.altura !== 3) || anchosFiltrados.length === 0}
            >
              <option value="" disabled>
                {isLoading ? '...' : 'Ancho'}
              </option>
              {anchosFiltrados.map((w: string) => (
                <option key={w} value={w}>{w} cm</option>
              ))}
            </select>
          </div>

          {/* Alto */}
          <div>
            <label className="block text-[11px] font-medium text-gray-500 mb-1">Alto</label>
            <select
              value={config.alto || ''}
              onChange={(e) => handleAltoChange(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg bg-white cursor-pointer"
              disabled={(!config.subcategoria && config.altura !== 3) || altosFiltrados.length === 0 || config.altura === 1 || config.altura === 2}
            >
              <option value="" disabled>
                {isLoading ? '...' : 'Alto'}
              </option>
              {altosFiltrados.map((h: string) => (
                <option key={h} value={h}>{h} cm</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Mano (Dirección) */}
      <div className="bg-white p-5 rounded-xl shadow-sm border border-gray-200">
        <label className="block text-xs font-semibold text-gray-700 mb-2 uppercase">Mano</label>
        <div className="flex flex-row flex-wrap gap-2">
          <RadioButton
            label="Sin mano"
            value={0}
            selectedValue={config.direccionPuerta}
            onChange={(value) => handleChange('direccionPuerta', value)}
            disabled={!manosDisponibles.includes('0')}
          />
          <RadioButton
            label="Izquierda"
            value={1}
            selectedValue={config.direccionPuerta}
            onChange={(value) => handleChange('direccionPuerta', value)}
            disabled={!manosDisponibles.includes('1')}
          />
          <RadioButton
            label="Derecha"
            value={2}
            selectedValue={config.direccionPuerta}
            onChange={(value) => handleChange('direccionPuerta', value)}
            disabled={!manosDisponibles.includes('2')}
          />

        </div>
      </div>

      {/* Resumen de Configuración */}
      <div className="bg-slate-50 p-4 rounded-xl shadow-inner border border-gray-200 mt-2">
        <h3 className="text-xs font-bold text-[#00aec7] uppercase tracking-wider mb-3">Resumen de Selección</h3>
        <ul className="grid grid-cols-2 gap-x-4 gap-y-2 text-xs text-gray-600">
          <li><span className="font-semibold text-gray-800">Modelo:</span> {config.modeloPuerta || '-'}</li>
          <li><span className="font-semibold text-gray-800">Módulo:</span> {config.codigoModulo || '-'}</li>
          <li><span className="font-semibold text-gray-800">Categoría:</span> {config.categoria || '-'}</li>
          <li><span className="font-semibold text-gray-800">Subcategoría:</span> {config.subcategoria || '-'}</li>
          <li><span className="font-semibold text-gray-800">Medida Ancho:</span> {
            medidasDisponibles.find((m: any) => m.codigo_medida === config.medida)?.valor_medida?.split('x')[0] || '-'
          } cm</li>
          <li><span className="font-semibold text-gray-800">Medida Alto:</span> {
            medidasDisponibles.find((m: any) => m.codigo_medida === config.medida)?.valor_medida?.split('x')[1] || (config.altura === 2 ? '80' : '70')
          } cm</li>
          <li><span className="font-semibold text-gray-800">Acabado:</span> {traduccionAcabado(config.acabado)}</li>
          <li><span className="font-semibold text-gray-800">Tirador:</span> {traduccionTirador(config.tirador)}</li>
          <li><span className="font-semibold text-gray-800">Tipo/Altura:</span> {traduccionAltura(config.altura)}</li>
          <li><span className="font-semibold text-gray-800">Mano:</span> {traduccionMano(config.direccionPuerta)}</li>
        </ul>
      </div>

      {/* Control de Cantidad */}
      <div className="bg-white p-5 rounded-xl shadow-sm border border-gray-200">
        <label className="block text-xs font-semibold text-gray-700 mb-3 uppercase">Cantidad</label>
        <div className="flex items-center gap-3 mb-4">
          <button onClick={onDecrementar} className="w-10 h-10 rounded-lg border-2 border-gray-300 hover:border-[#00aec7] transition-all font-bold">−</button>
          <input
            type="number"
            value={cantidad}
            onChange={(e) => onSetCantidad(Math.max(1, parseInt(e.target.value) || 1))}
            className="flex-1 text-center px-3 py-2 border border-gray-300 rounded-lg"
          />
          <button onClick={onIncrementar} className="w-10 h-10 rounded-lg border-2 border-gray-300 hover:border-[#00aec7] transition-all font-bold">+</button>
        </div>
      </div>

      {errorValidacion && <div className="bg-red-50 text-red-600 p-3 rounded-lg text-sm font-bold">{errorValidacion}</div>}

      <button
        onClick={onAgregar}
        disabled={isLoadingArticulo}
        className={`w-full text-white text-lg font-bold py-3 rounded-xl shadow-lg transition-all transform hover:shadow-xl ${isLoadingArticulo ? 'bg-gray-400 cursor-not-allowed' : 'bg-[#eb5c00] hover:bg-[#c94e00]'
          }`}
      >
        {isLoadingArticulo ? 'Buscando Precio...' : 'Añadir al Carrito'}
      </button>

    </div>
  );
}
