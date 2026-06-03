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
  const { categoriasData, medidasData, modelos } = useDiccionarios();

  // Obtener el grupo_modelo del modelo seleccionado
  const grupoModelo = useMemo(() => {
    if (!config.modeloPuerta || !modelos.length) return undefined;
    return modelos.find((m) => m.id === config.modeloPuerta)?.grupo_modelo;
  }, [config.modeloPuerta, modelos]);

  // Cálculo dinámico del código del producto (15 dígitos)
  const codigoGenerado = useMemo(() => {
    try {
      return generarCodigoSV(config, grupoModelo);
    } catch {
      return null;
    }
  }, [config, grupoModelo]);

  // Cálculo del prefijo (14 dígitos) para consultar manos disponibles
  const prefix14 = useMemo(() => {
    if (config.altura !== 3 && (!config.medida || config.medida.length !== 2)) return null;
    return generarPrefijoSV(config, grupoModelo);
  }, [config, grupoModelo]);

  // Hook para obtener manos disponibles (0, 1, 2)
  const { manosDisponibles } = useManos(prefix14);


  // Hook para obtener datos reales del artículo (incluyendo precio_venta) desde BD
  const { articulo, isLoading: isLoadingArticulo } = useArticulo(codigoGenerado);


  const [cantidad, setCantidad] = useState(1);
  const [errorValidacion, setErrorValidacion] = useState<string | null>(null);

  // Lógica para obtener la imagen seleccionada
  const imagenSeleccionada = useMemo(() => {
    if (!config.categoria) return null;

    const seleccion = categoriasData.find(c => {
      if (config.altura === 3) {
        return c.cod_categoria === config.categoria;
      }
      return c.cod_categoria === config.categoria && c.cod_subcategoria === config.subcategoria;
    });

    return seleccion?.url_imagen || null;
  }, [config.categoria, config.subcategoria, config.altura, categoriasData]);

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
    if (!config.subcategoria && config.altura !== 3) faltantes.push('Subcategoría');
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
    const fallbackSubcat = config.altura === 3 ? (config.categoria === 'R' ? 'REGLETA' : 'COSTADO') : `Mueble ${config.subcategoria}`;
    const titulo = articulo?.descripcion || fallbackSubcat;

    const precioFinalUnitario = PRECIO_UNITARIO;

    let valorMedida = config.medida;
    if (config.altura === 3 && config.medida.length === 8) {
      const ancho = parseInt(config.medida.substring(0, 4), 10);
      const alto = parseInt(config.medida.substring(4, 8), 10);
      valorMedida = `${ancho}x${alto} cm`;
    } else {
      const medidaSeleccionada = medidasData.find((m: any) =>
        m.cod_categoria === config.categoria &&
        m.cod_subcategoria === config.subcategoria &&
        m.codigo_medida === config.medida
      );
      valorMedida = medidaSeleccionada ? `${medidaSeleccionada.valor_medida} cm` : config.medida;
    }

    const detalles = [
      `Código ${codigoGenerado}`,
      `Categoría ${config.categoria}`,
      config.altura !== 3 && `Subcategoría ${config.subcategoria}`,
      `Medida ${valorMedida}`,
      traduccionAcabado(config.acabado),
      traduccionTirador(config.tirador),
      traduccionAltura(config.altura),
      traduccionMano(config.direccionPuerta),
    ].filter(Boolean).join(', ');

    const nuevoItem: ItemCarrito = {
      id,
      titulo,
      detalles,
      cantidad,
      precioUnitario: precioFinalUnitario,
      precioTotal: cantidad * precioFinalUnitario,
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
