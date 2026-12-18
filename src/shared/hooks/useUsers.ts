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
import type { IdEntidad } from "@/shared/api/queryKeys";

/**
 * Usuarios del panel: listado paginado, estadísticas y mutaciones.
 *
 * Antes eran 354 líneas con cuatro variables de caché a nivel de módulo
 * (`usersCache`, `usersCacheKey`, `usersInFlight`, `usersInFlightKey`) más
 * otras dos para las estadísticas. Una caché global que vive fuera de React
 * no se entera de nada: no se invalida al cambiar un rol ni al borrar un
 * usuario, y no se limpia al cerrar sesión.
 */
export const useUsers = (
  initialPage = 1,
  initialLimit = 10,
  controlledSearch?: string,
) => {
  const queryClient = useQueryClient();
  const [page, setPage] = useState(initialPage);
  const [limit, setLimit] = useState(initialLimit);
  const [internalSearch, setSearchState] = useState("");
  const search =
    controlledSearch !== undefined ? controlledSearch : internalSearch;
  const [prevControlledSearch, setPrevControlledSearch] =
    useState(controlledSearch);
  if (
    controlledSearch !== undefined &&
    controlledSearch !== prevControlledSearch
  ) {
    setPrevControlledSearch(controlledSearch);
    setPage(1);
  } else if (controlledSearch !== prevControlledSearch) {
    setPrevControlledSearch(controlledSearch);
  }

  const {
    data: listadoData,
    isPending: listadoPending,
    error: listadoError,
    refetch: refetchListado,
  } = useQuery({
    queryKey: queryKeys.usuarios.lista({ page, limit, search }),
    queryFn: async () => {
      const paginado = desempaquetarPaginado(
        await authService.getAllUsers({ page, limit, search }),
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

  const { data: statsData, refetch: refetchStats } = useQuery({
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
    void queryClient.invalidateQueries({ queryKey: queryKeys.usuarios.all });
    void queryClient.invalidateQueries({ queryKey: queryKeys.papelera.all });
  }, [queryClient]);

  const cambiarRol = useMutation({
    mutationFn: ({ id, role }: { id: IdEntidad; role: string }) =>
      authService.updateUserRole(id, role),
    onSuccess: invalidar,
  });

  const borrar = useMutation({
    mutationFn: (id: IdEntidad) => authService.softDeleteUser(id),
    onSuccess: invalidar,
  });

  const setSearch = useCallback((q?: string | null) => {
    const siguiente = q || "";
    setSearchState((prev) => {
      if (prev === siguiente) return prev;
      setPage(1);
      return siguiente;
    });
  }, []);

  const goToPage = useCallback((n: number) => setPage(Math.max(1, n)), []);
  const nextPage = useCallback(() => setPage((p) => p + 1), []);
  const prevPage = useCallback(() => setPage((p) => Math.max(1, p - 1)), []);
  const setItemsPerPage = useCallback((n: number) => {
    setLimit(n);
    setPage(1);
  }, []);

  const fetchUsers = useCallback(() => refetchListado(), [refetchListado]);
  const fetchStats = useCallback(() => refetchStats(), [refetchStats]);

  return {
    users: listadoData?.data ?? [],
    stats: statsData ?? null,
    loading: listadoPending,
    error: mensajeDeError(listadoError, "Error al cargar usuarios"),
    page,
    limit,
    totalPages: listadoData?.totalPages ?? 0,
    totalItems: listadoData?.totalItems ?? 0,
    fetchUsers,
    fetchStats,
    getUserById: (id: IdEntidad) => authService.getUserById(id),
    updateUserRole: (id: IdEntidad, role: string) =>
      cambiarRol.mutateAsync({ id, role }),
    deleteUser: (id: IdEntidad) => borrar.mutateAsync(id),
    refresh: invalidar,
    goToPage,
    nextPage,
    prevPage,
    setItemsPerPage,
    search,
    setSearch,
    isInitialized: !listadoPending,
  };
};

export default useUsers;
