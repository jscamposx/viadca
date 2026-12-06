import axios from "axios";

const PEXELS_SEARCH_URL = "https://api.pexels.com/v1/search";

/**
 * Busca fotografías horizontales en Pexels para una lista de términos.
 */
export const searchPexelsPhotos = async (queries, apiKey) => {
  const respuestas = await Promise.allSettled(
    queries.map((query) =>
      axios.get(PEXELS_SEARCH_URL, {
        headers: { Authorization: apiKey },
        params: {
          query,
          per_page: 15,
          orientation: "landscape",
          locale: "es-ES",
        },
      }),
    ),
  );

  const fotos = [];
  respuestas.forEach((res) => {
    if (res.status === "fulfilled" && Array.isArray(res.value?.data?.photos)) {
      fotos.push(...res.value.data.photos);
    }
  });
  return fotos;
};
