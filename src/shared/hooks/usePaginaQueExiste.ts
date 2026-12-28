import { useEffect } from "react";

type Respuesta = {
  data?: { totalPages: number };
  isFetching: boolean;
  isPlaceholderData: boolean;
};

/**
 * Lleva a la última página de una lista cuando la pedida ya no existe: al borrar
 * lo único que quedaba en ella, o con un enlace guardado. Con la página en la
 * dirección, recargar no saca de ahí.
 *
 * Solo hace caso a una respuesta recién llegada: en la caché puede seguir la de
 * cuando esa página estaba vacía.
 */
export function usePaginaQueExiste(
  page: number,
  irA: (pagina: number) => void,
  { data, isFetching, isPlaceholderData }: Respuesta,
) {
  const ultima =
    data && !isFetching && !isPlaceholderData
      ? Math.max(1, data.totalPages)
      : Infinity;

  useEffect(() => {
    if (page > ultima) irA(ultima);
  }, [page, ultima, irA]);
}
