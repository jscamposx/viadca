import { fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter, useLocation } from "react-router-dom";
import { describe, expect, it, vi } from "vite-plus/test";

import PapeleraPage from "@/features/admin/pages/PapeleraPage";
// La página carga la tarjeta aparte. Aquí se trae antes, para que la prueba no
// dependa de lo que tarde.
import "@/features/admin/components/PapeleraItemCard";

/** Trece paquetes y un usuario: dos páginas de doce. */
const ELEMENTOS = Array.from({ length: 14 }, (_, i) => ({
  id: i + 1,
  type: i === 13 ? "usuario" : "paquete",
  name: `Elemento ${i + 1}`,
  eliminadoEn: new Date(2026, 0, 31 - i).toISOString(),
}));

vi.mock("@/features/admin/hooks/usePapelera", () => {
  const getAllItems = () => ELEMENTOS;
  return {
    default: () => ({
      loading: false,
      stats: { total: ELEMENTOS.length, isEmpty: false },
      getAllItems,
    }),
  };
});
vi.mock("@/features/admin/hooks/useNotifications", () => ({
  useNotifications: () => ({ notify: { operation: vi.fn() } }),
}));

let direccion = "";
const Sonda = () => {
  const { pathname, search } = useLocation();
  direccion = pathname + search;
  return null;
};

const abrir = (ruta: string) =>
  render(
    <MemoryRouter initialEntries={[ruta]}>
      <Sonda />
      <PapeleraPage />
    </MemoryRouter>,
  );

const paginaActual = () =>
  screen.getByRole("button", { current: "page" }).textContent;

describe("PapeleraPage", () => {
  it("la página y los filtros van en la dirección, y filtrar vuelve a la primera", async () => {
    abrir("/admin/papelera");
    fireEvent.click(screen.getByRole("button", { name: "Página siguiente" }));
    expect(direccion).toBe("/admin/papelera?page=2");
    expect(paginaActual()).toBe("2");

    fireEvent.click(screen.getByRole("button", { name: "Usuarios" }));
    expect(direccion).toBe("/admin/papelera?tipo=usuarios");
    expect(await screen.findByText("Elemento 14")).toBeInTheDocument();
    expect(screen.queryByText("Elemento 1")).toBeNull();
  });

  it("si la página ya no existe enseña la última, no un hueco", async () => {
    abrir("/admin/papelera?page=9");
    expect(paginaActual()).toBe("2");
    expect(await screen.findByText("Elemento 13")).toBeInTheDocument();
  });
});
