import { useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import authService from "@/shared/api/authService";
import { parseResponse } from "@/shared/api/parseResponse";
import { UsuarioSchema } from "@/shared/api/schemas/usuario";
import { queryKeys } from "@/shared/api/queryKeys";

export const obtenerPerfilValidado = async () =>
  parseResponse(
    "usuario.perfil",
    UsuarioSchema,
    await authService.getProfile(),
  );

/**
 * Caché de servidor del perfil autenticado.
 *
 * Sustituye a `didInitRef`, `inFlightProfileRef` y el ida y vuelta del objeto
 * usuario en `localStorage.auth_user`: Query deduplica peticiones concurrentes
 * y soporta el doble montaje de StrictMode de serie.
 */
export const useProfileQuery = ({
  enabled,
  onUnauthorized,
}: {
  enabled?: boolean;
  onUnauthorized?: () => void;
}) => {
  const consulta = useQuery({
    queryKey: queryKeys.usuarios.perfil,
    queryFn: obtenerPerfilValidado,
    enabled: Boolean(enabled),
    retry: false,
    staleTime: 5 * 60_000,
  });

  useEffect(() => {
    if (enabled && consulta.isError) {
      onUnauthorized?.();
    }
  }, [enabled, consulta.isError, onUnauthorized]);

  return consulta;
};
