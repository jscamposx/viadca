import apiClient from "./axiosConfig";

export interface QueueHistoryFilters {
  status?: string;
  usuarioId?: string | number;
  startDate?: string;
  endDate?: string;
  endpoint?: string;
  method?: string;
  limit?: number;
  offset?: number;
  [key: string]: unknown;
}

export interface QueueStatsFilters {
  startDate?: string;
  endDate?: string;
  usuarioId?: string | number;
  [key: string]: unknown;
}

const getQueueStatus = async ({ signal }: { signal?: AbortSignal } = {}) => {
  const res = await apiClient.get<unknown>("/admin/queue/status", { signal });
  return res.data;
};

const getQueueHistory = async (filters: QueueHistoryFilters = {}) => {
  const params = new URLSearchParams();

  if (filters.status) params.append("status", filters.status);
  if (filters.usuarioId) {
    params.append("usuarioId", filters.usuarioId.toString());
  }
  if (filters.startDate) params.append("startDate", filters.startDate);
  if (filters.endDate) params.append("endDate", filters.endDate);
  if (filters.endpoint) params.append("endpoint", filters.endpoint);
  if (filters.method) params.append("method", filters.method);
  if (filters.limit) params.append("limit", filters.limit.toString());
  if (filters.offset !== undefined && filters.offset !== null) {
    params.append("offset", filters.offset.toString());
  }

  const response = await apiClient.get<unknown>(
    `/admin/queue/history?${params.toString()}`,
  );
  return response.data;
};

const getQueueStats = async (filters: QueueStatsFilters = {}) => {
  const params = new URLSearchParams();

  if (filters.startDate) params.append("startDate", filters.startDate);
  if (filters.endDate) params.append("endDate", filters.endDate);
  if (filters.usuarioId) {
    params.append("usuarioId", filters.usuarioId.toString());
  }

  const response = await apiClient.get<unknown>(
    `/admin/queue/stats?${params.toString()}`,
  );
  return response.data;
};

const getQueueStorage = async () => {
  const response = await apiClient.get<unknown>("/admin/queue/storage");
  return response.data;
};

const cleanupQueue = async (daysToKeep = 30) => {
  const response = await apiClient.post<unknown>("/admin/queue/cleanup", {
    daysToKeep,
  });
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
export {
  getQueueStatus,
  getQueueHistory,
  getQueueStats,
  getQueueStorage,
  cleanupQueue,
};
