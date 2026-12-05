import { useQuery } from "@tanstack/react-query";
import queueService from "@/shared/api/queueService";
import { queryKeys } from "@/shared/api/queryKeys";

const INTERVALO_POR_DEFECTO = 10_000;

/**
 * Estado de la cola, con sondeo periódico.
 *
 * Antes eran 122 líneas: un setTimeout encadenado, un AbortController para
 * cancelar la petición anterior, una ref de montaje para no escribir estado
 * tras desmontar y un cálculo propio de antigüedad. Todo eso es
 * `refetchInterval` más lo que Query trae de serie.
 */
export const useQueueStatus = ({
  pollInterval = INTERVALO_POR_DEFECTO,
  enabled = true,
} = {}) => {
  const { data, isPending, error, refetch, dataUpdatedAt, isStale } = useQuery({
    queryKey: queryKeys.cola.estado,
    // La `signal` de Query cancela la peticion anterior y la del desmontaje.
    queryFn: ({ signal }) => queueService.getQueueStatus({ signal }),
    enabled,
    refetchInterval: enabled ? pollInterval : false,
    // Un dato que se sondea cada 10s no tiene sentido considerarlo fresco.
    staleTime: 0,
  });

  return {
    status: data ?? null,
    loading: isPending,
    error,
    refresh: refetch,
    lastUpdatedAt: dataUpdatedAt ? new Date(dataUpdatedAt) : null,
    isStale,
    pollInterval,
    isPolling: enabled,
  };
};

export default useQueueStatus;
