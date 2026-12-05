import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import queueService from "@/shared/api/queueService";
import { queryKeys } from "@/shared/api/queryKeys";

/**
 * Estadísticas de la cola, con filtros.
 *
 * Los filtros siguen en estado local porque son del componente, no del
 * servidor; lo que cambia es que forman parte de la clave de consulta, así
 * que cambiarlos pide los datos nuevos sin ningún efecto de por medio.
 */
export const useQueueStats = (initialFilters = {}, options = {}) => {
  const {
    enabled = true,
    autoRefresh = false,
    refreshInterval = 60_000,
  } = options;
  const [filters, setFilters] = useState(initialFilters);

  const { data, isPending, error, refetch } = useQuery({
    queryKey: queryKeys.cola.stats.concat(JSON.stringify(filters)),
    queryFn: () => queueService.getQueueStats(filters),
    enabled,
    refetchInterval: autoRefresh ? refreshInterval : false,
  });

  return {
    stats: data ?? null,
    loading: isPending,
    error,
    filters,
    updateFilters: (nuevos) => setFilters((prev) => ({ ...prev, ...nuevos })),
    setFilters,
    refetch,
  };
};

/** Estadísticas de almacenamiento de la cola. */
export const useQueueStorage = (options = {}) => {
  const {
    enabled = true,
    autoRefresh = false,
    refreshInterval = 120_000,
  } = options;

  const { data, isPending, error, refetch } = useQuery({
    queryKey: ["cola", "almacenamiento"],
    queryFn: () => queueService.getQueueStorage(),
    enabled,
    refetchInterval: autoRefresh ? refreshInterval : false,
  });

  return { storage: data ?? null, loading: isPending, error, refetch };
};

export default useQueueStats;
