import { useMemo } from 'react';
import { RadioButton } from '../../../shared/components/RadioButton';
import type { ConfiguracionProducto } from '../types/configuradorProductos';
import { useDiccionarios } from '../hooks/useDiccionarios';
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


  const { categoriasData, medidasData, costados, isLoading, isError } = useDiccionarios();

  // Filtrar categorías basándose en la altura (seguro desde la BD)
  const categoriasUnicasFiltradas = useMemo(() => {
    if (!categoriasData.length) return [];

    let filtradas = [];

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
        filtradas.map(c => [c.cod_categoria, { cod_categoria: c.cod_categoria, nombre_categoria: c.nombre_categoria }])
      ).values()
    );
  }, [categoriasData, config.altura]);

  // Filtrar subcategorías basándose en la categoría seleccionada (Regla 5.1: Calculate Derived State)
  const subcategoriasFiltradas = useMemo(() => {
    if (!config.categoria || !categoriasData.length) return [];

    const subcats = categoriasData.filter(c => c.cod_categoria === config.categoria);

    // Eliminamos duplicados por cod_subcategoria
    return Array.from(
      new Map(
        subcats.map((c) => [c.cod_subcategoria, { cod_subcategoria: c.cod_subcategoria, nombre_subcategoria: c.nombre_subcategoria }])
      ).values()
    );
  }, [categoriasData, config.categoria]);

  // Derivar las medidas disponibles
  const medidasDisponibles = useMemo(() => {
    if (!config.categoria || !config.subcategoria || !medidasData.length) return [];

    const medidaRow = medidasData.find(m =>
      m.cod_subcategoria === config.subcategoria &&
      m.codigos_categoria.includes(config.categoria)
    );

    return medidaRow ? medidaRow.medidas_disponibles : [];
  }, [medidasData, config.categoria, config.subcategoria]);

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

      {/* Medida */}
      <div className="bg-white p-5 rounded-xl shadow-sm border border-gray-200">
        <label className="block text-xs font-semibold text-gray-700 mb-2 uppercase">Medida</label>
        <select
          value={config.medida}
          onChange={(e) => handleChange('medida', e.target.value)}
          className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg bg-white cursor-pointer"
          disabled={!config.subcategoria || medidasDisponibles.length === 0}
        >
          <option value="" disabled>
            {!config.subcategoria ? 'Elige subcategoría primero' : (medidasDisponibles.length === 0 ? 'Sin medidas' : 'Selecciona...')}
          </option>
          {medidasDisponibles.map(m => (
            <option key={m} value={m}>{m}</option>
          ))}
        </select>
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

      {/* Costados de Remate */}
      <div className="bg-white p-5 rounded-xl shadow-sm border border-gray-200">
        <label className="block text-xs font-semibold text-gray-700 mb-2 uppercase">Costados de Remate</label>

        <div className="mb-4">
          <label className="block text-[10px] text-gray-500 mb-1 uppercase">Tipo</label>
          <select
            value={config.costadoTipo}
            onChange={(e) => handleChange('costadoTipo', e.target.value)}
            className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg bg-white cursor-pointer mb-3"
          >
            {costados.map(c => (
              <option key={c.codigo} value={c.codigo}>{c.nombre} (+{c.precioExtra}€)</option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-[10px] text-gray-500 mb-1 uppercase">Cantidad</label>
          <div className="flex gap-2">
            {[0, 1, 2].map((num) => (
              <RadioButton
                key={num}
                label={num.toString()}
                value={num}
                selectedValue={config.costadoCantidad}
                onChange={(val) => handleChange('costadoCantidad', val)}
              />
            ))}
          </div>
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
          <li><span className="font-semibold text-gray-800">Medida:</span> {config.medida || '-'}</li>
          <li><span className="font-semibold text-gray-800">Acabado:</span> {traduccionAcabado(config.acabado)}</li>
          <li><span className="font-semibold text-gray-800">Tirador:</span> {traduccionTirador(config.tirador)}</li>
          <li><span className="font-semibold text-gray-800">Altura:</span> {traduccionAltura(config.altura)}</li>
          <li><span className="font-semibold text-gray-800">Mano:</span> {traduccionMano(config.direccionPuerta)}</li>
          <li><span className="font-semibold text-gray-800">Costados:</span> {config.costadoCantidad}x {config.costadoTipo}</li>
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
