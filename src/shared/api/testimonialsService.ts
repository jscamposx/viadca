export interface RawTestimonial {
  name?: string;
  location?: string;
  quote?: string;
  avatar?: string;
}

export const getTestimonials = async ({
  signal,
}: { signal?: AbortSignal } = {}): Promise<RawTestimonial[]> => {
  const res = await fetch("/data/testimonials.json", { signal });
  if (!res.ok) {
    throw new Error("No se pudieron cargar testimonios");
  }
  const data: unknown = await res.json();
  return Array.isArray(data) ? (data as RawTestimonial[]) : [];
};
