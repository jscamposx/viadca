import { QueryClient } from "@tanstack/react-query";

/**
 * Cliente de TanStack Query.
 *
 * Los defaults son conservadores a propósito: sustituyen a catorce cachés
 * hechas a mano que NO refrescaban al volver a la pestaña, así que
 * activarlo cambiaría el comportamiento percibido y la carga que recibe la
 * API sin que nadie lo haya pedido.
 *
 * El `retry` excluye el 401: el interceptor de axios no hace refresh de
 * token, así que reintentar una petición no autenticada solo la duplica.
 */
/** El 401 de axios: `error.response.status`, sin arrastrar el tipo de axios. */
const estadoHttp = (error: unknown): number | undefined =>
  (error as { response?: { status?: number } } | null)?.response?.status;

export const crearQueryClient = () =>
  new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: 60_000,
        refetchOnWindowFocus: false,
        retry: (intentos, error) => estadoHttp(error) !== 401 && intentos < 1,
      },
      mutations: { retry: false },
    },
  });
