'use client';

import { useState, useMemo } from 'react';
import { useConfigurador } from '../hooks/useConfigurador';
import { useCarrito } from '../hooks/useCarrito';
import { useDiccionarios } from '../hooks/useDiccionarios';
import { useArticulo } from '../hooks/useArticulo';
import { useManos } from '../hooks/useManos';

import { generarCodigoSV, generarPrefijoSV } from '../types/configuradorProductos';

import type { ItemCarrito } from '../types/carrito.interface';


// Componentes Refactorizados
import { ConfiguradorHeader } from './ConfiguradorHeader';
import { SelectorControles } from './SelectorControles';
import { OpcionesDetalle } from './OpcionesDetalle';
import { VisorProducto } from './VisorProducto';
import { SidebarCarrito } from './SidebarCarrito';
import { ConfiguradorFooter } from './ConfiguradorFooter';

import { 
  traduccionAcabado, 
  traduccionTirador, 
  traduccionAltura, 
  traduccionMano 
} from '../traducciones';

/**
 * Componente: PanelConfigurador (Orquestador)
 * 
 * Responsabilidad: Coordinar el estado del configurador y el carrito,
 * distribuyendo las propiedades a los sub-componentes especializados.
 * Sigue el patrón Container/Presenter.
 */
export function PanelConfigurador() {
  // HOOKS DE ESTADO Y LÓGICA
  const { config, handleChange } = useConfigurador();
  const { items, totalPedido, agregarItem, eliminarItem, actualizarCantidad } = useCarrito();
  const { categoriasData, medidasData, costados } = useDiccionarios();

  
  // Cálculo dinámico del código del producto (15 dígitos)
  const codigoGenerado = useMemo(() => {
    try {
      // 1. Obtener la lista de medidas disponibles para esta configuración específica
      const medidaRow = medidasData.find(m => 
        m.cod_subcategoria === config.subcategoria && 
        m.codigos_categoria.includes(config.categoria)
      );
      const medidasDisponibles = medidaRow ? medidaRow.medidas_disponibles : [];

      // 2. Encontrar el índice de la medida seleccionada (empezando en 1)
      const indiceMedida = medidasDisponibles.indexOf(config.medida) + 1;

      // 3. Si no hay medida o no está en la lista, el código es "00" o lanzará error el generador
      // Si existe, se multiplica por 5 y se formatea a 2 dígitos (ej: 1*5=05, 2*5=10)
      // NOTA: Se multiplica por 5 para dejar huecos (espaciado) y poder insertar medidas 
      // intermedias en el futuro sin romper el orden correlativo (ej: 06, 07...).
      // Se limita a 2 dígitos según requerimiento técnico.
      const codigoMedida = indiceMedida > 0 
        ? (indiceMedida * 5).toString().padStart(2, '0').slice(-2) 
        : config.medida; // Fallback al valor original si no se encuentra (para validación)


      // 4. Clonamos la config para no mutar el estado original y pasamos el código mapeado
      return generarCodigoSV({
        ...config,
        medida: codigoMedida
      });
    } catch {
      return null;
    }
  }, [config, medidasData]);

  // Cálculo del prefijo (14 dígitos) para consultar manos disponibles
  const prefix14 = useMemo(() => {
    // 1. Obtener la lista de medidas disponibles
    const medidaRow = medidasData.find(m => 
      m.cod_subcategoria === config.subcategoria && 
      m.codigos_categoria.includes(config.categoria)
    );
    const medidasDisponibles = medidaRow ? medidaRow.medidas_disponibles : [];

    // 2. Mapear medida actual a código de 2 dígitos (factor x5)
    const indiceMedida = medidasDisponibles.indexOf(config.medida) + 1;
    const codigoMedida = indiceMedida > 0 
      ? (indiceMedida * 5).toString().padStart(2, '0').slice(-2) 
      : null;

    if (!codigoMedida) return null;

    // 3. Generar prefijo de 14 caracteres usando la medida técnica
    return generarPrefijoSV({
      ...config,
      medida: codigoMedida
    });
  }, [config, medidasData]);

  // Hook para obtener manos disponibles (0, 1, 2)
  const { manosDisponibles } = useManos(prefix14);

  
  // Hook para obtener datos reales del artículo (incluyendo precio_venta) desde BD
  const { articulo, isLoading: isLoadingArticulo } = useArticulo(codigoGenerado);


  const [cantidad, setCantidad] = useState(1);
  const [errorValidacion, setErrorValidacion] = useState<string | null>(null);

  // Lógica para obtener la imagen seleccionada
  const imagenSeleccionada = useMemo(() => {
    if (!config.categoria || !config.subcategoria) return null;
    
    const seleccion = categoriasData.find(
      c => c.cod_categoria === config.categoria && c.cod_subcategoria === config.subcategoria
    );
    
    return seleccion?.url || null;
  }, [config.categoria, config.subcategoria, categoriasData]);
  
  // El precio base ahora viene del artículo en la BD, o un fallback de 0 si no existe
  const PRECIO_UNITARIO = articulo?.precio_venta || 0;

  // MANEJADORES DE EVENTOS
  const incrementarCantidad = () => setCantidad((prev) => prev + 1);
  const decrementarCantidad = () => setCantidad((prev) => (prev > 1 ? prev - 1 : 1));

  const handleAgregarAlCarrito = () => {
    const faltantes: string[] = [];

    if (!config.modeloPuerta) faltantes.push('Modelo');
    if (!config.codigoModulo) faltantes.push('Módulo');
    if (!config.categoria) faltantes.push('Categoría');
    if (!config.subcategoria) faltantes.push('Subcategoría');
    if (!config.medida) faltantes.push('Medida');
    if (config.acabado === -1) faltantes.push('Acabado');
    if (config.tirador === -1) faltantes.push('Tirador');
    if (config.altura === -1) faltantes.push('Altura');
    if (config.direccionPuerta === -1) faltantes.push('Mano');

    if (faltantes.length > 0) {
      setErrorValidacion(`Por favor, selecciona: ${faltantes.join(', ')}`);
      return;
    }

    if (!codigoGenerado) {
      setErrorValidacion('Error al generar el código del producto');
      return;
    }

    if (!articulo && !isLoadingArticulo) {
      setErrorValidacion(`El producto con código ${codigoGenerado} no existe en el catálogo oficial.`);
      return;
    }

    setErrorValidacion(null);

    const id = codigoGenerado; 
    const titulo = articulo?.descripcion || `Mueble ${config.subcategoria}`;

    // Obtener precio de costados si aplica
    const costadoSeleccionado = costados.find(c => c.codigo === config.costadoTipo);
    const precioExtraCostados = (costadoSeleccionado?.precioExtra || 0) * config.costadoCantidad;
    const precioFinalUnitario = PRECIO_UNITARIO + precioExtraCostados;

    const detalles = [
      `Código ${codigoGenerado}`,
      `Categoría ${config.categoria}`,
      `Subcategoría ${config.subcategoria}`,
      `Medida ${config.medida}`,
      traduccionAcabado(config.acabado),
      traduccionTirador(config.tirador),
      traduccionAltura(config.altura),
      traduccionMano(config.direccionPuerta),
      config.costadoCantidad > 0 ? `${config.costadoCantidad}x Costado ${costadoSeleccionado?.nombre || config.costadoTipo}` : null
    ].filter(Boolean).join(', ');

    const nuevoItem: ItemCarrito = {
      id,
      titulo,
      detalles,
      cantidad,
      precioUnitario: precioFinalUnitario,
      precioTotal: cantidad * precioFinalUnitario,
      costadoTipo: config.costadoTipo,
      costadoCantidad: config.costadoCantidad,
    };

    agregarItem(nuevoItem);
  };

  return (
    <div className="w-full min-h-screen bg-slate-50 flex flex-col animate-fade-in">
      <ConfiguradorHeader />

      <SelectorControles 
        config={config} 
        handleChange={handleChange} 
      />

      <main className="w-full px-4 md:px-8 xl:px-12 grid grid-cols-12 gap-8 py-6 flex-1 items-stretch">
        <OpcionesDetalle 
          config={config}
          cantidad={cantidad}
          errorValidacion={errorValidacion}
          handleChange={handleChange}
          onIncrementar={incrementarCantidad}
          onDecrementar={decrementarCantidad}
          onSetCantidad={setCantidad}
          onAgregar={handleAgregarAlCarrito}
          isLoadingArticulo={isLoadingArticulo}
          manosDisponibles={manosDisponibles}
        />



        <VisorProducto 
          cantidad={cantidad} 
          precioBase={PRECIO_UNITARIO}
          imageUrl={imagenSeleccionada}
        />


        <SidebarCarrito 
          items={items}
          totalPedido={totalPedido}
          onEliminar={eliminarItem}
          onActualizarCantidad={actualizarCantidad}
        />
      </main>

      <ConfiguradorFooter />
    </div>
  );
}
