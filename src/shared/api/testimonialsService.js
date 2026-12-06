/**
 * Obtiene los testimonios estáticos servidos desde `/public/data`.
 */
export const getTestimonials = async ({ signal } = {}) => {
  const res = await fetch("/data/testimonials.json", { signal });
  if (!res.ok) {
    throw new Error("No se pudieron cargar testimonios");
  }
  const data = await res.json();
  return Array.isArray(data) ? data : [];
};
