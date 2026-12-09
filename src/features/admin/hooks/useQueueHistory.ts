import { useCallback, useState } from "react";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import queueService from "@/shared/api/queueService";
import { mensajeDeError, parseResponse } from "@/shared/api/parseResponse";
import { ColaHistorialSchema } from "@/shared/api/schemas/cola";
import { queryKeys } from "@/shared/api/queryKeys";
import type {
  FiltrosDeCola,
  OpcionesDeSondeo,
} from "@/features/admin/hooks/useQueueStats";

/** Historial de tareas de la cola, paginado y filtrable. */
export const useQueueHistory = (
  initialFilters: FiltrosDeCola = {},
  options: OpcionesDeSondeo & { limit?: number } = {},
) => {
  const {
    enabled = true,
    limit = 20,
    autoRefresh = false,
    refreshInterval = 30_000,
  } = options;
  const [filters, setFilters] = useState({
    limit,
    offset: 0,
    ...initialFilters,
  });

  const {
    data,
    isPending,
    error,
    refetch: refetchQuery,
  } = useQuery({
    queryKey: queryKeys.cola.historial(filters),
    queryFn: async () =>
      parseResponse(
        "cola.historial",
        ColaHistorialSchema,
        await queueService.getQueueHistory(filters),
      ),
    enabled,
    placeholderData: keepPreviousData,
    refetchInterval: enabled && autoRefresh ? refreshInterval : false,
  });

  const total = data?.total ?? 0;
  const porPagina = filters.limit || limit;
  const paginaActual = Math.floor((filters.offset || 0) / porPagina) + 1;
  const totalPaginas = Math.max(1, Math.ceil(total / porPagina));

  const irA = useCallback(
    (n: number) =>
      setFilters((prev) => ({
        ...prev,
        offset: Math.max(0, (n - 1) * (Number(prev.limit) || limit)),
      })),
    [limit],
  );

  const updateFilters = useCallback(
    (nuevos: FiltrosDeCola) =>
      setFilters((prev) => ({ ...prev, ...nuevos, offset: 0 })),
    [],
  );

  const refetch = useCallback(() => refetchQuery(), [refetchQuery]);

  return {
    data: data ?? null,
    tasks: data?.tasks ?? [],
    total,
    loading: enabled ? isPending : false,
    error: mensajeDeError(error, "Error al obtener historial"),
    filters,
    updateFilters,
    setFilters,
    refetch,
    currentPage: paginaActual,
    totalPages: totalPaginas,
    hasNextPage: paginaActual < totalPaginas,
    hasPrevPage: paginaActual > 1,
    goToPage: irA,
    nextPage: () => irA(paginaActual + 1),
    prevPage: () => irA(paginaActual - 1),
  };
};

export default useQueueHistory;
