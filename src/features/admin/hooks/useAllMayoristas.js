import { useQuery } from "@tanstack/react-query";
import api from "@/shared/api";
import { desempaquetarLista } from "@/shared/api/parseResponse";
import { queryKeys } from "@/shared/api/queryKeys";

/** Todos los mayoristas, sin paginar, para poblar filtros. */
export const useAllMayoristas = () => {
  const { data, isPending, error } = useQuery({
    queryKey: queryKeys.mayoristas.all,
    queryFn: async () =>
      desempaquetarLista(await api.mayoristas.getAllMayoristas()),
    staleTime: 5 * 60_000,
  });

  return { mayoristas: data ?? [], loading: isPending, error };
};
