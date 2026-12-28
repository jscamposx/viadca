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

/**
 * Paquetes públicos de `/paquetes/listado`.
 *
 * Si se pasa `limit`, pide esa tajada paginada (carrusel del inicio); si no,
 * trae el listado público completo para filtrar en cliente (`/paquetes` y
 * recomendados comparten exactamente la misma caché).
 */
export type OpcionesDePaquetesPublicos = {
  page?: number;
  limit?: number;
  search?: string;
};

export const usePublicPackages = ({
  page,
  limit,
  search,
}: OpcionesDePaquetesPublicos = {}) => {
  const {
    data,
    isPending,
    error,
    refetch: refetchQuery,
  } = useQuery({
    queryKey: queryKeys.paquetes.publicos(
      limit !== undefined ? { page: page ?? 1, limit, search } : {},
    ),
    queryFn: async () => {
      const respuesta =
        limit !== undefined
          ? await api.packages.getPaquetesPublic(page ?? 1, limit, search)
          : await api.packages.getListadoPublico();
      return parseResponse(
        "paquetes.publicos",
        ListaPaquetesSchema,
        desempaquetarLista(respuesta),
      );
    },
    staleTime: 2 * 60_000,
  });

  const refetch = useCallback(() => refetchQuery(), [refetchQuery]);

  return {
    paquetes: data ?? [],
    loading: isPending,
    error: mensajeDeError(
      errorVisible(error, Boolean(data)),
      "Error cargando paquetes",
    ),
    refetch,
  };
};
