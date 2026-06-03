import type { Modulo, ModeloMaterial, ArticuloCategorizacion } from '../features/configurador/hooks/useDiccionarios';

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
    nombre_categoria: String(item.nombre_categoria || 'General'),
    cod_categoria: String(item.cod_categoria || ''),
    nombre_subcategoria: String(item.nombre_subcategoria || 'Varios'),
    cod_subcategoria: String(item.cod_subcategoria || ''),
    url_imagen: sanitizeImageUrl(String(item.url_imagen || '')),
    altura: Number(item.altura) || 0,
  }));
};

/**
 * Adaptador para Medidas.
 */
export const medidasAdapter = (data: any) => {
  if (!Array.isArray(data)) return [];

  return data.map((item) => ({
    cod_categoria: String(item.cod_categoria || ''),
    cod_subcategoria: String(item.cod_subcategoria || ''),
    codigo_medida: String(item.codigo_medida || ''),
    valor_medida: String(item.valor_medida || ''),
  }));
};
