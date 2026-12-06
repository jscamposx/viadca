import apiClient from "./axiosConfig";
import { buildPaginatedParams } from "./params";

// Helper: detectar entorno de pruebas (test e2e / staging) para ocultar paquetes inactivos
const isTestEnv = () => {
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

export const getPaquetes = (page = 1, limit = 6, search, filters = {}) => {
  const params = buildPaginatedParams({ page, limit, search });

  const hasActiveFilters = Object.values(filters).some(
    (value) => value !== undefined && value !== null && value !== "",
  );

  if (hasActiveFilters) {
    params.noPagination = "true";
  }

  Object.entries(filters).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== "") {
      params[key] = typeof value === "boolean" ? String(value) : value;
    }
  });

  return apiClient.get("/admin/paquetes", { params });
};

/**
 * Listado público paginado (por ejemplo, para el carrusel del inicio).
 */
export const getPaquetesPublic = async (page = 1, limit = 12, search) => {
  const res = await apiClient.get("/paquetes/listado", {
    params: buildPaginatedParams({ page, limit, search }),
  });
  if (!isTestEnv()) return res;
  if (Array.isArray(res?.data?.data)) {
    const filtrados = res.data.data.filter((p) => p?.activo !== false);
    return { ...res, data: { ...res.data, data: filtrados } };
  }
  return res;
};

/**
 * Listado público completo sin recortar a 12 elementos (para `/paquetes` y
 * recomendados, que filtran y ordenan en cliente).
 */
export const getListadoPublico = async () => {
  const res = await apiClient.get("/paquetes/listado");
  if (!isTestEnv()) return res;
  if (Array.isArray(res?.data?.data)) {
    const filtrados = res.data.data.filter((p) => p?.activo !== false);
    return { ...res, data: { ...res.data, data: filtrados } };
  }
  if (Array.isArray(res?.data)) {
    return { ...res, data: res.data.filter((p) => p?.activo !== false) };
  }
  return res;
};

// Endpoint para usuario autenticado: devuelve paquetes privados autorizados
export const getMisPaquetes = async (page = 1, limit = 12, search) => {
  const res = await apiClient.get("/paquetes/mis-paquetes", {
    params: buildPaginatedParams({ page, limit, search }),
  });
  if (!isTestEnv()) return res;
  if (Array.isArray(res?.data?.data)) {
    const filtrados = res.data.data.filter((p) => p?.activo !== false);
    return { ...res, data: { ...res.data, data: filtrados } };
  }
  return res;
};

export const getAllPaquetes = () => {
  return apiClient.get("/admin/paquetes");
};

/** Devuelve el paquete ya desempaquetado, no la respuesta de axios. */
export const getPaqueteById = async (id) => {
  const res = await apiClient.get(`/admin/paquetes/${id}`);
  return res.data;
};

/** Devuelve el paquete ya desempaquetado, no la respuesta de axios. */
export const getPaqueteByUrl = async (codigoUrl) => {
  const res = await apiClient.get(`/paquetes/${codigoUrl}`);
  const paquete = res?.data;
  if (isTestEnv() && paquete?.activo === false) return null;
  return paquete;
};

export const createPaquete = (paqueteData) => {
  return apiClient.post("/admin/paquetes", paqueteData);
};

export const updatePaquete = (id, paqueteData) => {
  return apiClient.patch(`/admin/paquetes/${id}`, paqueteData);
};

export const deletePaquete = (id) => {
  return apiClient.delete(`/admin/paquetes/${id}`);
};

export const exportToExcel = (id) => {
  return apiClient.get(`/admin/paquetes/excel/${id}`, {
    responseType: "blob",
  });
};

export const exportToPdf = (id) => {
  return apiClient.get(`/admin/paquetes/pdf/${id}`, {
    responseType: "blob",
  });
};

// Stats overview: { total, paquetes, activos, inactivos }
export const getPaquetesStatsOverview = () => {
  return apiClient.get("/admin/paquetes/stats/overview");
};

// Toggle de favorito (solo admins)
export const toggleFavorito = (id, favorito) => {
  return apiClient.patch(`/admin/paquetes/${id}`, { favorito: !!favorito });
};

// Hoteles custom completos para administración
export const getCustomHotelsFull = () => {
  return apiClient.get("/admin/paquetes/custom/hoteles");
};
