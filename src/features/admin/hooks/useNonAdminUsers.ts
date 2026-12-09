import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import api from "@/shared/api";
import {
  desempaquetarLista,
  mensajeDeError,
  parseResponse,
} from "@/shared/api/parseResponse";
import { ListaUsuariosSchema } from "@/shared/api/schemas/usuario";
import { queryKeys } from "@/shared/api/queryKeys";

/**
 * Usuarios seleccionables para paquetes privados (excluye administradores).
 *
 * Lo consumen `UsuariosVisibilidadForm` y `UsuariosAutorizadosSelector`, que
 * antes repetían la misma petición de 1000 usuarios cada uno por su cuenta.
 */
export const useNonAdminUsers = ({ enabled = true } = {}) => {
  const { data, isPending, error } = useQuery({
    queryKey: queryKeys.usuarios.noAdmin,
    queryFn: async () => {
      const res = await api.users.getAllUsers({ page: 1, limit: 1000 });
      return parseResponse(
        "usuarios.noAdmin",
        ListaUsuariosSchema,
        desempaquetarLista(res),
      );
    },
    enabled: Boolean(enabled),
    staleTime: 5 * 60_000,
  });

  const usuarios = useMemo(
    () => (data ?? []).filter((u) => u?.rol !== "admin"),
    [data],
  );

  return {
    usuarios,
    loading: Boolean(enabled) && isPending,
    error: mensajeDeError(error, "No se pudieron cargar los usuarios"),
  };
};
