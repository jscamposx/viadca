import apiClient from "./axiosConfig";

const getQueueStatus = async ({ signal } = {}) => {
  const res = await apiClient.get("/admin/queue/status", { signal });
  return res.data;
};

/**
 * Obtener historial de tareas con filtros opcionales.
 */
const getQueueHistory = async (filters = {}) => {
  const params = new URLSearchParams();

  if (filters.status) params.append("status", filters.status);
  if (filters.usuarioId)
    params.append("usuarioId", filters.usuarioId.toString());
  if (filters.startDate) params.append("startDate", filters.startDate);
  if (filters.endDate) params.append("endDate", filters.endDate);
  if (filters.endpoint) params.append("endpoint", filters.endpoint);
  if (filters.method) params.append("method", filters.method);
  if (filters.limit) params.append("limit", filters.limit.toString());
  if (filters.offset !== undefined && filters.offset !== null) {
    params.append("offset", filters.offset.toString());
  }

  const response = await apiClient.get(
    `/admin/queue/history?${params.toString()}`,
  );
  return response.data;
};

/**
 * Obtener estadísticas agregadas de la cola.
 */
const getQueueStats = async (filters = {}) => {
  const params = new URLSearchParams();

  if (filters.startDate) params.append("startDate", filters.startDate);
  if (filters.endDate) params.append("endDate", filters.endDate);
  if (filters.usuarioId)
    params.append("usuarioId", filters.usuarioId.toString());

  const response = await apiClient.get(
    `/admin/queue/stats?${params.toString()}`,
  );
  return response.data;
};

/**
 * Obtener estadísticas de almacenamiento.
 */
const getQueueStorage = async () => {
  const response = await apiClient.get("/admin/queue/storage");
  return response.data;
};

/**
 * Ejecutar limpieza manual de registros antiguos.
 */
const cleanupQueue = async (daysToKeep = 30) => {
  const response = await apiClient.post("/admin/queue/cleanup", { daysToKeep });
  return response.data;
};

const queueService = {
  getQueueStatus,
  getQueueHistory,
  getQueueStats,
  getQueueStorage,
  cleanupQueue,
};

export default queueService;
export { getQueueStatus };
