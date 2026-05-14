import type { ItemCarrito } from '../types/carrito.interface';

interface SidebarCarritoProps {
  items: ItemCarrito[];
  totalPedido: number;
  onEliminar: (id: string) => void;
  onActualizarCantidad: (id: string, variacion: number) => void;
}

/**
 * Componente: SidebarCarrito
 * Responsabilidad: Resumen de compra premium con desglose jerárquico y gestión de ítems.
 * Optimizado para pantallas de 13"-15" mediante max-height dinámico y sticky.
 */
export function SidebarCarrito({
  items,
  totalPedido,
  onEliminar,
  onActualizarCantidad,
}: SidebarCarritoProps) {

  // Cálculo de subtotales (ejemplo pedagógico, en prod vendría de un selector)
  const subtotalModulos = items.reduce((acc, item) => acc + (item.precioUnitario * item.cantidad), 0);
  const totalDescuentos = 0; // Placeholder para futura lógica de cupones

  const formatCurrency = (val: number) =>
    new Intl.NumberFormat('es-ES', { style: 'currency', currency: 'EUR' }).format(val);

  return (
    <aside className="col-span-12 lg:col-span-4 xl:col-span-5 h-full">
      <div className="lg:top-24 flex flex-col bg-white rounded-3xl shadow-xl border border-gray-100 p-6 lg:h-[calc(138vh-150px)] transition-all duration-300 overflow-hidden">

        {/* Cabecera del Resumen */}
        <div className="flex items-center justify-between mb-6 pb-4 border-b border-gray-50">
          <h2 className="font-black text-gray-800 text-lg uppercase tracking-tight">
            Tu Pedido
          </h2>
          <span className="bg-slate-100 text-slate-500 text-[10px] font-bold px-2 py-1 rounded-md uppercase">
            {items.length} {items.length === 1 ? 'Artículo' : 'Artículos'}
          </span>
        </div>

        {/* Lista de Artículos con Scroll Interno */}
        <div className="flex-1 overflow-y-auto pr-2 space-y-4 custom-scrollbar min-h-0">
          {items.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center border-2 border-dashed border-gray-100 rounded-2xl bg-slate-50/50">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-10 w-10 text-slate-200 mb-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
              </svg>
              <p className="text-gray-400 text-xs text-center italic font-medium px-8">Tu carrito está esperando <br /> tu primera selección.</p>
            </div>
          ) : (
            items.map((item) => (
              <div
                key={item.id}
                className="group bg-white p-4 rounded-2xl border border-gray-100 shadow-sm hover:shadow-md hover:border-[#00aec7]/20 transition-all duration-300 relative"
              >
                <div className="flex justify-between items-start gap-4">
                  <div className="flex-1">
                    <div className="font-extrabold text-gray-800 text-sm group-hover:text-[#00aec7] transition-colors line-clamp-1">{item.titulo}</div>
                    <div className="text-[10px] leading-relaxed text-gray-400 mt-1 line-clamp-2">{item.detalles}</div>

                    {/* Desglose de Costados (Jerarquía Visual) */}
                    {item.costadoCantidad && item.costadoCantidad > 0 && (
                      <div className="mt-3 ml-1 pl-3 border-l-2 border-[#00aec7] bg-slate-50/70 py-1.5 rounded-r-lg">
                        <div className="text-[10px] font-bold text-[#00aec7] uppercase tracking-wide">Remates Laterales</div>
                        <div className="text-[10px] text-gray-600">
                          {item.costadoCantidad}x Tipo {item.costadoTipo}
                        </div>
                      </div>
                    )}

                    <div className="mt-4 flex items-center gap-3">
                      <div className="flex items-center bg-slate-50 rounded-lg p-1 border border-slate-100">
                        <button
                          type="button"
                          onClick={() => onActualizarCantidad(item.id, -1)}
                          className="w-6 h-6 flex items-center justify-center rounded-md bg-white text-gray-600 hover:text-[#00aec7] hover:shadow-sm active:scale-90 transition-all font-bold text-sm"
                        >
                          −
                        </button>
                        <div className="min-w-[24px] text-center text-xs font-black text-gray-800">
                          {item.cantidad}
                        </div>
                        <button
                          type="button"
                          onClick={() => onActualizarCantidad(item.id, 1)}
                          className="w-6 h-6 flex items-center justify-center rounded-md bg-white text-gray-600 hover:text-[#00aec7] hover:shadow-sm active:scale-90 transition-all font-bold text-sm"
                        >
                          +
                        </button>
                      </div>
                      <div className="text-[11px] font-medium text-gray-500 italic">
                        {formatCurrency(item.precioUnitario)}/ud.
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-col items-end justify-between self-stretch">
                    <button
                      type="button"
                      onClick={() => onEliminar(item.id)}
                      className="text-gray-300 hover:text-red-500 transition-colors p-1"
                      title="Eliminar del carrito"
                    >
                      <svg viewBox="0 0 24 24" fill="currentColor" className="w-4 h-4">
                        <path d="M9 3h6l1 2h4v2h-2l-1 14a2 2 0 0 1-2 2H9a2 2 0 0 1-2-2L6 7H4V5h4l1-2Zm1.2 6.3 1.4 1.4L12 12l1.4-1.3 1.4-1.4 1.4 1.4L13.4 13.4l1.4 1.4-1.4 1.4L12 14.8l-1.4 1.4-1.4-1.4 1.4-1.4-1.4-1.4 1.4-1.4ZM10.2 5l-.5 1h4.6l-.5-1h-3.6Z" />
                      </svg>
                    </button>
                    <div className="font-black text-gray-900 text-sm">
                      {formatCurrency(item.precioTotal)}
                    </div>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Zona de Totales Profesional */}
        <div className="mt-6 pt-6 border-t border-gray-100 bg-slate-50/50 -mx-6 px-6 pb-6">
          <div className="space-y-3 mb-6">
            <div className="flex justify-between text-xs font-medium text-gray-500">
              <span>Subtotal Módulos</span>
              <span className="text-gray-700">{formatCurrency(subtotalModulos)}</span>
            </div>
            <div className="flex justify-between text-xs font-medium text-gray-500">
              <span>Remates y Accesorios</span>
              <span className="text-[#00aec7]">+ Incluidos</span>
            </div>
            <div className="flex justify-between text-xs font-semibold text-emerald-600">
              <span>Descuento Especial</span>
              <span>-{formatCurrency(totalDescuentos)}</span>
            </div>
            <div className="h-px bg-gray-200/50 my-2"></div>
            <div className="flex justify-between items-end">
              <div className="flex flex-col">
                <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest leading-none mb-1">Total Pedido</span>
                <span className="text-xs text-gray-400 font-medium">IVA incluido</span>
              </div>
              <div className="text-2xl font-black text-gray-900 tracking-tighter">
                {formatCurrency(totalPedido)}
              </div>
            </div>
          </div>

          <button className="w-full bg-gradient-to-r from-[#eb5c00] to-[#ff751a] hover:from-[#c94e00] hover:to-[#eb5c00] text-white font-black py-4 rounded-2xl transition-all duration-300 shadow-lg hover:shadow-[#eb5c00]/20 hover:scale-[1.02] active:scale-95 uppercase tracking-widest text-xs">
            Finalizar Pedido
          </button>
        </div>
      </div>
    </aside>
  );
}
