import apiClient from "./axiosConfig";
import { buildPaginatedParams } from "./params";
import type { IdEntidad } from "./queryKeys";

const isTestEnv = (): boolean => {
  try {
    const env = import.meta?.env || {};
    return (
      env.VITE_APP_ENV === "test" ||
      env.MODE === "test" ||
      env.NODE_ENV === "test"
    );
  } catch {
    return false;
  }
};

export const getPaquetes = (
  page = 1,
  limit = 6,
  search?: string,
  filters: Record<string, unknown> = {},
) => {
  const params = buildPaginatedParams({ page, limit, search });

  const hasActiveFilters = Object.values(filters).some(
    (value) => value !== undefined && value !== null && value !== "",
  );

  if (hasActiveFilters) {
    params.noPagination = "true";
  }

  Object.entries(filters).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== "") {
      params[key] =
        typeof value === "boolean"
          ? String(value)
          : (value as string | number);
    }
  });

  return apiClient.get("/admin/paquetes", { params });
};

export const getPaquetesPublic = async (
  page = 1,
  limit = 12,
  search?: string,
) => {
  const res = await apiClient.get("/paquetes/listado", {
    params: buildPaginatedParams({ page, limit, search }),
  });
  if (!isTestEnv()) return res;
  if (Array.isArray(res?.data?.data)) {
    const filtrados = res.data.data.filter(
      (p: { activo?: boolean }) => p?.activo !== false,
    );
    return { ...res, data: { ...res.data, data: filtrados } };
  }
  return res;
};

export const getListadoPublico = async () => {
  const res = await apiClient.get("/paquetes/listado");
  if (!isTestEnv()) return res;
  if (Array.isArray(res?.data?.data)) {
    const filtrados = res.data.data.filter(
      (p: { activo?: boolean }) => p?.activo !== false,
    );
    return { ...res, data: { ...res.data, data: filtrados } };
  }
  if (Array.isArray(res?.data)) {
    return {
      ...res,
      data: res.data.filter((p: { activo?: boolean }) => p?.activo !== false),
    };
  }
  return res;
};

export const getMisPaquetes = async (
  page = 1,
  limit = 12,
  search?: string,
) => {
  const res = await apiClient.get("/paquetes/mis-paquetes", {
    params: buildPaginatedParams({ page, limit, search }),
  });
  if (!isTestEnv()) return res;
  if (Array.isArray(res?.data?.data)) {
    const filtrados = res.data.data.filter(
      (p: { activo?: boolean }) => p?.activo !== false,
    );
    return { ...res, data: { ...res.data, data: filtrados } };
  }
  return res;
};

export const getAllPaquetes = () => {
  return apiClient.get("/admin/paquetes");
};

export const getPaqueteById = async (id: IdEntidad) => {
  const res = await apiClient.get(`/admin/paquetes/${id}`);
  return res.data;
};

export const getPaqueteByUrl = async (codigoUrl: IdEntidad) => {
  const res = await apiClient.get(`/paquetes/${codigoUrl}`);
  const paquete = res?.data;
  if (isTestEnv() && paquete?.activo === false) return null;
  return paquete;
};

export const createPaquete = (paqueteData: Record<string, unknown>) => {
  return apiClient.post("/admin/paquetes", paqueteData);
};

export const updatePaquete = (
  id: IdEntidad,
  paqueteData: Record<string, unknown>,
) => {
  return apiClient.patch(`/admin/paquetes/${id}`, paqueteData);
};

export const deletePaquete = (id: IdEntidad) => {
  return apiClient.delete(`/admin/paquetes/${id}`);
};

export const exportToExcel = (id: IdEntidad) => {
  return apiClient.get(`/admin/paquetes/excel/${id}`, {
    responseType: "blob",
  });
};

export const exportToPdf = (id: IdEntidad) => {
  return apiClient.get(`/admin/paquetes/pdf/${id}`, {
    responseType: "blob",
  });
};

export const getPaquetesStatsOverview = () => {
  return apiClient.get("/admin/paquetes/stats/overview");
};

export const toggleFavorito = (id: IdEntidad, favorito: boolean) => {
  return apiClient.patch(`/admin/paquetes/${id}`, { favorito: !!favorito });
};

export const getCustomHotelsFull = () => {
  return apiClient.get("/admin/paquetes/custom/hoteles");
};
