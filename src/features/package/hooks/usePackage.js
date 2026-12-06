import { useQuery } from "@tanstack/react-query";
import api from "@/shared/api";
import { mensajeDeError, parseResponse } from "@/shared/api/parseResponse";
import { PaqueteSchema } from "@/shared/api/schemas/paquete";
import { queryKeys } from "@/shared/api/queryKeys";

/**
 * Detalle de un paquete, por URL amigable o por id.
 *
 * Sustituye al genérico `useFetch`, que era la única abstracción compartida
 * de datos y acabó con un solo consumidor —este— mientras los otros trece
 * hooks reimplementaban lo mismo por su cuenta.
 */
export const usePackage = (identifier, isId = false) => {
  const {
    data: paquete,
    isPending,
    error,
  } = useQuery({
    queryKey: queryKeys.paquetes.detalle(
      isId ? `id:${identifier}` : identifier,
    ),
    queryFn: async () => {
      const resultado = isId
        ? await api.packages.getPaqueteById(identifier)
        : await api.packages.getPaqueteByUrl(identifier);
      if (!resultado) return null;
      return parseResponse("paquete.detalle", PaqueteSchema, resultado);
    },
    enabled: Boolean(identifier),
  });

  return {
    paquete: paquete ?? null,
    loading: Boolean(identifier) && isPending,
    error: mensajeDeError(error, "Error al cargar el paquete"),
    // Antes esto olfateaba el 403 de tres formas distintas porque nadie
    // confiaba en la forma del error. Query siempre entrega el error de
    // axios tal cual, así que basta con mirar la respuesta antes de formatear.
    accessDenied: error?.response?.status === 403,
  };
};
