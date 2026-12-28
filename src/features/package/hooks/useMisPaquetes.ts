import { useCallback } from "react";
import { useQuery } from "@tanstack/react-query";
import api from "@/shared/api";
import {
  desempaquetarLista,
  errorVisible,
  mensajeDeError,
  parseResponse,
} from "@/shared/api/parseResponse";
import { ListaPaquetesSchema } from "@/shared/api/schemas/paquete";
import { queryKeys } from "@/shared/api/queryKeys";

/** Paquetes exclusivos asignados al usuario autenticado. */
export const useMisPaquetes = ({ enabled = true } = {}) => {
  const {
    data,
    isPending,
    error,
    refetch: refetchQuery,
  } = useQuery({
    queryKey: queryKeys.paquetes.misPaquetes,
    queryFn: async () =>
      parseResponse(
        "paquetes.misPaquetes",
        ListaPaquetesSchema,
        desempaquetarLista(await api.packages.getMisPaquetes()),
      ),
    enabled: Boolean(enabled),
  });

  const refetch = useCallback(() => refetchQuery(), [refetchQuery]);

  return {
    paquetes: data ?? [],
    loading: Boolean(enabled) && isPending,
    error: mensajeDeError(
      errorVisible(error, Boolean(data)),
      "No se pudieron cargar los paquetes. Por favor, intenta de nuevo.",
    ),
    refetch,
  };
};
