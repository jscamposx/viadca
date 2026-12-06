import { useCallback, useState } from "react";
import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import authService from "@/shared/api/authService";
import {
  desempaquetarPaginado,
  mensajeDeError,
  parseResponse,
} from "@/shared/api/parseResponse";
import {
  ListaUsuariosSchema,
  UsuariosStatsSchema,
} from "@/shared/api/schemas/usuario";
import { queryKeys } from "@/shared/api/queryKeys";

/**
 * Usuarios del panel: listado paginado, estadísticas y mutaciones.
 *
 * Antes eran 354 líneas con cuatro variables de caché a nivel de módulo
 * (`usersCache`, `usersCacheKey`, `usersInFlight`, `usersInFlightKey`) más
 * otras dos para las estadísticas. Una caché global que vive fuera de React
 * no se entera de nada: no se invalida al cambiar un rol ni al borrar un
 * usuario, y no se limpia al cerrar sesión.
 */
export const useUsers = (initialPage = 1, initialLimit = 10) => {
  const queryClient = useQueryClient();
  const [page, setPage] = useState(initialPage);
  const [limit, setLimit] = useState(initialLimit);
  const [search, setSearchState] = useState("");

  const params = { page, limit, search };

  const listado = useQuery({
    queryKey: queryKeys.usuarios.lista(params),
    queryFn: async () => {
      const paginado = desempaquetarPaginado(
        await authService.getAllUsers(params),
        limit,
      );
      return {
        ...paginado,
        data: parseResponse(
          "usuarios.lista",
          ListaUsuariosSchema,
          paginado.data,
        ),
      };
    },
    placeholderData: keepPreviousData,
  });

  const estadisticas = useQuery({
    queryKey: queryKeys.usuarios.stats,
    queryFn: async () =>
      parseResponse(
        "usuarios.stats",
        UsuariosStatsSchema,
        await authService.getUserStats(),
      ),
    staleTime: 5 * 60_000,
  });

  const invalidar = useCallback(() => {
    queryClient.invalidateQueries({ queryKey: queryKeys.usuarios.all });
    queryClient.invalidateQueries({ queryKey: queryKeys.papelera.all });
  }, [queryClient]);

  const cambiarRol = useMutation({
    mutationFn: ({ id, role }) => authService.updateUserRole(id, role),
    onSuccess: invalidar,
  });

  const borrar = useMutation({
    mutationFn: (id) => authService.softDeleteUser(id),
    onSuccess: invalidar,
  });

  const setSearch = useCallback((q) => {
    const siguiente = q || "";
    setSearchState((prev) => {
      if (prev === siguiente) return prev;
      setPage(1);
      return siguiente;
    });
  }, []);

  const goToPage = useCallback((n) => setPage(Math.max(1, n)), []);
  const nextPage = useCallback(() => setPage((p) => p + 1), []);
  const prevPage = useCallback(() => setPage((p) => Math.max(1, p - 1)), []);
  const setItemsPerPage = useCallback((n) => {
    setLimit(n);
    setPage(1);
  }, []);

  const fetchUsers = useCallback(() => listado.refetch(), [listado]);
  const fetchStats = useCallback(() => estadisticas.refetch(), [estadisticas]);

  return {
    users: listado.data?.data ?? [],
    stats: estadisticas.data ?? null,
    loading: listado.isPending,
    error: mensajeDeError(listado.error, "Error al cargar usuarios"),
    page,
    limit,
    totalPages: listado.data?.totalPages ?? 0,
    totalItems: listado.data?.totalItems ?? 0,
    fetchUsers,
    fetchStats,
    getUserById: (id) => authService.getUserById(id),
    updateUserRole: (id, role) => cambiarRol.mutateAsync({ id, role }),
    deleteUser: (id) => borrar.mutateAsync(id),
    refresh: invalidar,
    goToPage,
    nextPage,
    prevPage,
    setItemsPerPage,
    search,
    setSearch,
    isInitialized: !listado.isPending,
  };
};

export default useUsers;
