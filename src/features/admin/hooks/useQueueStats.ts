import { useCallback, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import queueService from "@/shared/api/queueService";
import { mensajeDeError, parseResponse } from "@/shared/api/parseResponse";
import { ColaStatsSchema, ColaStorageSchema } from "@/shared/api/schemas/cola";
import { queryKeys } from "@/shared/api/queryKeys";

/** Los filtros de la cola, tal como viajan por la query. */
export type FiltrosDeCola = Record<
  string,
  string | number | boolean | undefined
>;

/** Cada cuánto se repregunta, y si se pregunta siquiera. */
export type OpcionesDeSondeo = {
  enabled?: boolean;
  autoRefresh?: boolean;
  refreshInterval?: number;
};

/**
 * Estadísticas de la cola, con filtros.
 *
 * Los filtros siguen en estado local porque son del componente, no del
 * servidor; lo que cambia es que forman parte de la clave de consulta, así
 * que cambiarlos pide los datos nuevos sin ningún efecto de por medio.
 */
export const useQueueStats = (
  initialFilters: FiltrosDeCola = {},
  options: OpcionesDeSondeo = {},
) => {
  const {
    enabled = true,
    autoRefresh = false,
    refreshInterval = 60_000,
  } = options;
  const [filters, setFilters] = useState(initialFilters);

  const {
    data,
    isPending,
    error,
    refetch: refetchQuery,
  } = useQuery({
    queryKey: queryKeys.cola.stats(filters),
    queryFn: async () =>
      parseResponse(
        "cola.stats",
        ColaStatsSchema,
        await queueService.getQueueStats(filters),
      ),
    enabled,
    refetchInterval: enabled && autoRefresh ? refreshInterval : false,
  });

  const updateFilters = useCallback(
    (nuevos: FiltrosDeCola) => setFilters((prev) => ({ ...prev, ...nuevos })),
    [],
  );
  const refetch = useCallback(() => refetchQuery(), [refetchQuery]);

  return {
    stats: data ?? null,
    loading: enabled ? isPending : false,
    error: mensajeDeError(error, "Error al obtener estadísticas"),
    filters,
    updateFilters,
    setFilters,
    refetch,
  };
};

/** Estadísticas de almacenamiento de la cola. */
export const useQueueStorage = (options: OpcionesDeSondeo = {}) => {
  const {
    enabled = true,
    autoRefresh = false,
    refreshInterval = 120_000,
  } = options;

  const {
    data,
    isPending,
    error,
    refetch: refetchQuery,
  } = useQuery({
    queryKey: queryKeys.cola.almacenamiento,
    queryFn: async () =>
      parseResponse(
        "cola.almacenamiento",
        ColaStorageSchema,
        await queueService.getQueueStorage(),
      ),
    enabled,
    refetchInterval: enabled && autoRefresh ? refreshInterval : false,
  });

  const refetch = useCallback(() => refetchQuery(), [refetchQuery]);

  return {
    storage: data ?? null,
    loading: enabled ? isPending : false,
    error: mensajeDeError(error, "Error al obtener almacenamiento"),
    refetch,
  };
};

export default useQueueStats;
