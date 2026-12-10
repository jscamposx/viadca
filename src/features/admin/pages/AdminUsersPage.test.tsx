import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it, vi } from "vitest";
import AdminUsersPage from "./AdminUsersPage";

/**
 * Que `/admin/usuarios` enseñe el error de carga.
 *
 * `useUsers` siempre devolvió `error` y la página no lo pintaba: si la
 * petición fallaba, el administrador leía el estado vacío ("no hay
 * usuarios") en vez de un aviso. La razón escrita de no arreglarlo era que
 * no se podía verificar a ojo sin credenciales, y eso es cierto para el
 * navegador — pero no para esto: montar la página con el hook simulado es
 * lo que ya hace la prueba de `AdminPackagesPage`.
 *
 * El control importa tanto como el caso: sin él, la primera prueba pasaría
 * igual si el aviso saliera **siempre**, que sería peor que no tenerlo.
 */

const fetchUsers = vi.fn().mockResolvedValue(undefined);

let respuesta: { users: unknown[]; error: string | null } = {
  users: [],
  error: null,
};

vi.mock("@/shared/hooks/useUsers", () => ({
  useUsers: () => ({
    users: respuesta.users,
    stats: null,
    loading: false,
    error: respuesta.error,
    page: 1,
    limit: 10,
    totalPages: 1,
    totalItems: respuesta.users.length,
    fetchUsers,
    fetchStats: vi.fn(),
    getUserById: vi.fn(),
    updateUserRole: vi.fn(),
    deleteUser: vi.fn(),
    refresh: vi.fn(),
    goToPage: vi.fn(),
    nextPage: vi.fn(),
    prevPage: vi.fn(),
    setItemsPerPage: vi.fn(),
    search: "",
    setSearch: vi.fn(),
    isInitialized: true,
  }),
}));

vi.mock("@/app/AuthContext", () => ({
  useAuth: () => ({ user: { id: "u0", rol: "admin" } }),
}));

vi.mock("@/features/admin/hooks/useNotifications", () => ({
  useNotifications: () => ({
    notify: {
      info: vi.fn(),
      success: vi.fn(),
      error: vi.fn(),
      warning: vi.fn(),
      loading: vi.fn(),
      operation: vi.fn(),
      updateLoadingNotification: vi.fn(),
    },
  }),
}));

const montar = () =>
  render(
    <MemoryRouter initialEntries={["/admin/usuarios"]}>
      <AdminUsersPage />
    </MemoryRouter>,
  );

describe("AdminUsersPage: el error de carga", () => {
  it("si la peticion falla, enseña el aviso y no el estado vacio", () => {
    respuesta = { users: [], error: "Error al cargar usuarios" };
    montar();
    expect(screen.getByText("Error al cargar los usuarios")).toBeTruthy();
    expect(screen.getByText("Error al cargar usuarios")).toBeTruthy();
    // Lo que hacia antes: el estado vacio, que miente sobre lo que paso.
    expect(screen.queryByText(/no hay usuarios/i)).toBeNull();
  });

  it("ofrece reintentar, y reintenta con la consulta, no recargando", () => {
    respuesta = { users: [], error: "Error al cargar usuarios" };
    montar();
    screen.getByRole("button", { name: "Intentar de nuevo" }).click();
    expect(fetchUsers).toHaveBeenCalledTimes(1);
  });

  it("control: sin error no sale aviso y la lista se pinta", async () => {
    respuesta = {
      users: [
        {
          id: "u1",
          correo: "ana@example.com",
          rol: "usuario",
          email_verificado: true,
        },
      ],
      error: null,
    };
    montar();
    expect(screen.queryByText("Error al cargar los usuarios")).toBeNull();
    // `UserCard` es `lazy`, asi que no esta en el DOM de forma sincronica:
    // hay que esperarlo. De paso queda fijado que la tarjeta **no pinta
    // ningun nombre** —solo correo, rol, verificacion y fechas—, que es lo
    // que hizo fallar la primera version de esta prueba.
    expect(await screen.findByText("ana@example.com")).toBeTruthy();
  });
});
