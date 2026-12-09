import { useSEO } from "@/shared/hooks/useSEO";
import type { ConfigSEO } from "@/shared/hooks/useSEO";
import { PAGE_SEO, SITE_URL } from "./seo";

/**
 * SEO de una página a partir de su ruta.
 *
 * Importa que lo llame TODA página, no solo las que quieren un título
 * bonito: `useSEO` escribe en el <head> y no limpia al desmontar, así que
 * una página que no lo llama se queda con el título, la canónica y los Open
 * Graph de la última que sí lo hizo.
 *
 * La canónica se deriva de la propia ruta, así que no puede desincronizarse.
 */
export function usePageSeo(route: string, overrides: ConfigSEO = {}) {
  const meta = PAGE_SEO[route] ?? {};
  useSEO({
    canonical: `${SITE_URL}${route}`,
    ...meta,
    ...overrides,
  });
}
