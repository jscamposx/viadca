import { useQuery } from "@tanstack/react-query";
import api from "@/shared/api";
import {
  errorVisible,
  estadoDeError,
  mensajeDeError,
  parseResponse,
} from "@/shared/api/parseResponse";
import { PaqueteSchema } from "@/shared/api/schemas/paquete";
import { queryKeys } from "@/shared/api/queryKeys";
import type { PaqueteDetallado } from "@/features/package/packageTypes";

/**
 * Detalle de un paquete, por URL amigable o por id.
 *
 * Sustituye al genérico `useFetch`, que era la única abstracción compartida
 * de datos y acabó con un solo consumidor —este— mientras los otros trece
 * hooks reimplementaban lo mismo por su cuenta.
 */
export const usePackage = (
  identifier?: string | number | null,
  isId = false,
) => {
  const {
    data: paquete,
    isPending,
    error,
    refetch,
  } = useQuery({
    queryKey: queryKeys.paquetes.detalle(
      isId ? `id:${identifier}` : identifier,
    ),
    queryFn: async () => {
      // `enabled` ya garantiza que hay identificador cuando esto corre.
      const id = identifier as string | number;
      const resultado = isId
        ? await api.packages.getPaqueteById(id)
        : await api.packages.getPaqueteByUrl(String(id));
      if (!resultado) return null;
      return parseResponse("paquete.detalle", PaqueteSchema, resultado);
    },
    enabled: Boolean(identifier),
  });

  return {
    // El endpoint de detalle trae el hotel, el itinerario, la galeria y los
    // mayoristas anidados; `PaqueteSchema` solo declara lo que comparte con
    // el listado, asi que la forma completa la dice `PaqueteDetallado`.
    // oxlint-disable-next-line @typescript-eslint/no-unnecessary-type-assertion -- la firma de indice de `z.looseObject` hace que la regla no vea el ensanchamiento; sin ella son 12 errores de tipo en `PackageViewPage`
    paquete: (paquete ?? null) as PaqueteDetallado | null,
    loading: Boolean(identifier) && isPending,
    error: mensajeDeError(
      errorVisible(error, Boolean(paquete)),
      "Error al cargar el paquete",
    ),
    // Antes esto olfateaba el 403 de tres formas distintas porque nadie
    // confiaba en la forma del error. Query siempre entrega el error de
    // axios tal cual, así que basta con mirar la respuesta antes de formatear.
    accessDenied: estadoDeError(error) === 403,
    /**
     * Para el boton de reintentar de la ficha, que recargaba la app
     * entera con `window.location.reload()`. Es aditivo: ningun consumidor
     * cambia.
     */
    refetch,
  };
};
