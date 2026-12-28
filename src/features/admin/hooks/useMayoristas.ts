import { useCallback, useState } from "react";
import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import api from "@/shared/api";
import {
  desempaquetarPaginado,
  mensajeDeError,
  parseResponse,
} from "@/shared/api/parseResponse";
import {
  ListaMayoristasSchema,
  MayoristaSchema,
} from "@/shared/api/schemas/mayorista";
import { queryKeys } from "@/shared/api/queryKeys";
import type { IdEntidad } from "@/shared/api/queryKeys";
import { usePaginaQueExiste } from "@/shared/hooks/usePaginaQueExiste";
import type { PaginaControlada } from "@/shared/hooks/useUrlState";

/** Detalle de un mayorista individual (para edición). */
export const useMayorista = (id?: IdEntidad) => {
  const { data, isPending, error } = useQuery({
    queryKey: queryKeys.mayoristas.detalle(id),
    queryFn: async () => {
      const res = await api.mayoristas.getMayoristaById(id as IdEntidad);
      return parseResponse(
        "mayorista.detalle",
        MayoristaSchema,
        res?.data ?? res,
      );
    },
    enabled: Boolean(id),
  });

  return {
    mayorista: data ?? null,
    loading: Boolean(id) && isPending,
    error: mensajeDeError(error, "Error al cargar mayorista"),
  };
};

/**
 * Mayoristas: listado paginado y sus mutaciones.
 *
 * Las mutaciones invalidan el listado y la papelera, que es lo que antes no
 * pasaba: tras crear o borrar había que acordarse de llamar a refetch a mano.
 */
export const useMayoristas = (
  initialPage = 1,
  initialLimit = 6,
  controlledSearch?: string,
  paginacion?: PaginaControlada,
) => {
  const queryClient = useQueryClient();
  const [internalPage, setPage] = useState(initialPage);
  const page = paginacion?.page ?? internalPage;
  const irA = paginacion?.onPageChange ?? setPage;
  const [limit, setLimit] = useState(initialLimit);
  const [internalSearch, setSearchState] = useState("");
  const search =
    controlledSearch !== undefined ? controlledSearch : internalSearch;
  const [prevControlledSearch, setPrevControlledSearch] =
    useState(controlledSearch);
  if (controlledSearch !== prevControlledSearch) {
    setPrevControlledSearch(controlledSearch);
    if (controlledSearch !== undefined) {
      setPage(1);
    }
  }

  const lista = useQuery({
    queryKey: queryKeys.mayoristas.lista({ page, limit, search }),
    queryFn: async () => {
      const paginado = desempaquetarPaginado(
        await api.mayoristas.getMayoristas(page, limit, search),
        limit,
      );
      return {
        ...paginado,
        data: parseResponse(
          "mayoristas.lista",
          ListaMayoristasSchema,
          paginado.data,
        ),
      };
    },
    placeholderData: keepPreviousData,
  });
  usePaginaQueExiste(page, irA, lista);
  const { data, isPending, error, refetch: refetchQuery } = lista;

  const invalidar = useCallback(() => {
    void queryClient.invalidateQueries({ queryKey: queryKeys.mayoristas.all });
    void queryClient.invalidateQueries({ queryKey: queryKeys.papelera.all });
  }, [queryClient]);

  const crear = useMutation({
    mutationFn: async (datos: Record<string, unknown>) => {
      const res = await api.mayoristas.createMayorista(datos);
      return res?.data ?? res;
    },
    onSuccess: invalidar,
  });

  const actualizar = useMutation({
    mutationFn: async ({
      id,
      datos,
    }: {
      id: IdEntidad;
      datos: Record<string, unknown>;
    }) => {
      const res = await api.mayoristas.updateMayorista(id, datos);
      return res?.data ?? res;
    },
    onSuccess: invalidar,
  });

  const borrar = useMutation({
    mutationFn: async (id: IdEntidad) => {
      const res = await api.mayoristas.deleteMayorista(id);
      return res?.data ?? res;
    },
    onSuccess: invalidar,
  });

  const getMayoristaById = useCallback(
    async (id: IdEntidad) => {
      const enLista = (data?.data ?? []).find(
        (m) => String(m.id) === String(id),
      );
      if (enLista) return enLista;

      return queryClient.fetchQuery({
        queryKey: queryKeys.mayoristas.detalle(id),
        queryFn: async () => {
          const res = await api.mayoristas.getMayoristaById(id);
          return parseResponse(
            "mayorista.detalle",
            MayoristaSchema,
            res?.data ?? res,
          );
        },
      });
    },
    [data?.data, queryClient],
  );

  const setSearch = useCallback((q?: string | null) => {
    const siguiente = q || "";
    setSearchState((prev) => {
      if (prev === siguiente) return prev;
      setPage(1);
      return siguiente;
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

  // Los consumidores heredados llaman `refetch(true)`; ignoramos el booleano
  // para no pasárselo como `RefetchOptions` a TanStack Query.
  const refetch = useCallback(() => refetchQuery(), [refetchQuery]);

  return {
    mayoristas: data?.data ?? [],
    loading: isPending,
    error: mensajeDeError(error, "Error al cargar mayoristas"),
    deleteMayorista: (id: IdEntidad) => borrar.mutateAsync(id),
    createMayorista: (datos: Record<string, unknown>) =>
      crear.mutateAsync(datos),
    updateMayorista: (id: IdEntidad, datos: Record<string, unknown>) =>
      actualizar.mutateAsync({ id, datos }),
    getMayoristaById,
    refetch,
    page,
    limit,
    totalPages: data?.totalPages ?? 0,
    totalItems: data?.totalItems ?? 0,
    goToPage,
    setItemsPerPage,
    search,
    setSearch,
  };
};

export default useMayoristas;
