import api from "./axiosConfig";
import { setAccessToken, clearAccessToken } from "./tokenManager";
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
    const response = await api.post("/usuarios/register", userData);
    return response.data;
  },

  login: async (credentials: LoginCredentials) => {
    const response = await api.post("/usuarios/login", credentials);
    if (response?.data?.access_token) {
      setAccessToken(response.data.access_token);
    }
    return response.data;
  },

  logout: async () => {
    try {
      const response = await api.post("/usuarios/logout");
      return response.data;
    } finally {
      clearAccessToken();
    }
  },

  verifyEmail: async (token: string) => {
    const response = await api.post("/usuarios/verify-email", { token });
    return response.data;
  },

  forgotPassword: async (email: string) => {
    const response = await api.post("/usuarios/forgot-password", {
      correo: email,
    });
    return response.data;
  },

  resetPassword: async (token: string, newPassword: string) => {
    const response = await api.post("/usuarios/reset-password", {
      token,
      nuevaContrasena: newPassword,
    });
    return response.data;
  },

  getProfile: async () => {
    const res = await api.get("/usuarios/profile");
    return res.data;
  },

  updateProfile: async (userData: Record<string, unknown>) => {
    const res = await api.patch("/usuarios/profile", userData);
    return res.data;
  },

  getAllUsers: async (params: PaginatedParamsInput = {}) => {
    const response = await api.get("/admin/usuarios", {
      params: buildPaginatedParams(params),
    });
    return response.data;
  },

  getUserById: async (id: IdEntidad) => {
    const response = await api.get(`/admin/usuarios/${id}`);
    return response.data;
  },

  getDeletedUsers: async () => {
    const response = await api.get("/admin/usuarios/deleted/list");
    return response.data;
  },

  getUserStats: async () => {
    const response = await api.get("/admin/usuarios/stats/overview");
    return response.data;
  },

  updateUserRole: async (id: IdEntidad, role: string) => {
    const response = await api.patch(`/admin/usuarios/${id}/role`, {
      rol: role,
    });
    return response.data;
  },

  softDeleteUser: async (id: IdEntidad) => {
    const response = await api.patch(`/admin/usuarios/${id}/soft-delete`);
    return response.data;
  },

  restoreUser: async (id: IdEntidad) => {
    const response = await api.patch(`/admin/usuarios/${id}/restore`);
    return response.data;
  },

  hardDeleteUser: async (id: IdEntidad) => {
    const response = await api.post(`/admin/usuarios/${id}/hard-delete`);
    return response.data;
  },
};

export default authService;
