// Fallback seguro para entornos de test (Jest) donde import.meta.env no está disponible
const getApiUrl = () => {
  try {
    // Usamos dynamic function para ocultar import.meta del compilador TS en tests
    const metaEnv = new Function('return import.meta.env')();
    return metaEnv.VITE_API_URL;
  } catch {
    return 'http://localhost:8000/api/v1/catalogo';
  }
};

export const API_BASE_URL = getApiUrl();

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
