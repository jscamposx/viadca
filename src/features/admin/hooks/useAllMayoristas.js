import { useQuery } from "@tanstack/react-query";
import api from "@/shared/api";
import {
  desempaquetarLista,
  mensajeDeError,
  parseResponse,
} from "@/shared/api/parseResponse";
import { ListaMayoristasSchema } from "@/shared/api/schemas/mayorista";
import { queryKeys } from "@/shared/api/queryKeys";

/** Todos los mayoristas, sin paginar, para poblar filtros. */
export const useAllMayoristas = () => {
  const { data, isPending, error } = useQuery({
    queryKey: queryKeys.mayoristas.lista({ todos: true }),
    queryFn: async () =>
      parseResponse(
        "mayoristas.todos",
        ListaMayoristasSchema,
        desempaquetarLista(await api.mayoristas.getAllMayoristas()),
      ),
    staleTime: 5 * 60_000,
  });

  return {
    mayoristas: data ?? [],
    loading: isPending,
    error: mensajeDeError(error, "Error al cargar mayoristas"),
  };
};
