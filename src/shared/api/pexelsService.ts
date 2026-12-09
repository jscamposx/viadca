import axios from "axios";
import { parseResponse } from "./parseResponse";
import { PexelsBusquedaSchema } from "./schemas/terceros";
import type { PexelsPhoto } from "./schemas/terceros";

const PEXELS_SEARCH_URL = "https://api.pexels.com/v1/search";

export type { PexelsPhoto };

export const searchPexelsPhotos = async (
  queries: string[],
  apiKey?: string,
): Promise<PexelsPhoto[]> => {
  const respuestas = await Promise.allSettled(
    queries.map((query) =>
      axios.get<unknown>(PEXELS_SEARCH_URL, {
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
    if (res.status !== "fulfilled") return;
    const cuerpo = parseResponse(
      "pexels/search",
      PexelsBusquedaSchema,
      res.value.data,
    );
    fotos.push(...cuerpo.photos);
  });
  return fotos;
};
