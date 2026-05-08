export const fetcher = async (url: string) => {
  const res = await fetch(url);

  // Si la respuesta no es OK (ej: 404, 500), lanzamos un error que SWR capturará
  if (!res.ok) {
    const errorData = await res.json().catch(() => ({}));
    const error = new Error(errorData.message || 'Error al cargar los datos de la API');
    throw error;
  }

  return res.json();
};
