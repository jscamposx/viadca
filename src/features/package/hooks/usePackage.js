import { useQuery } from "@tanstack/react-query";
import api from "@/shared/api";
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
    queryFn: () =>
      isId
        ? api.packages.getPaqueteById(identifier)
        : api.packages.getPaqueteByUrl(identifier),
    enabled: Boolean(identifier),
  });

  return {
    paquete,
    loading: isPending,
    error,
    // Antes esto olfateaba el 403 de tres formas distintas porque nadie
    // confiaba en la forma del error. Query siempre entrega el error de
    // axios tal cual, asi que basta con mirar la respuesta.
    accessDenied: error?.response?.status === 403,
  };
};
