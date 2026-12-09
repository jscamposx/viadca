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
export const useAdminDashboardStats = ({
  paquetes = [],
  mayoristas = [],
}: {
  paquetes?: { activo?: boolean }[];
  mayoristas?: unknown[];
} = {}) => {
  const paquetesQuery = useQuery({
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

  const mayoristasQuery = useQuery({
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

  const pkgData = paquetesQuery.data;
  const pkgStats = pkgData
    ? {
        total: pkgData.total ?? pkgData.paquetes ?? 0,
        paquetes: pkgData.paquetes ?? pkgData.total ?? 0,
        activos: pkgData.activos ?? 0,
        inactivos: pkgData.inactivos ?? 0,
      }
    : paquetesQuery.isError
      ? {
          total: paquetes.length,
          paquetes: paquetes.length,
          activos: paquetes.filter((p) => p?.activo).length,
          inactivos: 0,
        }
      : { total: null, paquetes: null, activos: null, inactivos: null };

  const mayData = mayoristasQuery.data;
  const mayStats = mayData
    ? {
        total: mayData.total ?? mayData.mayoristas ?? 0,
        mayoristas: mayData.mayoristas ?? mayData.total ?? 0,
        activos: mayData.activos ?? 0,
        inactivos: mayData.inactivos ?? 0,
      }
    : mayoristasQuery.isError
      ? {
          total: mayoristas.length,
          mayoristas: mayoristas.length,
          activos: 0,
          inactivos: 0,
        }
      : { total: null, mayoristas: null, activos: null, inactivos: null };

  const statsLoading = paquetesQuery.isPending || mayoristasQuery.isPending;
  const hasFetched = !statsLoading;

  return {
    pkgStats,
    mayStats,
    statsLoading,
    hasFetched,
  };
};
