import { fireEvent, render, screen, within } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vite-plus/test";
import AdminPackagesPage from "@/features/admin/pages/AdminPackagesPage";

/**
 * Prueba de humo de la pagina ya descompuesta.
 *
 * No busca cobertura: busca el unico fallo que una extraccion mecanica de
 * 1.400 lineas de JSX produce de verdad, que es una referencia que se
 * quedo apuntando a un identificador de la pagina vieja. Eso no lo ve ni
 * el linter ni `tsc` ni el build, solo el render.
 *
 * El panel de admin no se puede abrir a mano en este entorno (no hay
 * credenciales), asi que esto es lo unico que lo ejercita.
 */

const refetch = vi.fn().mockResolvedValue(undefined);
const registrarLlamadaPaquetes =
  vi.fn<
    (
      _page?: number,
      _limit?: number,
      _controlled?: { search?: string; filters?: Record<string, unknown> },
    ) => void
  >();

const PAQUETES = [
  {
    id: "p1",
    titulo: "Cancún todo incluido",
    activo: true,
    favorito: false,
    moneda: "MXN",
    precio_total: "15999.00",
    personas: 2,
    url: "cancun-todo-incluido",
    primera_imagen: null,
    mayoristas: [{ id: "m1", nombre: "Mayorista Uno" }],
  },
  {
    id: "p2",
    titulo: "Europa clásica",
    activo: false,
    favorito: true,
    moneda: "USD",
    precio_total: "3200.00",
    personas: 1,
    url: "europa-clasica",
    primera_imagen: null,
    mayoristas: [],
  },
];

vi.mock("@/features/package", () => ({
  usePaginatedPackages: (
    page?: number,
    limit?: number,
    controlled?: { search?: string; filters?: Record<string, unknown> },
  ) => {
    registrarLlamadaPaquetes(page, limit, controlled);
    return {
      paquetes: PAQUETES,
      setPaquetes: vi.fn(),
      loading: false,
      error: null,
      page: 1,
      limit: 9,
      totalPages: 1,
      totalItems: 2,
      goToPage: vi.fn(),
      refetch,
      setSearch: vi.fn(),
      filters: controlled?.filters ?? {},
      setFilters: vi.fn(),
    };
  },
}));

vi.mock("@/features/admin/hooks/useAllMayoristas", () => ({
  useAllMayoristas: () => ({
    mayoristas: [
      {
        id: "m1",
        nombre: "Mayorista Uno",
        clave: "M1",
        tipo_producto: "Circuito",
      },
      {
        id: "m2",
        nombre: "Mayorista Dos",
        clave: "M2",
        tipo_producto: "Hotel",
      },
    ],
    loading: false,
  }),
}));

vi.mock("@/features/admin/hooks/useAdminStats", () => ({
  usePaquetesStats: () => ({
    stats: { total: 2, activos: 1, inactivos: 1 },
    statsLoading: false,
  }),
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

const montar = (ruta = "/admin/paquetes") =>
  render(
    <MemoryRouter initialEntries={[ruta]}>
      <AdminPackagesPage />
    </MemoryRouter>,
  );

describe("AdminPackagesPage", () => {
  beforeEach(() => vi.clearAllMocks());

  it("pinta una tarjeta por paquete", () => {
    montar();
    expect(screen.getByText("Cancún todo incluido")).toBeInTheDocument();
    expect(screen.getByText("Europa clásica")).toBeInTheDocument();
  });

  it("el filtro de precio deja fuera lo que no entra en el rango", () => {
    montar("/admin/paquetes?precioMin=10000");
    expect(screen.getByText("Cancún todo incluido")).toBeInTheDocument();
    expect(screen.queryByText("Europa clásica")).not.toBeInTheDocument();
  });

  it("sin resultados enseña los filtros aplicados, no un vacio mudo", () => {
    montar("/admin/paquetes?precioMin=999999");
    expect(screen.getByText("No se encontraron paquetes")).toBeInTheDocument();
    expect(screen.getByText(/Precio:/)).toBeInTheDocument();
  });

  it("ordenar manda sortBy y sortOrder al backend, y cicla ASC -> DESC", () => {
    montar();

    const rapidos = screen.getByRole("region", { name: /Filtros Rápidos/i });
    fireEvent.click(within(rapidos).getByRole("button", { name: /Precio/ }));
    expect(registrarLlamadaPaquetes.mock.lastCall?.[2]?.filters).toMatchObject({
      sortBy: "precio_total",
      sortOrder: "ASC",
    });

    fireEvent.click(within(rapidos).getByRole("button", { name: /Precio/ }));
    expect(registrarLlamadaPaquetes.mock.lastCall?.[2]?.filters).toMatchObject({
      sortBy: "precio_total",
      sortOrder: "DESC",
    });
  });

  it("el estado traduce a `activo` booleano para el backend", () => {
    montar();

    fireEvent.click(screen.getByRole("button", { name: "Paquetes inactivos" }));
    expect(registrarLlamadaPaquetes.mock.lastCall?.[2]?.filters).toMatchObject({
      activo: false,
    });
  });

  it("el mayorista viaja por nombre, no por id", () => {
    montar();

    const chips = screen.getAllByRole("button", { name: /Mayorista Dos/ });
    fireEvent.click(chips[0]!);
    expect(registrarLlamadaPaquetes.mock.lastCall?.[2]?.filters).toMatchObject({
      mayorista: "Mayorista Dos",
    });
  });
});
