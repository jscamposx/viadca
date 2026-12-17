import { createContext, useCallback, useContext, useMemo } from "react";
import type { ReactNode } from "react";
import { useQueryClient } from "@tanstack/react-query";
import type { LoginCredentials } from "@/shared/api/authService";
import type { Usuario } from "@/shared/api/schemas/usuario";
import { queryKeys } from "@/shared/api/queryKeys";
import { tokenDeRespuesta } from "@/shared/api/parseResponse";
import { clearAccessToken, setAccessToken } from "@/shared/api/tokenManager";
import { useAuthSessionStore } from "./authSessionStore";
import { obtenerPerfilValidado, useProfileQuery } from "./useProfileQuery";

const cargarAuthService = () =>
  import("@/shared/api/authService").then((m) => m.default);

/**
 * La forma que ven los 17 consumidores de `useAuth()`. Es API pública
 * (excepción §7.8 de CLAUDE.md): cambiarla toca todos a la vez.
 */
export type AuthContextValue = {
  user: Usuario | null;
  loading: boolean;
  isProfileLoaded: boolean;
  login: (credentials: LoginCredentials) => Promise<{ usuario: Usuario }>;
  register: (userData: Record<string, unknown>) => Promise<unknown>;
  logout: () => Promise<void>;
  verifyEmail: (token: string) => Promise<unknown>;
  forgotPassword: (email: string) => Promise<unknown>;
  resetPassword: (token: string, newPassword: string) => Promise<unknown>;
  updateProfile: () => Promise<Usuario>;
  safeUpdateProfile: () => Promise<Usuario | null>;
  isAuthenticated: () => boolean;
  isAdmin: () => boolean;
  isPreAuthorized: () => boolean;
  hasRole: (role: string) => boolean;
};

const AuthContext = createContext<AuthContextValue | null>(null);

// `useAuth` es la costura pública de 17 consumidores (excepción §7.8 de CLAUDE.md).
// oxlint-disable-next-line react-refresh/only-export-components
export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth debe ser usado dentro de un AuthProvider");
  }
  return context;
};

export const AuthProvider = ({ children }: { children?: ReactNode }) => {
  const queryClient = useQueryClient();
  const hasSession = useAuthSessionStore((s) => s.hasSession);
  const iniciarSesion = useAuthSessionStore((s) => s.iniciarSesion);
  const cerrarSesion = useAuthSessionStore((s) => s.cerrarSesion);

  const clearAuth = useCallback(() => {
    cerrarSesion();
    clearAccessToken();
    queryClient.setQueryData(queryKeys.usuarios.perfil, null);
    queryClient.removeQueries({ queryKey: queryKeys.paquetes.misPaquetes });
    queryClient.removeQueries({ queryKey: queryKeys.usuarios.lista() });
    queryClient.removeQueries({ queryKey: queryKeys.cola.all });
    queryClient.removeQueries({ queryKey: queryKeys.papelera.all });
  }, [cerrarSesion, queryClient]);

  const profileQuery = useProfileQuery({
    enabled: hasSession,
    onUnauthorized: clearAuth,
  });

  const user = hasSession ? (profileQuery.data ?? null) : null;
  const loading = hasSession ? profileQuery.isPending : false;
  const isProfileLoaded = !loading;

  const updateProfile = useCallback(async () => {
    const userData = await queryClient.fetchQuery({
      queryKey: queryKeys.usuarios.perfil,
      queryFn: obtenerPerfilValidado,
      staleTime: 0,
    });
    iniciarSesion();
    return userData;
  }, [iniciarSesion, queryClient]);

  const safeUpdateProfile = useCallback(async () => {
    if (!useAuthSessionStore.getState().hasSession) return null;
    try {
      return await updateProfile();
    } catch {
      return null;
    }
  }, [updateProfile]);

  const login = useCallback(
    async (credentials: LoginCredentials) => {
      const authService = await cargarAuthService();
      const loginRes = await authService.login(credentials);
      const token = tokenDeRespuesta(loginRes);
      if (token) setAccessToken(token);
      const userData = await updateProfile();
      return { usuario: userData };
    },
    [updateProfile],
  );

  const register = useCallback(async (userData: Record<string, unknown>) => {
    const authService = await cargarAuthService();
    return authService.register(userData);
  }, []);

  const logout = useCallback(async () => {
    try {
      const authService = await cargarAuthService();
      await authService.logout();
    } finally {
      clearAuth();
    }
  }, [clearAuth]);

  const verifyEmail = useCallback(async (token: string) => {
    const authService = await cargarAuthService();
    return authService.verifyEmail(token);
  }, []);
  const forgotPassword = useCallback(async (email: string) => {
    const authService = await cargarAuthService();
    return authService.forgotPassword(email);
  }, []);
  const resetPassword = useCallback(
    async (token: string, newPassword: string) => {
      const authService = await cargarAuthService();
      return authService.resetPassword(token, newPassword);
    },
    [],
  );

  const isAuthenticated = useCallback(() => Boolean(user), [user]);
  const isAdmin = useCallback(() => user?.rol === "admin", [user]);
  const isPreAuthorized = useCallback(
    () => user?.rol === "pre-autorizado",
    [user],
  );
  const hasRole = useCallback((role: string) => user?.rol === role, [user]);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      loading,
      isProfileLoaded,
      login,
      register,
      logout,
      verifyEmail,
      forgotPassword,
      resetPassword,
      updateProfile,
      safeUpdateProfile,
      isAuthenticated,
      isAdmin,
      isPreAuthorized,
      hasRole,
    }),
    [
      user,
      loading,
      isProfileLoaded,
      login,
      register,
      logout,
      verifyEmail,
      forgotPassword,
      resetPassword,
      updateProfile,
      safeUpdateProfile,
      isAuthenticated,
      isAdmin,
      isPreAuthorized,
      hasRole,
    ],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
