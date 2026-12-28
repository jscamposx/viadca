import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it, vi } from "vite-plus/test";
import AdminUsersPage from "@/features/admin/pages/AdminUsersPage";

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

let respuesta: {
  users: unknown[];
  error: string | null;
  totalPages?: number;
} = {
  users: [],
  error: null,
};
const goToPage = vi.fn<(pagina: number) => void>();

vi.mock("@/shared/hooks/useUsers", () => ({
  useUsers: () => ({
    users: respuesta.users,
    stats: null,
    loading: false,
    error: respuesta.error,
    page: 1,
    limit: 10,
    totalPages: respuesta.totalPages ?? 1,
    totalItems: respuesta.users.length,
    fetchUsers,
    fetchStats: vi.fn(),
    getUserById: vi.fn(),
    updateUserRole: vi.fn(),
    deleteUser: vi.fn(),
    refresh: vi.fn(),
    goToPage: (pagina: number) => goToPage(pagina),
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

const montar = (ruta = "/admin/usuarios") =>
  render(
    <MemoryRouter initialEntries={[ruta]}>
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

/**
 * El rol se filtra en el cliente, sobre la página cargada. Si en ella no hay
 * ninguno, la paginación es la única forma de llegar a los que haya en otra.
 */
describe("AdminUsersPage: una página sin coincidencias", () => {
  const uno = { id: "u1", correo: "ana@example.com", rol: "usuario" };

  it("conserva la paginación, y dice que es solo en esta página", () => {
    respuesta = { users: [uno], error: null, totalPages: 3 };
    montar("/admin/usuarios?rol=admin");
    expect(
      screen.getByText(/No hay usuarios con el rol "admin" en esta página\./),
    ).toBeTruthy();
    screen.getByRole("button", { name: "2" }).click();
    expect(goToPage).toHaveBeenCalledExactlyOnceWith(2);
  });

  it("control: si no hay más páginas, ni paginación ni la coletilla", () => {
    respuesta = { users: [uno], error: null };
    montar("/admin/usuarios?rol=admin");
    expect(
      screen.getByText(/No hay usuarios con el rol "admin"\./),
    ).toBeTruthy();
    expect(screen.queryByRole("navigation", { name: "Paginación" })).toBeNull();
  });
});

describe("AdminUsersPage: la insignia de verificacion", () => {
  /**
   * El par fondo/texto tiene que viajar junto.
   *
   * Esta insignia era el ultimo superviviente del barrido de contraste, y
   * sobrevivio por el constructo exacto que la regla 4.1 prohibe: el fondo
   * se elegia en un ternario **dentro de un template literal**, y el color
   * de texto (`text-white`) estaba en una clase suelta al lado. Un grep que
   * busca fondo y texto en la misma linea no lo veia.
   *
   * Medido contra el CSS del build: blanco sobre esos degradados daba
   * **1,92:1** en el arranque del amarillo y **2,28:1** en el verde; con los
   * tokens pareados da **7,78:1** y **7,31:1**, igual en los dos temas.
   *
   * Lo que fija esta prueba no es el numero, es que las dos clases salgan
   * del mismo ternario, que es lo que impide que vuelvan a separarse.
   */
  const conFiltro = (valor: string) => {
    respuesta = { users: [], error: null };
    montar(`/admin/usuarios?verificacion=${valor}`);
    // `getByText` devuelve el <span> interior del "Estado: "; la insignia
    // es su padre. Con `closest("span")` se cogia a si mismo, y entonces la
    // prueba del degradado pasaba en vacio.
    return screen.getByText(/^Estado:/).parentElement!;
  };

  it("pendiente lleva el par de aviso, y ningun blanco suelto", () => {
    const clases = conFiltro("pendiente").className;
    expect(clases).toContain("bg-warning-bg");
    expect(clases).toContain("text-warning-fg");
    expect(clases).not.toContain("text-white");
  });

  it("verificado lleva el par de exito", () => {
    const clases = conFiltro("verificado").className;
    expect(clases).toContain("bg-success-bg");
    expect(clases).toContain("text-success-fg");
    expect(clases).not.toContain("text-white");
  });

  it("y ya no hay degradado ni rampas crudas", () => {
    const clases = conFiltro("pendiente").className;
    expect(clases).not.toContain("bg-gradient");
    expect(clases).not.toMatch(/yellow|orange|green|emerald/);
  });
});
