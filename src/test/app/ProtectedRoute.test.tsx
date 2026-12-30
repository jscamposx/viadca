import { useState } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter, Route, Routes, useLocation } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vite-plus/test";

import ProtectedRoute from "@/app/ProtectedRoute";
import { ROUTES } from "@/app/routes";

const sesion = vi.hoisted(() => ({ activa: false }));

vi.mock("@/app/AuthContext", () => ({
  useAuth: () => ({
    user: sesion.activa ? { rol: "admin" } : null,
    loading: false,
    isAuthenticated: () => sesion.activa,
    updateProfile: () => Promise.reject(new Error("sin sesión")),
  }),
}));

/** Las direcciones por las que ha pasado el historial, una por navegación. */
const vistas = new Map<string, string>();

/**
 * Como en la app: mientras llega la página nueva se sigue viendo la vieja, y
 * con ella la redirección, que se vuelve a pintar con cada navegación.
 */
const PaginaQueVaPorDetras = () => {
  const ubicacion = useLocation();
  const [mostrada] = useState(ubicacion);
  vistas.set(ubicacion.key, ubicacion.pathname);
  // Un bucle dejaría la prueba colgada en vez de en rojo.
  if (vistas.size > 20) throw new Error("bucle de redirecciones");
  return (
    <Routes location={mostrada}>
      <Route
        path={ROUTES.admin}
        element={
          <ProtectedRoute requiredRole="admin">
            <p>Panel</p>
          </ProtectedRoute>
        }
      />
    </Routes>
  );
};

const abrirElPanel = () =>
  render(
    <QueryClientProvider client={new QueryClient()}>
      <MemoryRouter initialEntries={[ROUTES.admin]}>
        <PaginaQueVaPorDetras />
      </MemoryRouter>
    </QueryClientProvider>,
  );

describe("ProtectedRoute", () => {
  beforeEach(() => vistas.clear());

  it("sin sesión manda al acceso una sola vez", async () => {
    sesion.activa = false;
    abrirElPanel();
    await waitFor(() =>
      expect([...vistas.values()]).toEqual([ROUTES.admin, ROUTES.login]),
    );
  });

  it("con sesión enseña la página", () => {
    sesion.activa = true;
    abrirElPanel();
    expect(screen.getByText("Panel")).toBeInTheDocument();
    expect(vistas.size).toBe(1);
  });
});
