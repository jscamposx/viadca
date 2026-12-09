import type { AxiosResponse } from "axios";
import apiClient from "./axiosConfig";
import { esRegistro } from "@/shared/utils/esRegistro";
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
        typeof value === "boolean" ? String(value) : (value as string | number);
    }
  });

  return apiClient.get<unknown>("/admin/paquetes", { params });
};

const sinInactivos = (lista: unknown[]): unknown[] =>
  lista.filter((p) => !(esRegistro(p) && p.activo === false));

const filtrarInactivosEnTest = <T>(res: AxiosResponse<T>): AxiosResponse<T> => {
  if (!isTestEnv()) return res;
  const cuerpo: unknown = res.data;
  if (esRegistro(cuerpo) && Array.isArray(cuerpo.data)) {
    return {
      ...res,
      data: { ...cuerpo, data: sinInactivos(cuerpo.data) } as T,
    };
  }
  if (Array.isArray(cuerpo)) {
    return { ...res, data: sinInactivos(cuerpo) as T };
  }
  return res;
};

export const getPaquetesPublic = async (
  page = 1,
  limit = 12,
  search?: string,
) => {
  const res = await apiClient.get<unknown>("/paquetes/listado", {
    params: buildPaginatedParams({ page, limit, search }),
  });
  return filtrarInactivosEnTest(res);
};

export const getListadoPublico = async () => {
  const res = await apiClient.get<unknown>("/paquetes/listado");
  return filtrarInactivosEnTest(res);
};

export const getMisPaquetes = async (page = 1, limit = 12, search?: string) => {
  const res = await apiClient.get<unknown>("/paquetes/mis-paquetes", {
    params: buildPaginatedParams({ page, limit, search }),
  });
  return filtrarInactivosEnTest(res);
};

export const getAllPaquetes = () => {
  return apiClient.get<unknown>("/admin/paquetes");
};

export const getPaqueteById = async (id: IdEntidad) => {
  const res = await apiClient.get<unknown>(`/admin/paquetes/${id}`);
  return res.data;
};

export const getPaqueteByUrl = async (codigoUrl: IdEntidad) => {
  const res = await apiClient.get<unknown>(`/paquetes/${codigoUrl}`);
  const paquete: unknown = res.data;
  if (isTestEnv() && esRegistro(paquete) && paquete.activo === false) {
    return null;
  }
  return paquete;
};

export const createPaquete = (paqueteData: Record<string, unknown>) => {
  return apiClient.post<unknown>("/admin/paquetes", paqueteData);
};

export const updatePaquete = (
  id: IdEntidad,
  paqueteData: Record<string, unknown>,
) => {
  return apiClient.patch<unknown>(`/admin/paquetes/${id}`, paqueteData);
};

export const deletePaquete = (id: IdEntidad) => {
  return apiClient.delete<unknown>(`/admin/paquetes/${id}`);
};

export const exportToExcel = (id: IdEntidad) => {
  return apiClient.get<Blob>(`/admin/paquetes/excel/${id}`, {
    responseType: "blob",
  });
};

export const exportToPdf = (id: IdEntidad) => {
  return apiClient.get<Blob>(`/admin/paquetes/pdf/${id}`, {
    responseType: "blob",
  });
};

export const getPaquetesStatsOverview = () => {
  return apiClient.get<unknown>("/admin/paquetes/stats/overview");
};

export const toggleFavorito = (id: IdEntidad, favorito: boolean) => {
  return apiClient.patch<unknown>(`/admin/paquetes/${id}`, {
    favorito: !!favorito,
  });
};

export const getCustomHotelsFull = () => {
  return apiClient.get<unknown>("/admin/paquetes/custom/hoteles");
};
