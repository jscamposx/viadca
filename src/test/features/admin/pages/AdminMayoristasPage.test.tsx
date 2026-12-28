import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter, Route, Routes, useLocation } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vite-plus/test";

import AdminMayoristasPage from "@/features/admin/pages/AdminMayoristasPage";
import NewMayoristaPage from "@/features/admin/pages/NewMayoristaPage";

/**
 * La lista tiene que seguir donde estaba al volver de editar: en su página, con
 * sus filtros y su orden. Van los ganchos de verdad y solo se simula la API,
 * que es lo que no hay en este entorno.
 */

const MAYORISTA = {
  id: "m7",
  nombre: "Hoteles del Norte",
  clave: "HN",
  tipo_producto: "Hotel",
};

const pedirPagina = vi.fn<(pagina: number, busqueda?: string) => void>();
const guardar = vi.fn();
let totalPages = 3;

vi.mock("@/shared/api", () => ({
  default: {
    mayoristas: {
      getMayoristas: (pagina: number, _limite: number, busqueda?: string) => {
        pedirPagina(pagina, busqueda);
        return Promise.resolve({
          data: {
            data:
              pagina > totalPages
                ? []
                : [MAYORISTA, { ...MAYORISTA, id: "m8", nombre: "Zafiro" }],
            pagination: { totalItems: totalPages * 6, totalPages },
          },
        });
      },
      deleteMayorista: () => {
        totalPages -= 1;
        return Promise.resolve({ data: MAYORISTA });
      },
      getMayoristaById: () => Promise.resolve({ data: MAYORISTA }),
      updateMayorista: (...args: unknown[]) => {
        guardar(...args);
        return Promise.resolve({ data: MAYORISTA });
      },
    },
  },
}));

const notify = {
  info: vi.fn(),
  success: vi.fn(),
  error: vi.fn(),
  warning: vi.fn(),
  loading: vi.fn(),
  operation: (accion: () => Promise<unknown>) => accion(),
  updateLoadingNotification: vi.fn(),
};
vi.mock("@/features/admin/hooks/useNotifications", () => ({
  useNotifications: () => ({ notify }),
}));

let direccion = "";
const Sonda = () => {
  const { pathname, search } = useLocation();
  direccion = pathname + search;
  return null;
};

// Sin transiciones porque en la app la dirección le llega a la página así, en un
// render urgente, y es ahí donde la búsqueda va un paso por detrás.
const abrir = async (ruta: string, titulo = MAYORISTA.nombre) => {
  render(
    <QueryClientProvider client={new QueryClient()}>
      <MemoryRouter initialEntries={[ruta]} useTransitions={false}>
        <Sonda />
        <Routes>
          <Route path="/admin/mayoristas" element={<AdminMayoristasPage />} />
          <Route
            path="/admin/mayoristas/editar/:id"
            element={<NewMayoristaPage />}
          />
        </Routes>
      </MemoryRouter>
    </QueryClientProvider>,
  );
  await screen.findByRole("heading", { name: titulo });
};

const nombres = () =>
  screen
    .getAllByRole("heading", { level: 3 })
    .map((titulo) => titulo.textContent);

beforeEach(() => {
  vi.clearAllMocks();
  totalPages = 3;
});

describe("AdminMayoristasPage", () => {
  it("abre la página que dice la dirección, y cambiar de página la escribe", async () => {
    await abrir("/admin/mayoristas?page=3");
    expect(pedirPagina.mock.calls).toEqual([[3, ""]]);

    fireEvent.click(screen.getByRole("button", { name: "2" }));
    expect(direccion).toBe("/admin/mayoristas?page=2");
    expect(pedirPagina.mock.lastCall).toEqual([2, ""]);
  });

  it("el filtro rápido mira la página en la que se está", async () => {
    await abrir("/admin/mayoristas?page=3");
    fireEvent.click(screen.getByRole("button", { name: "Mostrar solo Hotel" }));
    expect(direccion).toBe("/admin/mayoristas?page=3&producto=Hotel");
    fireEvent.click(screen.getByRole("button", { name: "Quitar filtro" }));
    expect(direccion).toBe("/admin/mayoristas?page=3");
  });

  it("si al borrar desaparece la última página, pasa a la anterior", async () => {
    await abrir("/admin/mayoristas?page=3");
    fireEvent.click(screen.getAllByRole("button", { name: /Eliminar/ })[0]!);
    fireEvent.click(screen.getByRole("button", { name: "Mover a papelera" }));
    await waitFor(() => expect(direccion).toBe("/admin/mayoristas?page=2"));
    await screen.findByRole("heading", { name: MAYORISTA.nombre });
  });

  it.each(["tipo", "producto"])(
    "sin ninguno del %s elegido, conserva la paginación",
    async (filtro) => {
      await abrir(
        `/admin/mayoristas?${filtro}=Crucero&page=3`,
        "No se encontraron mayoristas",
      );
      expect(
        screen.getByText(/del tipo "Crucero" en esta página\./),
      ).toBeTruthy();
      fireEvent.click(screen.getByRole("button", { name: "2" }));
      expect(direccion).toBe(`/admin/mayoristas?${filtro}=Crucero&page=2`);
    },
  );

  it("buscar desde la 3 no pide antes la 1 de lo que había", async () => {
    await abrir("/admin/mayoristas?page=3");
    fireEvent.change(screen.getByPlaceholderText(/Buscar por nombre/), {
      target: { value: "norte" },
    });
    expect(direccion).toBe("/admin/mayoristas?q=norte");
    expect(pedirPagina.mock.calls).toEqual([
      [3, ""],
      [1, "norte"],
    ]);
  });

  it("el orden también va en la dirección, y no cambia de página", async () => {
    await abrir("/admin/mayoristas?sentido=desc&page=3");
    expect(nombres()).toEqual(["Zafiro", MAYORISTA.nombre]);

    fireEvent.click(screen.getAllByRole("button", { name: "Ordenar" })[0]!);
    fireEvent.click(screen.getByRole("button", { name: /Nombre/ }));
    expect(direccion).toBe("/admin/mayoristas?page=3");
    expect(nombres()).toEqual([MAYORISTA.nombre, "Zafiro"]);
  });

  it("al guardar una edición vuelve a la lista como estaba", async () => {
    await abrir("/admin/mayoristas?producto=Hotel&page=3");
    fireEvent.click(screen.getAllByRole("link", { name: "Editar" })[0]!);

    const nombre = await screen.findByDisplayValue(MAYORISTA.nombre);
    fireEvent.change(nombre, { target: { value: "Hoteles del Sur" } });
    fireEvent.submit(nombre.closest("form")!);

    await waitFor(() =>
      expect(direccion).toBe("/admin/mayoristas?producto=Hotel&page=3"),
    );
    expect(guardar).toHaveBeenCalledExactlyOnceWith("m7", {
      nombre: "Hoteles del Sur",
      tipo_producto: "Hotel",
    });
  });
});
