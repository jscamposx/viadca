import api from "./axiosConfig";
import { setAccessToken, clearAccessToken } from "./tokenManager";
import { tokenDeRespuesta } from "./parseResponse";
import { buildPaginatedParams, type PaginatedParamsInput } from "./params";
import type { IdEntidad } from "./queryKeys";

export interface LoginCredentials {
  correo?: string;
  usuario?: string;
  contrasena: string;
  [key: string]: unknown;
}

const authService = {
  register: async (userData: Record<string, unknown>) => {
    const response = await api.post<unknown>("/usuarios/register", userData);
    return response.data;
  },

  login: async (credentials: LoginCredentials) => {
    const response = await api.post<unknown>("/usuarios/login", credentials);
    const token = tokenDeRespuesta(response.data);
    if (token) setAccessToken(token);
    return response.data;
  },

  logout: async () => {
    try {
      const response = await api.post<unknown>("/usuarios/logout");
      return response.data;
    } finally {
      clearAccessToken();
    }
  },

  verifyEmail: async (token: string) => {
    const response = await api.post<unknown>("/usuarios/verify-email", {
      token,
    });
    return response.data;
  },

  forgotPassword: async (email: string) => {
    const response = await api.post<unknown>("/usuarios/forgot-password", {
      correo: email,
    });
    return response.data;
  },

  resetPassword: async (token: string, newPassword: string) => {
    const response = await api.post<unknown>("/usuarios/reset-password", {
      token,
      nuevaContrasena: newPassword,
    });
    return response.data;
  },

  getProfile: async () => {
    const res = await api.get<unknown>("/usuarios/profile");
    return res.data;
  },

  updateProfile: async (userData: Record<string, unknown>) => {
    const res = await api.patch<unknown>("/usuarios/profile", userData);
    return res.data;
  },

  getAllUsers: async (params: PaginatedParamsInput = {}) => {
    const response = await api.get<unknown>("/admin/usuarios", {
      params: buildPaginatedParams(params),
    });
    return response.data;
  },

  getUserById: async (id: IdEntidad) => {
    const response = await api.get<unknown>(`/admin/usuarios/${id}`);
    return response.data;
  },

  getDeletedUsers: async () => {
    const response = await api.get<unknown>("/admin/usuarios/deleted/list");
    return response.data;
  },

  getUserStats: async () => {
    const response = await api.get<unknown>("/admin/usuarios/stats/overview");
    return response.data;
  },

  updateUserRole: async (id: IdEntidad, role: string) => {
    const response = await api.patch<unknown>(`/admin/usuarios/${id}/role`, {
      rol: role,
    });
    return response.data;
  },

  softDeleteUser: async (id: IdEntidad) => {
    const response = await api.patch<unknown>(
      `/admin/usuarios/${id}/soft-delete`,
    );
    return response.data;
  },

  restoreUser: async (id: IdEntidad) => {
    const response = await api.patch<unknown>(`/admin/usuarios/${id}/restore`);
    return response.data;
  },

  hardDeleteUser: async (id: IdEntidad) => {
    const response = await api.post<unknown>(
      `/admin/usuarios/${id}/hard-delete`,
    );
    return response.data;
  },
};

export default authService;
