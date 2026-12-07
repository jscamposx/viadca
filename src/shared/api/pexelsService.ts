import axios from "axios";

const PEXELS_SEARCH_URL = "https://api.pexels.com/v1/search";

export interface PexelsPhoto {
  id: number | string;
  width?: number;
  height?: number;
  url?: string;
  photographer?: string;
  alt?: string;
  src: {
    original?: string;
    large2x?: string;
    large?: string;
    medium?: string;
    small?: string;
    landscape?: string;
    tiny?: string;
  };
}

export const searchPexelsPhotos = async (
  queries: string[],
  apiKey?: string,
): Promise<PexelsPhoto[]> => {
  const respuestas = await Promise.allSettled(
    queries.map((query) =>
      axios.get(PEXELS_SEARCH_URL, {
        headers: { Authorization: apiKey ?? "" },
        params: {
          query,
          per_page: 15,
          orientation: "landscape",
          locale: "es-ES",
        },
      }),
    ),
  );

  const fotos: PexelsPhoto[] = [];
  respuestas.forEach((res) => {
    if (res.status === "fulfilled" && Array.isArray(res.value?.data?.photos)) {
      fotos.push(...res.value.data.photos);
    }
  });
  return fotos;
};
