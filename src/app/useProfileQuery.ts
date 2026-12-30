import { useQuery } from "@tanstack/react-query";
import { estadoDeError, parseResponse } from "@/shared/api/parseResponse";
import { queryKeys } from "@/shared/api/queryKeys";

export const obtenerPerfilValidado = async () => {
  const [{ default: authService }, { UsuarioSchema }] = await Promise.all([
    import("@/shared/api/authService"),
    import("@/shared/api/schemas/usuario"),
  ]);
  return parseResponse(
    "usuario.perfil",
    UsuarioSchema,
    await authService.getProfile(),
  );
};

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
  return useQuery({
    queryKey: queryKeys.usuarios.perfil,
    queryFn: async () => {
      try {
        return await obtenerPerfilValidado();
      } catch (error) {
        // Solo un 401 dice que la sesión ya no vale. Un 500 o un corte de
        // red dicen que la API falló: cerrar la sesión ahí obligaría a
        // volver a entrar por una caída pasajera del backend.
        if (estadoDeError(error) === 401) onUnauthorized?.();
        throw error;
      }
    },
    enabled: Boolean(enabled),
    retry: false,
    staleTime: 5 * 60_000,
  });
};
