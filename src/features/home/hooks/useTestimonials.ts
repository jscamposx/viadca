import { useQuery } from "@tanstack/react-query";
import api from "@/shared/api";
import { queryKeys } from "@/shared/api/queryKeys";

export const FALLBACK_REVIEWS = [
  {
    id: "fallback-1",
    name: "Viadca",
    role: "Agencia de viajes",
    quote:
      "Planeamos tus viajes con atención personalizada, desde vuelos y hospedaje hasta traslados y seguros.",
    score: 5,
  },
];

/** Un testimonio ya normalizado para la home. */
export type Testimonio = {
  id: string;
  name: string;
  role: string;
  quote: string;
  score: number;
  avatar?: string;
};

const normalizarTestimonios = (data: unknown): Testimonio[] => {
  if (!Array.isArray(data) || data.length === 0) return FALLBACK_REVIEWS;
  return (data as Record<string, unknown>[]).map((item, idx) => {
    const cadena = (clave: string) => {
      const valor = item[clave];
      return typeof valor === "string" && valor ? valor : "";
    };
    return {
      id: cadena("name") || `rev-${idx}`,
      name: cadena("name") || "Cliente",
      role: cadena("location"),
      quote: cadena("quote"),
      score: 5,
      avatar: cadena("avatar") || undefined,
    };
  });
};

/** Testimonios estáticos de clientes. */
export const useTestimonials = () => {
  const { data } = useQuery({
    queryKey: queryKeys.testimonios,
    queryFn: ({ signal }) => api.testimonials.getTestimonials({ signal }),
    staleTime: Infinity,
  });

  return normalizarTestimonios(data);
};
