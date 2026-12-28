import { useCallback, useState } from "react";
import {
  keepPreviousData,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import api from "@/shared/api";
import {
  desempaquetarPaginado,
  mensajeDeError,
  parseResponse,
} from "@/shared/api/parseResponse";
import { ListaPaquetesSchema } from "@/shared/api/schemas/paquete";
import { queryKeys } from "@/shared/api/queryKeys";
import type { Paquete } from "@/shared/api/schemas/paquete";
import { usePaginaQueExiste } from "@/shared/hooks/usePaginaQueExiste";
import type { PaginaControlada } from "@/shared/hooks/useUrlState";

/** Los filtros que el panel manda al backend, tal como viajan por la query. */
export type FiltrosDePaquete = Record<string, string | number | boolean>;

/**
 * Paquetes paginados, con búsqueda y filtros.
 *
 * Antes eran 197 líneas con un Map de caché a nivel de módulo, otro Map de
 * peticiones en vuelo, una ref con la clave actual para descartar
 * respuestas de una petición vieja, y diez `useState`. La carrera que esa
 * ref resolvía a mano es justo lo que Query evita por diseño: la respuesta
 * se guarda bajo su propia clave, así que una petición vieja no puede
 * pisar a la nueva.
 */
export type OpcionesControladasPaquetes = Partial<PaginaControlada> & {
  search?: string;
  filters?: FiltrosDePaquete;
};

export const usePaginatedPackages = (
  initialPage = 1,
  initialLimit = 6,
  controlled?: OpcionesControladasPaquetes,
) => {
  const queryClient = useQueryClient();
  const [internalPage, setPage] = useState(initialPage);
  const [limit, setLimit] = useState(initialLimit);
  const [internalSearch, setSearchState] = useState("");
  const [internalFilters, setFiltersState] = useState<FiltrosDePaquete>({});

  const page = controlled?.page ?? internalPage;
  const irA = controlled?.onPageChange ?? setPage;

  const search =
    controlled?.search !== undefined ? controlled.search : internalSearch;
  const filters =
    controlled?.filters !== undefined ? controlled.filters : internalFilters;

  const filtersKey = JSON.stringify(filters);
  const [prevSearch, setPrevSearch] = useState(search);
  const [prevFiltersKey, setPrevFiltersKey] = useState(filtersKey);
  if (search !== prevSearch || filtersKey !== prevFiltersKey) {
    setPrevSearch(search);
    setPrevFiltersKey(filtersKey);
    setPage(1);
  }

  const queryKey = queryKeys.paquetes.paginados({
    page,
    limit,
    search,
    filters,
  });

  const lista = useQuery({
    queryKey,
    queryFn: async () => {
      const paginado = desempaquetarPaginado(
        await api.packages.getPaquetes(page, limit, search, filters),
        limit,
      );
      return {
        ...paginado,
        data: parseResponse(
          "paquetes.paginados",
          ListaPaquetesSchema,
          paginado.data,
        ),
      };
    },
    // Al cambiar de página se mantiene la anterior mientras llega la nueva,
    // en vez de vaciar la tabla y volver al esqueleto.
    placeholderData: keepPreviousData,
  });
  usePaginaQueExiste(page, irA, lista);
  const { data, isPending, error, refetch: refetchQuery } = lista;

  /**
   * Actualización optimista: la página de admin marca favoritos y borra
   * filas sin esperar al servidor. Antes era un setState; ahora se escribe
   * en la caché de Query, que es donde vive el dato.
   */
  const setPaquetes = useCallback(
    (actualizar: Paquete[] | ((previos: Paquete[]) => Paquete[])) => {
      queryClient.setQueryData(
        queryKey,
        (prev: { data: Paquete[] } | undefined) => {
          if (!prev) return prev;
          const siguiente =
            typeof actualizar === "function"
              ? actualizar(prev.data)
              : actualizar;
          return { ...prev, data: siguiente };
        },
      );
    },
    [queryClient, queryKey],
  );

  const setSearch = useCallback((q?: string | null) => {
    const siguiente = q || "";
    setSearchState((prev) => {
      if (prev === siguiente) return prev;
      setPage(1);
      return siguiente;
    });
  }, []);

  const setFilters = useCallback((nuevosFiltros?: FiltrosDePaquete | null) => {
    const siguientes = nuevosFiltros || {};
    setFiltersState((prev) => {
      if (JSON.stringify(prev) === JSON.stringify(siguientes)) return prev;
      setPage(1);
      return siguientes;
    });
  }, []);

  const goToPage = useCallback((n: number) => irA(Math.max(1, n)), [irA]);
  const setItemsPerPage = useCallback(
    (n: number) => {
      setLimit(n);
      irA(1);
    },
    [irA],
  );

  // Ignora cualquier `true` posicional de consumidores heredados (`refetch(true)`).
  const refetch = useCallback(() => refetchQuery(), [refetchQuery]);

  return {
    paquetes: data?.data ?? [],
    setPaquetes,
    loading: isPending,
    error: mensajeDeError(error, "Error al cargar paquetes"),
    page,
    limit,
    totalPages: data?.totalPages ?? 0,
    totalItems: data?.totalItems ?? 0,
    goToPage,
    nextPage: () => goToPage(page + 1),
    prevPage: () => goToPage(page - 1),
    setItemsPerPage,
    refetch,
    search,
    setSearch,
    filters,
    setFilters,
  };
};
