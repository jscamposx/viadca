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

/** Detalle de un mayorista individual (para edición). */
export const useMayorista = (id) => {
  const { data, isPending, error } = useQuery({
    queryKey: queryKeys.mayoristas.detalle(id),
    queryFn: async () => {
      const res = await api.mayoristas.getMayoristaById(id);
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
export const useMayoristas = (initialPage = 1, initialLimit = 6) => {
  const queryClient = useQueryClient();
  const [page, setPage] = useState(initialPage);
  const [limit, setLimit] = useState(initialLimit);
  const [search, setSearchState] = useState("");

  const params = { page, limit, search };
  const {
    data,
    isPending,
    error,
    refetch: refetchQuery,
  } = useQuery({
    queryKey: queryKeys.mayoristas.lista(params),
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

  const invalidar = useCallback(() => {
    queryClient.invalidateQueries({ queryKey: queryKeys.mayoristas.all });
    queryClient.invalidateQueries({ queryKey: queryKeys.papelera.all });
  }, [queryClient]);

  const crear = useMutation({
    mutationFn: async (datos) => {
      const res = await api.mayoristas.createMayorista(datos);
      return res?.data ?? res;
    },
    onSuccess: invalidar,
  });

  const actualizar = useMutation({
    mutationFn: async ({ id, datos }) => {
      const res = await api.mayoristas.updateMayorista(id, datos);
      return res?.data ?? res;
    },
    onSuccess: invalidar,
  });

  const borrar = useMutation({
    mutationFn: async (id) => {
      const res = await api.mayoristas.deleteMayorista(id);
      return res?.data ?? res;
    },
    onSuccess: invalidar,
  });

  const getMayoristaById = useCallback(
    async (id) => {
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

  // `useCallback` obligatorio: `AdminMayoristasPage` y `MayoristasForm` ponen
  // `setSearch` en las dependencias de un `useEffect`. Si cambiara de
  // identidad en cada render, cada cambio de página volvería a disparar el
  // efecto y reseteaba `page` a 1.
  const setSearch = useCallback((q) => {
    const siguiente = q || "";
    setSearchState((prev) => {
      if (prev === siguiente) return prev;
      setPage(1);
      return siguiente;
    });
  }, []);

  const goToPage = useCallback((n) => setPage(Math.max(1, n)), []);
  const setItemsPerPage = useCallback((n) => {
    setLimit(n);
    setPage(1);
  }, []);

  // Los consumidores heredados llaman `refetch(true)`; ignoramos el booleano
  // para no pasárselo como `RefetchOptions` a TanStack Query.
  const refetch = useCallback(() => refetchQuery(), [refetchQuery]);

  return {
    mayoristas: data?.data ?? [],
    loading: isPending,
    error: mensajeDeError(error, "Error al cargar mayoristas"),
    deleteMayorista: (id) => borrar.mutateAsync(id),
    createMayorista: (datos) => crear.mutateAsync(datos),
    updateMayorista: (id, datos) => actualizar.mutateAsync({ id, datos }),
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
