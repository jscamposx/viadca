import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vite-plus/test";

/**
 * La costura que ningún otro archivo cubre: que la página entregue su
 * `FormProvider` y que los subformularios registrados lleguen a él.
 *
 * Si el envoltorio estuviera mal puesto, cada subformulario reventaría
 * en `useFormContext()` y ni el linter ni `tsc` ni el build lo verían.
 * Y es lo más cerca que se puede llegar del punto 9 del humo manual
 * —editar un paquete revisando el payload del PATCH— sin credenciales
 * de admin en este entorno.
 */

type Payload = Record<string, unknown>;
const actualizarPaquete = vi.fn<(id: string, payload: Payload) => unknown>();
const crearPaquete = vi.fn<(payload: Payload) => unknown>();

const PAQUETE = {
  id: "pkg-1",
  titulo: "Cancún todo incluido",
  origen: "Durango, México",
  origen_lat: 24.0277,
  origen_lng: -104.6532,
  fecha_inicio: "2027-01-10",
  fecha_fin: "2027-01-17",
  precio_total: "15999",
  descuento: null,
  destino: "Cancún, México",
  destino_lat: 21.16,
  destino_lng: -86.85,
  activo: true,
  esPublico: true,
  favorito: false,
  mayoristas: [],
  mayoristasIds: [],
  imagenes: [],
  hotel: null,
  destinos: [],
};

vi.mock("@/shared/api", () => ({
  default: {
    packages: {
      updatePaquete: (id: string, payload: Payload) =>
        actualizarPaquete(id, payload),
      createPaquete: (payload: Payload) => crearPaquete(payload),
    },
  },
}));

let errorAlCargar: string | null = null;
vi.mock("@/features/package", () => ({
  usePackage: () => ({
    paquete: errorAlCargar ? null : PAQUETE,
    loading: false,
    error: errorAlCargar,
  }),
}));

vi.mock("@/features/admin/hooks/useMayoristas", () => ({
  useMayoristas: () => ({
    mayoristas: [],
    loading: false,
    error: null,
    page: 1,
    limit: 6,
    totalPages: 1,
    totalItems: 0,
    goToPage: vi.fn(),
    search: "",
    setSearch: vi.fn(),
  }),
}));

vi.mock("@/features/admin/hooks/useNonAdminUsers", () => ({
  useNonAdminUsers: () => ({ usuarios: [], loading: false, error: null }),
}));

vi.mock("@/shared/services/cloudinaryService", () => ({
  default: { uploadImage: vi.fn() },
  cloudinaryService: { uploadImage: vi.fn() },
}));

vi.mock("@/shared/services/geocodingService", () => ({
  reverseGeocode: vi.fn(),
}));

const navegar = vi.fn();
vi.mock("react-router-dom", async () => ({
  ...(await vi.importActual("react-router-dom")),
  useNavigate: () => navegar,
  useParams: () => ({ id: "pkg-1" }),
}));

const { default: NewPackagePage } =
  await import("@/features/admin/pages/NewPackagePage");

const montar = (state?: unknown) =>
  render(
    <MemoryRouter initialEntries={[{ pathname: "/", state }]}>
      <NewPackagePage />
    </MemoryRouter>,
  );

const titulo = () =>
  screen.getByPlaceholderText("Ej. Maravillas de Kioto, Japón");

// Cada sección sale dos veces: la lista lateral y la de móvil. Las dos
// hacen lo mismo, así que vale la primera.
const seccion = (nombre: string) =>
  screen.getAllByRole("button", { name: new RegExp(nombre) })[0]!;

beforeEach(() => {
  vi.clearAllMocks();
  errorAlCargar = null;
  actualizarPaquete.mockResolvedValue({});
});

describe("NewPackagePage", () => {
  it("rellena los campos registrados con el paquete que se edita", () => {
    montar();
    expect(titulo()).toHaveValue("Cancún todo incluido");
    expect(
      screen.getByRole("heading", { name: "Editar Paquete" }),
    ).toBeVisible();
  });

  it("los subformularios de otras secciones también reciben el formulario", () => {
    montar();

    fireEvent.click(seccion("Precios"));

    // El total se reconstruye como precio final + descuento.
    expect(screen.getByPlaceholderText("20,000")).toHaveValue("15,999");
  });

  it("editar el título manda un PATCH con solo ese campo", async () => {
    montar();

    fireEvent.change(titulo(), { target: { value: "Cancún en oferta" } });
    // El botón de guardar solo sale en la última sección, así que se
    // envía el formulario, que es lo que ese botón hace.
    fireEvent.submit(titulo().closest("form")!);

    await waitFor(() => expect(actualizarPaquete).toHaveBeenCalledTimes(1));
    const [id, payload] = actualizarPaquete.mock.calls[0]!;
    expect(id).toBe("pkg-1");
    expect(payload.titulo).toBe("Cancún en oferta");
    expect(Object.keys(payload)).not.toContain("precio_total");
  });

  it("al guardar vuelve a la lista como estaba, con su página y sus filtros", async () => {
    montar({ busqueda: "?estado=activo&page=3" });
    fireEvent.change(titulo(), { target: { value: "Cancún en oferta" } });
    fireEvent.submit(titulo().closest("form")!);

    await waitFor(() => expect(navegar).toHaveBeenCalledTimes(1));
    expect(navegar.mock.lastCall?.[0]).toEqual({
      pathname: "/admin/paquetes",
      search: "?estado=activo&page=3",
    });
  });

  it("si el paquete no carga, hay por dónde salir", () => {
    errorAlCargar = "Error al cargar el paquete";
    montar();
    expect(screen.getByText(errorAlCargar)).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Ir a paquetes" })).toHaveAttribute(
      "href",
      "/admin/paquetes",
    );
  });

  it("marca el campo al salir de él, sin esperar al envío", async () => {
    montar();

    fireEvent.change(titulo(), { target: { value: "" } });
    fireEvent.blur(titulo());

    expect(
      await screen.findByText("El título no puede estar vacío"),
    ).toBeInTheDocument();
  });
});
