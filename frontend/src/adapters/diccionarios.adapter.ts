import type { Modulo, ModeloMaterial, ArticuloCategorizacion } from '../features/configurador/hooks/useDiccionarios';
import type { CostadoOpcion } from '../features/configurador/types/configuradorProductos';

/**
 * Función de utilidad temporal para sanear las URLs de las imágenes.
 * Convierte rutas locales 'file://' en rutas de nuestro servidor local de desarrollo.
 * Cuando las imágenes se suban a un servidor real, esta lógica se puede simplificar o eliminar.
 */
const sanitizeImageUrl = (url: string): string => {
  if (!url) return '';
  
  // La base de datos devuelve rutas de Windows como: 
  // C:\Users\Oficina\Desktop\IMAGENES MODELOS\Elementos BAJOS\1 Puerta\1.1.png
  const localPrefix = 'C:\\Users\\Oficina\\Desktop\\IMAGENES MODELOS\\';
  const devServerUrl = 'http://localhost:8000/imagenes/';
  
  // Soporte tanto para rutas nativas de Windows como para versiones con file:///
  if (url.startsWith(localPrefix)) {
    // Reemplazamos el prefijo y cambiamos las barras invertidas por barras normales
    const relativePath = url.replace(localPrefix, '').replace(/\\/g, '/');
    // Codificamos la URL para manejar espacios (ej: "Elementos BAJOS" -> "Elementos%20BAJOS")
    return devServerUrl + encodeURI(relativePath);
  }
  
  // Fallback si por alguna razón viniera como file:/// (lo que reportó originalmente el navegador)
  const filePrefix = 'file:///C:/Users/Oficina/Desktop/IMAGENES%20MODELOS/';
  if (url.startsWith(filePrefix)) {
    return url.replace(filePrefix, devServerUrl);
  }
  
  return url;
};

/**
 * Adaptador para la tabla de Módulos.
 * Transforma los datos del backend a un formato más semántico y seguro.
 */
export const moduloAdapter = (data: any): Modulo[] => {
  if (!Array.isArray(data)) return [];
  
  return data.map((item) => ({
    id: Number(item.id) || 0,
    codigo_modulo: String(item.codigo_modulo || ''),
    descripcion: String(item.descripcion || 'Sin descripción'),
  }));
};

/**
 * Adaptador para Modelos de Puerta.
 */
export const modeloMaterialAdapter = (data: any): ModeloMaterial[] => {
  if (!Array.isArray(data)) return [];

  return data.map((item) => ({
    id: String(item.id || ''),
    grupo_modelo: String(item.grupo_modelo || ''),
    modelo: String(item.modelo || 'Modelo Desconocido'),
  }));
};

export const articulosCategorizacionAdapter = (data: any): ArticuloCategorizacion[] => {
  if (!Array.isArray(data)) return [];

  return data.map((item) => ({
    id: Number(item.id) || 0,
    nombre_categoria: String(item.nombre_categoria || 'General'),
    cod_categoria: String(item.cod_categoria || ''),
    nombre_subcategoria: String(item.nombre_subcategoria || 'Varios'),
    cod_subcategoria: String(item.cod_subcategoria || ''),
    url: sanitizeImageUrl(String(item.url || '')),
    altura: Number(item.altura) || 0,
  }));
};

/**
 * Adaptador para Medidas.
 * Convierte el array postgresql y el texto en arrays reales para javascript.
 */
export const medidasAdapter = (data: any) => {
  if (!Array.isArray(data)) return [];

  return data.map((item) => {
    // Parser robusto: si ya es un array (Postgres nativo) se usa, si es string (formato viejo) se sanea.
    let medidasArray = [];
    if (Array.isArray(item.medidas_disponibles)) {
      medidasArray = item.medidas_disponibles;
    } else if (typeof item.medidas_disponibles === 'string') {
      let cleaned = item.medidas_disponibles.replace(/[{}]/g, '');
      medidasArray = cleaned.split(',').map((m: string) => m.replace(/"/g, '').trim()).filter(Boolean);
    }

    return {
      id: Number(item.id) || 0,
      codigos_categoria: Array.isArray(item.codigos_categoria) ? item.codigos_categoria : [],
      cod_subcategoria: String(item.cod_subcategoria || ''),
      medidas_disponibles: medidasArray,
    };
  });
};

/**
 * Opciones por defecto para Costados de Remate (Fallback seguro)
 */
export const COSTADOS_DEFAULT: CostadoOpcion[] = [
  { codigo: 'ESTANDAR', nombre: 'Costado Estándar', precioExtra: 45.00 },
  { codigo: 'PREMIUM', nombre: 'Costado Premium (Grosor Especial)', precioExtra: 75.00 },
];

/**
 * Adaptador para Costados de Remate.
 * Si los datos vienen vacíos o inválidos, retorna las opciones por defecto.
 */
export const costadosAdapter = (data: any): CostadoOpcion[] => {
  if (!Array.isArray(data) || data.length === 0) {
    return COSTADOS_DEFAULT;
  }

  return data.map((item) => ({
    codigo: String(item.codigo || ''),
    nombre: String(item.nombre || 'Opción sin nombre'),
    precioExtra: Number(item.precioExtra) || 0,
  }));
};
