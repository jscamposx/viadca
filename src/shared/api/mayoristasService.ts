import apiClient from "./axiosConfig";
import { buildPaginatedParams } from "./params";
import type { IdEntidad } from "./queryKeys";

export const getMayoristas = (page = 1, limit = 6, search?: string) => {
  return apiClient.get("/admin/mayoristas", {
    params: buildPaginatedParams({ page, limit, search }),
  });
};

export const getAllMayoristas = () => {
  return apiClient.get("/admin/mayoristas", {
    params: { noPagination: "true" },
  });
};

export const getMayoristaById = (id: IdEntidad) => {
  return apiClient.get(`/admin/mayoristas/${id}`);
};

export const getMayoristaByClave = (clave: string) => {
  return apiClient.get(`/mayoristas/${clave}`);
};

export const createMayorista = (mayoristaData: Record<string, unknown>) => {
  if (import.meta.env.DEV) {
    console.log("📤 Enviando request de creación de mayorista:", {
      data: mayoristaData,
      endpoint: "/admin/mayoristas",
      method: "POST",
    });
  }
  return apiClient.post("/admin/mayoristas", mayoristaData);
};

export const updateMayorista = (
  id: IdEntidad,
  mayoristaData: Record<string, unknown>,
) => {
  return apiClient.patch(`/admin/mayoristas/${id}`, mayoristaData);
};

export const deleteMayorista = (id: IdEntidad) => {
  return apiClient.delete(`/admin/mayoristas/${id}`);
};

export const getMayoristasStatsOverview = () => {
  return apiClient.get("/admin/mayoristas/stats/overview");
};
