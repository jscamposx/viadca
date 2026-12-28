import {
  act,
  fireEvent,
  render,
  renderHook,
  screen,
  waitFor,
} from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from "vite-plus/test";

import UnifiedNav from "@/app/layout/UnifiedNav";
import {
  useActiveSection,
  useScrollToSection,
} from "@/app/layout/useUnifiedNav";

vi.mock("@/app/AuthContext", () => ({
  useAuth: () => ({
    user: null,
    isAuthenticated: () => false,
    isAdmin: () => false,
    logout: vi.fn(),
  }),
}));

const panel = () => document.getElementById("nav-movil");

describe("Menú móvil", () => {
  beforeEach(() => {
    render(
      <MemoryRouter>
        <UnifiedNav />
      </MemoryRouter>,
    );
    fireEvent.click(screen.getByRole("button", { name: "Abrir menú" }));
  });

  it("cuelga de la cabecera", async () => {
    // Se coloca con `top-full`: fuera del `<header>` caería en otro sitio, y
    // jsdom no calcula CSS, así que esto es lo que se puede fijar aquí.
    await waitFor(() => expect(panel()).not.toBeNull());
    expect(screen.getByRole("banner")).toContainElement(panel());
  });

  it("se cierra al elegir un enlace", async () => {
    await waitFor(() => expect(panel()).not.toBeNull());
    fireEvent.click(panel()!.querySelector("a")!);
    expect(panel()).toBeNull();
  });
});

/**
 * La cabecera se encoge al bajar. Su alto ya no se sigue en un estado: se lee
 * en el momento, y estas dos fijan que se lee **el de ahora**.
 */
describe("Secciones sin `scroll-margin-top`", () => {
  const secciones = [
    { id: "reservas", label: "Reservas" },
    { id: "pagos", label: "Pagos" },
  ];
  const cabecera = { current: document.createElement("header") };
  const alto = (px: number) =>
    Object.defineProperty(cabecera.current, "offsetHeight", {
      configurable: true,
      value: px,
    });
  const seccion = (id: string, top: number) => {
    document.getElementById(id)?.remove();
    const el = document.createElement("section");
    el.id = id;
    el.getBoundingClientRect = () => ({ top }) as DOMRect;
    document.body.append(el);
  };

  beforeEach(() => {
    seccion("reservas", -300);
    seccion("pagos", 85);
  });
  afterEach(() => {
    document.body.replaceChildren();
    vi.restoreAllMocks();
  });

  it("la sección activa cuenta con el alto actual", async () => {
    alto(57);
    const { result } = renderHook(() => useActiveSection(secciones, cabecera));
    expect(result.current).toBe("reservas");

    alto(65);
    act(() => {
      window.dispatchEvent(new Event("scroll"));
    });
    await waitFor(() => expect(result.current).toBe("pagos"));
  });

  it("al cambiar de ancho se relee el margen de cada sección", async () => {
    // Las de las preguntas llevan `scroll-mt-24 sm:scroll-mt-28`. Con el margen
    // de antes de girar el teléfono, el menú marcaba la sección anterior.
    let margen = "96px";
    vi.spyOn(window, "getComputedStyle").mockImplementation(
      () => ({ scrollMarginTop: margen }) as CSSStyleDeclaration,
    );
    seccion("pagos", 112);
    const { result } = renderHook(() => useActiveSection(secciones, cabecera));
    expect(result.current).toBe("reservas");

    margen = "112px";
    act(() => {
      window.dispatchEvent(new Event("resize"));
    });
    await waitFor(() => expect(result.current).toBe("pagos"));
  });

  it("ir a una sección la deja justo debajo", () => {
    const irA = vi.spyOn(window, "scrollTo").mockImplementation(() => {});
    const { result } = renderHook(() => useScrollToSection(cabecera));
    alto(57);
    result.current("pagos");
    expect(irA).toHaveBeenCalledWith(
      expect.objectContaining({ top: 85 - 57 - 24 }),
    );
  });
});
