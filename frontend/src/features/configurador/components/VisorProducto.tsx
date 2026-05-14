import React, { useState, useEffect } from 'react';

interface VisorProductoProps {
  cantidad: number;
  precioBase: number;
  imageUrl?: string | null;
}

/**
 * Componente: VisorProducto
 * Responsabilidad: Mostrar la previsualización del producto con estética Premium.
 * Incluye estados de carga, micro-interacciones y overlays de información (Glassmorphism).
 */
export function VisorProducto({ cantidad, precioBase, imageUrl }: VisorProductoProps) {
  const [isImageLoading, setIsImageLoading] = useState(true);

  // Resetear el estado de carga cuando cambia la URL
  useEffect(() => {
    if (imageUrl) {
      setIsImageLoading(true);
    }
  }, [imageUrl]);

  const precioFormateado = new Intl.NumberFormat('es-ES', {
    style: 'currency',
    currency: 'EUR'
  }).format(precioBase);

  const totalFormateado = new Intl.NumberFormat('es-ES', {
    style: 'currency',
    currency: 'EUR'
  }).format(cantidad * precioBase);

  return (
    <div className="col-span-12 lg:col-span-5 xl:col-span-4 flex flex-col items-center justify-start py-4lg:top-24">
      {/* Contenedor del Visualizador de Imagen */}
      <div className="relative w-full max-w-[500px] aspect-square mx-auto bg-white rounded-3xl overflow-hidden shadow-xl border border-gray-100 group transition-all duration-500 hover:shadow-2xl">

        {/* Overlay Superior Derecha: Precio Unitario (Glassmorphism) */}
        <div className="absolute top-4 right-4 z-10 bg-white/70 backdrop-blur-md border border-white/40 shadow-sm px-4 py-2 rounded-full transform transition-transform duration-300 group-hover:scale-110">
          <span className="text-[10px] uppercase tracking-wider font-bold text-gray-400 block leading-none mb-1">Precio Base</span>
          <span className="text-sm font-black text-gray-800">{precioFormateado}</span>
        </div>

        {/* Overlay Superior Izquierda: Etiqueta de Calidad (Glassmorphism) */}
        <div className="absolute top-4 left-4 z-10 bg-[#00aec7]/10 backdrop-blur-md border border-[#00aec7]/20 px-3 py-1.5 rounded-full flex items-center gap-2">
          <div className="w-2 h-2 bg-[#00aec7] rounded-full animate-pulse"></div>
          <span className="text-[10px] font-bold text-[#00aec7] uppercase tracking-widest">Premium Quality</span>
        </div>

        {/* Skeleton Loader / Placeholder */}
        {(isImageLoading || !imageUrl) && (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-slate-50 animate-pulse">
            <div className="w-20 h-20 bg-slate-200/60 rounded-full flex items-center justify-center mb-4">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-10 w-10 text-slate-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
            </div>
            {!imageUrl && (
              <p className="text-slate-400 font-medium text-xs uppercase tracking-widest text-center px-8">
                Configura tu mueble <br /> para visualizar
              </p>
            )}
          </div>
        )}

        {/* Imagen Real con efectos de transición */}
        {imageUrl && (
          <img
            src={imageUrl}
            alt="Vista previa del producto"
            className={`w-full h-full object-contain p-8 transition-all duration-700 ease-out cursor-zoom-in ${isImageLoading ? 'opacity-0 scale-95' : 'opacity-100 scale-100 hover:scale-110'
              }`}
            onLoad={() => setIsImageLoading(false)}
            onError={(e) => {
              setIsImageLoading(false);
              (e.target as HTMLImageElement).src = 'https://via.placeholder.com/500?text=Imagen+no+disponible';
            }}
          />
        )}
      </div>

      {/* Desglose de Precio - Estética Profesional */}
      <div className="w-full max-w-[340px] mx-auto mt-10 relative">
        {/* Decoración de fondo */}
        <div className="absolute -inset-1 bg-gradient-to-r from-[#00aec7] to-[#eb5c00] rounded-3xl blur opacity-5 group-hover:opacity-10 transition duration-1000"></div>

        <div className="relative bg-white border border-gray-100 rounded-2xl p-6 text-center shadow-lg">
          <div className="space-y-1 mb-5">
            <span className="inline-block px-3 py-1 bg-slate-100 rounded-full text-[10px] font-bold text-slate-500 uppercase tracking-[0.2em]">
              Inversión estimada
            </span>
          </div>

          <div className="flex flex-col items-center">
            <span className="text-xs text-gray-400 mb-1">Total para {cantidad} {cantidad === 1 ? 'unidad' : 'unidades'}</span>
            <p className="text-4xl font-black text-gray-900 tracking-tighter flex items-start justify-center">
              {totalFormateado.split(',')[0]}
              <span className="text-xl mt-1 font-bold">,{totalFormateado.split(',')[1]}</span>
            </p>
          </div>

          <div className="mt-6 pt-5 border-t border-dashed border-gray-100">
            <div className="flex items-center justify-center gap-2 text-[#00aec7]">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
              </svg>
              <span className="text-[10px] font-bold uppercase tracking-wider">IVA Incluido</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
