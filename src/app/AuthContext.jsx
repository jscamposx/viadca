import { createContext, useCallback, useContext, useMemo } from "react";
import { useQueryClient } from "@tanstack/react-query";
import authService from "@/shared/api/authService";
import { queryKeys } from "@/shared/api/queryKeys";
import { clearAccessToken, setAccessToken } from "@/shared/api/tokenManager";
import { useAuthSessionStore } from "./authSessionStore";
import { obtenerPerfilValidado, useProfileQuery } from "./useProfileQuery";

const AuthContext = createContext(null);

// `useAuth` es la costura pública de 17 consumidores (excepción §7.8 de CLAUDE.md).
// eslint-disable-next-line react-refresh/only-export-components
export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth debe ser usado dentro de un AuthProvider");
  }
  return context;
};

export const AuthProvider = ({ children }) => {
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
    async (credentials) => {
      const loginRes = await authService.login(credentials);
      if (loginRes?.access_token) {
        setAccessToken(loginRes.access_token);
      }
      const userData = await updateProfile();
      return { usuario: userData };
    },
    [updateProfile],
  );

  const register = useCallback(
    async (userData) => authService.register(userData),
    [],
  );

  const logout = useCallback(async () => {
    try {
      await authService.logout();
    } finally {
      clearAuth();
    }
  }, [clearAuth]);

  const verifyEmail = useCallback(
    async (token) => authService.verifyEmail(token),
    [],
  );
  const forgotPassword = useCallback(
    async (email) => authService.forgotPassword(email),
    [],
  );
  const resetPassword = useCallback(
    async (token, newPassword) => authService.resetPassword(token, newPassword),
    [],
  );

  const isAuthenticated = useCallback(() => Boolean(user), [user]);
  const isAdmin = useCallback(() => user?.rol === "admin", [user]);
  const isPreAuthorized = useCallback(
    () => user?.rol === "pre-autorizado",
    [user],
  );
  const hasRole = useCallback((role) => user?.rol === role, [user]);

  const value = useMemo(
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
