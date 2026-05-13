export const API_BASE_URL = import.meta.env.VITE_API_URL;

if (!API_BASE_URL) {
  console.warn("⚠️ VITE_API_URL no está definida en el entorno (.env)");
}

export const fetcher = async (endpoint: string) => {
  // Ahora el fetcher recibe el ENDPOINT (ej: '/modulos') y construye la URL
  const url = endpoint.startsWith('http') ? endpoint : `${API_BASE_URL}${endpoint}`;
  const res = await fetch(url);

  // Si la respuesta no es OK (ej: 404, 500), lanzamos un error que SWR capturará
  if (!res.ok) {
    const errorData = await res.json().catch(() => ({}));
    const error = new Error(errorData.message || 'Error al cargar los datos de la API');
    throw error;
  }

  return res.json();
};
