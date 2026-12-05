import { useQuery, useQueryClient } from "@tanstack/react-query";
import api from "@/shared/api";
import { desempaquetarLista } from "@/shared/api/parseResponse";
import { queryKeys } from "@/shared/api/queryKeys";

/**
 * Todos los paquetes, sin paginar.
 *
 * Antes llevaba su propia caché a nivel de módulo con TTL de un minuto y su
 * promesa en vuelo compartida. Eso es exactamente `staleTime` más el dedupe
 * que Query hace de serie, solo que sin invalidación: la caché vieja no
 * tenía forma de enterarse de que alguien había creado un paquete.
 */
export const useAllPackages = () => {
  const queryClient = useQueryClient();
  const { data, isPending, error } = useQuery({
    queryKey: queryKeys.paquetes.all,
    queryFn: async () =>
      desempaquetarLista(await api.packages.getAllPaquetes()),
    staleTime: 60_000,
  });

  return {
    paquetes: data ?? [],
    loading: isPending,
    error,
    refetchAllPaquetes: () =>
      queryClient.invalidateQueries({ queryKey: queryKeys.paquetes.all }),
  };
};
