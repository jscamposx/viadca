import { useCallback, useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import api from "@/shared/api";
import { parseResponse } from "@/shared/api/parseResponse";
import { MayoristasStatsSchema } from "@/shared/api/schemas/mayorista";
import { PaquetesStatsSchema } from "@/shared/api/schemas/paquete";
import { queryKeys } from "@/shared/api/queryKeys";

/** Resumen estadístico de paquetes para cabeceras del panel. */
export const usePaquetesStats = () => {
  const { data, isPending } = useQuery({
    queryKey: queryKeys.paquetes.stats,
    queryFn: async () => {
      const res = await api.packages.getPaquetesStatsOverview();
      return parseResponse(
        "paquetes.stats",
        PaquetesStatsSchema,
        res?.data ?? res,
      );
    },
    staleTime: 60_000,
  });

  return {
    stats: data ?? null,
    statsLoading: isPending,
  };
};

/** Resumen combinado de paquetes y mayoristas para el dashboard del admin. */
export const useAdminDashboardStats = () => {
  const {
    data: pkgData,
    isPending: pkgPending,
    isError: pkgError,
    isFetching: pkgFetching,
    refetch: refetchPkg,
  } = useQuery({
    queryKey: queryKeys.paquetes.stats,
    queryFn: async () => {
      const res = await api.packages.getPaquetesStatsOverview();
      return parseResponse(
        "paquetes.stats",
        PaquetesStatsSchema,
        res?.data ?? res,
      );
    },
    staleTime: 60_000,
  });

  const {
    data: mayData,
    isPending: mayPending,
    isError: mayError,
    isFetching: mayFetching,
    refetch: refetchMay,
  } = useQuery({
    queryKey: queryKeys.mayoristas.stats,
    queryFn: async () => {
      const res = await api.mayoristas.getMayoristasStatsOverview();
      return parseResponse(
        "mayoristas.stats",
        MayoristasStatsSchema,
        res?.data ?? res,
      );
    },
    staleTime: 60_000,
  });

  const pkgStats = useMemo(
    () =>
      pkgData
        ? {
            total: pkgData.total ?? pkgData.paquetes ?? 0,
            paquetes: pkgData.paquetes ?? pkgData.total ?? 0,
            activos: pkgData.activos ?? 0,
            inactivos: pkgData.inactivos ?? 0,
          }
        : pkgError
          ? { total: 0, paquetes: 0, activos: 0, inactivos: 0 }
          : { total: null, paquetes: null, activos: null, inactivos: null },
    [pkgData, pkgError],
  );

  const mayStats = useMemo(
    () =>
      mayData
        ? {
            total: mayData.total ?? mayData.mayoristas ?? 0,
            mayoristas: mayData.mayoristas ?? mayData.total ?? 0,
            activos: mayData.activos ?? 0,
            inactivos: mayData.inactivos ?? 0,
          }
        : mayError
          ? { total: 0, mayoristas: 0, activos: 0, inactivos: 0 }
          : { total: null, mayoristas: null, activos: null, inactivos: null },
    [mayData, mayError],
  );

  const statsLoading = pkgPending || mayPending;
  const hasFetched = !statsLoading;
  const isFetching = pkgFetching || mayFetching;

  const refetch = useCallback(
    () => Promise.all([refetchPkg(), refetchMay()]),
    [refetchPkg, refetchMay],
  );

  return {
    pkgStats,
    mayStats,
    statsLoading,
    hasFetched,
    isFetching,
    refetch,
  };
};
