import { StrictMode } from "react";
import type { ReactNode } from "react";
import { act, renderHook, waitFor } from "@testing-library/react";
import { QueryClientProvider } from "@tanstack/react-query";
import type { QueryClient } from "@tanstack/react-query";
import { beforeEach, describe, expect, it, vi } from "vite-plus/test";
import authService from "@/shared/api/authService";
import { crearQueryClient } from "@/app/providers/queryClient";
import { AuthProvider, useAuth } from "@/app/AuthContext";
import { useAuthSessionStore } from "@/app/authSessionStore";

vi.mock("@/shared/api/authService", () => ({
  default: {
    getProfile: vi.fn(),
    login: vi.fn(),
    logout: vi.fn(),
    register: vi.fn(),
    verifyEmail: vi.fn(),
    forgotPassword: vi.fn(),
    resetPassword: vi.fn(),
  },
}));

const crearWrapper = (queryClient: QueryClient) => {
  const Wrapper = ({ children }: { children?: ReactNode }) => (
    <StrictMode>
      <QueryClientProvider client={queryClient}>
        <AuthProvider>{children}</AuthProvider>
      </QueryClientProvider>
    </StrictMode>
  );
  return Wrapper;
};

describe("AuthProvider (Query + Zustand)", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    window.localStorage.clear();
    useAuthSessionStore.getState().cerrarSesion();
  });

  it("no golpea /usuarios/profile cuando el visitante es anónimo", () => {
    const client = crearQueryClient();
    const { result } = renderHook(() => useAuth(), {
      wrapper: crearWrapper(client),
    });

    expect(result.current.loading).toBe(false);
    expect(result.current.isProfileLoaded).toBe(true);
    expect(result.current.isAuthenticated()).toBe(false);
    expect(authService.getProfile).not.toHaveBeenCalled();
  });

  it("deduplica la carga de perfil bajo StrictMode cuando hay sesión previa", async () => {
    window.localStorage.setItem("auth_user", JSON.stringify({ id: 1 }));
    useAuthSessionStore.getState().sincronizarDesdeStorage();

    vi.mocked(authService.getProfile).mockResolvedValue({
      id: 1,
      usuario: "admin_viadca",
      rol: "admin",
    });

    const client = crearQueryClient();
    const { result } = renderHook(() => useAuth(), {
      wrapper: crearWrapper(client),
    });

    await waitFor(() => expect(result.current.loading).toBe(false));

    expect(authService.getProfile).toHaveBeenCalledTimes(1);
    expect(result.current.user?.usuario).toBe("admin_viadca");
    expect(result.current.isAdmin()).toBe(true);
    // El JSON viejo en localStorage se migró a la bandera mínima
    expect(window.localStorage.getItem("auth_user")).toBeNull();
    expect(window.localStorage.getItem("auth_session")).toBe("1");
  });

  it("puebla sesión en login y limpia caché y bandera en logout", async () => {
    vi.mocked(authService.login).mockResolvedValue({
      access_token: "tok-test",
    });
    vi.mocked(authService.getProfile).mockResolvedValue({
      id: 9,
      usuario: "cliente1",
      rol: "usuario",
    });
    vi.mocked(authService.logout).mockResolvedValue({});

    const client = crearQueryClient();
    const { result } = renderHook(() => useAuth(), {
      wrapper: crearWrapper(client),
    });

    await act(async () => {
      await result.current.login({ correo: "a@b.com", contrasena: "123" });
    });

    expect(result.current.isAuthenticated()).toBe(true);
    expect(result.current.user?.id).toBe(9);

    await act(async () => {
      await result.current.logout();
    });

    expect(result.current.isAuthenticated()).toBe(false);
    expect(result.current.user).toBeNull();
    expect(window.localStorage.getItem("auth_session")).toBeNull();
  });

  it("limpia la sesión automáticamente si /usuarios/profile falla con 401", async () => {
    useAuthSessionStore.getState().iniciarSesion();
    vi.mocked(authService.getProfile).mockRejectedValue({
      response: { status: 401 },
    });

    const client = crearQueryClient();
    const { result } = renderHook(() => useAuth(), {
      wrapper: crearWrapper(client),
    });

    await waitFor(() => expect(result.current.loading).toBe(false));
    expect(result.current.isAuthenticated()).toBe(false);
    expect(useAuthSessionStore.getState().hasSession).toBe(false);
  });

  /*
    Un 500 o un corte de red no dicen nada de la sesión: dicen que la API
    falló. Cerrarla ahí obligaba a volver a iniciar sesión por una caída
    pasajera del backend, aunque la cookie siguiera siendo válida.
  */
  it.each([
    ["un 500", { response: { status: 500 } }],
    ["un corte de red", new Error("Network Error")],
  ])(
    "conserva la marca de sesión si /usuarios/profile falla con %s",
    async (_caso, error) => {
      useAuthSessionStore.getState().iniciarSesion();
      vi.mocked(authService.getProfile).mockRejectedValue(error);

      const client = crearQueryClient();
      const { result } = renderHook(() => useAuth(), {
        wrapper: crearWrapper(client),
      });

      await waitFor(() => expect(result.current.loading).toBe(false));
      expect(useAuthSessionStore.getState().hasSession).toBe(true);
      expect(window.localStorage.getItem("auth_session")).toBe("1");
      expect(authService.getProfile).toHaveBeenCalledOnce();
    },
  );
});
