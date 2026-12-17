import { fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vite-plus/test";
import AdminNav from "@/features/admin/components/AdminNav";

vi.mock("@/app/AuthContext", () => ({
  useAuth: () => ({
    user: {
      id: "u1",
      rol: "admin",
      usuario: "admin",
      nombre_completo: "Admin Viadca",
    },
    logout: vi.fn().mockResolvedValue(undefined),
  }),
}));

describe("AdminNav", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it("con el sidebar expandido, el selector de tema abre hacia arriba", () => {
    render(
      <MemoryRouter>
        <AdminNav isOpen={true} setIsOpen={vi.fn()} />
      </MemoryRouter>,
    );

    fireEvent.click(screen.getByRole("button", { name: "Tema y color" }));
    const menu = screen.getByRole("menu");
    expect(menu).toHaveClass("bottom-full", "left-0", "origin-bottom-left");
  });

  it("con el sidebar colapsado, el selector de tema sigue accesible y abre a la derecha", () => {
    render(
      <MemoryRouter>
        <AdminNav isOpen={false} setIsOpen={vi.fn()} />
      </MemoryRouter>,
    );

    fireEvent.click(screen.getByRole("button", { name: "Tema y color" }));
    const menu = screen.getByRole("menu");
    expect(menu).toHaveClass("left-full", "bottom-0", "origin-bottom-left");
  });
});
