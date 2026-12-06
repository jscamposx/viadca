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

const normalizarTestimonios = (data) => {
  if (!Array.isArray(data) || data.length === 0) return FALLBACK_REVIEWS;
  return data.map((item, idx) => ({
    id: item.name || `rev-${idx}`,
    name: item.name || "Cliente",
    role: item.location || "",
    quote: item.quote || "",
    score: 5,
    avatar: item.avatar,
  }));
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
