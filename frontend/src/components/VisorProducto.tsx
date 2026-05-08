import React from 'react';

interface VisorProductoProps {
  cantidad: number;
  precioBase: number;
  imageUrl?: string | null;
}

/**
 * Componente: VisorProducto
 * Responsabilidad: Mostrar la previsualización del producto y el desglose de precio actual.
 * Ahora soporta imágenes dinámicas basadas en la selección de categoría y subcategoría.
 */
export function VisorProducto({ cantidad, precioBase, imageUrl }: VisorProductoProps) {
  return (
    <div className="col-span-12 lg:col-span-5 xl:col-span-4 flex flex-col items-center justify-start py-4">
      {/* Contenedor del Visualizador de Imagen */}
      <div className="w-full max-w-[500px] aspect-square mx-auto border-2 border-dashed border-gray-200 bg-white rounded-2xl flex items-center justify-center overflow-hidden shadow-sm transition-all duration-500 hover:shadow-md group">
        {imageUrl ? (
          <img 
            src={imageUrl} 
            alt="Vista previa del producto" 
            className="w-full h-full object-contain p-4 animate-scale-in"
            onError={(e) => {
              (e.target as HTMLImageElement).src = 'https://via.placeholder.com/500?text=Imagen+no+disponible';
            }}
          />
        ) : (
          <div className="flex flex-col items-center gap-4 px-8 text-center">
            <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center animate-pulse">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-slate-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
            </div>
            <p className="text-slate-400 font-medium text-sm">
              Selecciona Categoría y Subcategoría <br /> para ver la vista previa
            </p>
          </div>
        )}
      </div>

      {/* Desglose de Precio */}
      <div className="w-full max-w-[320px] mx-auto mt-8 bg-white border-2 border-[#00aec7]/20 rounded-2xl p-6 text-center shadow-lg relative overflow-hidden group">
        <div className="absolute top-0 left-0 w-full h-1 bg-[#00aec7] transform -translate-x-full group-hover:translate-x-0 transition-transform duration-500"></div>
        
        <div className="space-y-1 mb-4">
          <p className="text-xs text-gray-400 uppercase tracking-widest font-bold">Resumen Económico</p>
          <div className="h-px w-8 bg-gray-200 mx-auto"></div>
        </div>

        <p className="text-sm text-gray-500 mb-2">
          Precio Unitario: <span className="font-bold text-gray-800">{new Intl.NumberFormat('es-ES', { style: 'currency', currency: 'EUR' }).format(precioBase)}</span>
        </p>
        
        <div className="bg-slate-50 rounded-xl py-3 px-4 border border-slate-100">
          <p className="text-xs text-gray-400 mb-1">TOTAL CONFIGURADO</p>
          <p className="text-3xl font-black text-[#00aec7] tracking-tight">
            {new Intl.NumberFormat('es-ES', { style: 'currency', currency: 'EUR' }).format(cantidad * precioBase)}
          </p>
        </div>
      </div>
    </div>
  );
}
