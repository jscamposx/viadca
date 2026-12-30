import { act, fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from "vite-plus/test";

import HomePage from "@/features/home/pages/HomePage";

/**
 * Cuándo se montan las secciones de debajo del héroe, y cómo.
 *
 * Las dos formas importan: por tandas para no bloquear el primer gesto de
 * scroll, y de golpe cuando hay una posición a la que ir, porque hasta que no
 * están todas la página es más corta que ella.
 */
const rastro = vi.hoisted(() => ({ scroll: undefined as number | undefined }));

vi.mock("@/app/rastro", () => ({
  indiceActual: () => 3,
  scrollDe: (indice: number) => (indice === 3 ? rastro.scroll : undefined),
}));
vi.mock("@/app/layout/UnifiedNav", () => ({ default: () => null }));
vi.mock("@/features/home/components/Hero", () => ({ default: () => null }));
vi.mock("@/shared/hooks/useContactInfo", () => ({
  useContactInfo: () => ({ contactInfo: {}, loading: false }),
}));
vi.mock("@/features/home/components/SeccionesDeInicio", () => ({
  default: ({ deGolpe }: { deGolpe: boolean }) => (
    <p>secciones {deGolpe ? "de golpe" : "por tandas"}</p>
  ),
}));

let acercarse = () => {};

const abrir = () =>
  render(
    <MemoryRouter>
      <HomePage />
    </MemoryRouter>,
  );

type Aviso = (entradas: { isIntersecting: boolean }[]) => void;

beforeEach(() => {
  rastro.scroll = undefined;
  acercarse = () => {};
  vi.stubGlobal(
    "IntersectionObserver",
    class {
      aviso: Aviso;
      constructor(aviso: Aviso) {
        this.aviso = aviso;
      }
      observe = () => {
        acercarse = () => act(() => this.aviso([{ isIntersecting: true }]));
      };
      disconnect = vi.fn();
    },
  );
});
afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  window.location.hash = "";
});

describe("Secciones bajo el héroe", () => {
  it("con la página quieta no se montan", async () => {
    abrir();
    await act(async () => {});
    expect(screen.queryByText(/secciones/)).toBeNull();
  });

  it("con el primer gesto entran por tandas", async () => {
    abrir();
    fireEvent.wheel(window);
    expect(await screen.findByText("secciones por tandas")).toBeInTheDocument();
  });

  it("también al acercarse sin gesto", async () => {
    abrir();
    acercarse();
    expect(await screen.findByText("secciones por tandas")).toBeInTheDocument();
  });

  describe("en una segunda entrada, con el trozo ya en memoria", () => {
    beforeEach(async () => {
      const primera = abrir();
      fireEvent.wheel(window);
      await screen.findByText(/secciones/);
      primera.unmount();
      abrir();
      expect(screen.queryByText(/secciones/)).toBeNull();
    });

    it("una tecla las pone todas en el acto", () => {
      // Fin baja hasta donde llegue la página al acabar el manejador: entrando
      // por tandas se quedaba al final del héroe. Por eso aquí no se espera.
      fireEvent.keyDown(window, { key: "End" });
      expect(screen.getByText("secciones de golpe")).toBeInTheDocument();
    });

    it("los demás gestos siguen por tandas, y sin hacerse esperar", async () => {
      fireEvent.wheel(window);
      await act(async () => {});
      expect(screen.getByText("secciones por tandas")).toBeInTheDocument();
    });
  });

  it("si el trozo no llega se queda la portada, y otro gesto lo pide", async () => {
    let sinRed = true;
    vi.resetModules();
    vi.doMock("@/features/home/components/SeccionesDeInicio", () => {
      if (sinRed) throw new Error("sin red");
      return { default: () => <p>secciones a la segunda</p> };
    });
    const { default: OtraPortada } =
      await import("@/features/home/pages/HomePage");
    render(
      <MemoryRouter>
        <OtraPortada />
      </MemoryRouter>,
    );

    fireEvent.scroll(window);
    await act(() => vi.dynamicImportSettled());
    expect(screen.queryByText(/secciones/)).toBeNull();

    sinRed = false;
    fireEvent.scroll(window);
    expect(
      await screen.findByText("secciones a la segunda"),
    ).toBeInTheDocument();
  });

  it("al volver a una portada dejada a medias entran de golpe", async () => {
    rastro.scroll = 5200;
    abrir();
    expect(await screen.findByText("secciones de golpe")).toBeInTheDocument();
  });

  it.each([
    ["con un #ancla", () => (window.location.hash = "#logos")],
    [
      "con la página ya bajada",
      () => vi.spyOn(window, "scrollY", "get").mockReturnValue(300),
    ],
    [
      "sin `IntersectionObserver`",
      () => vi.stubGlobal("IntersectionObserver", undefined),
    ],
  ])("%s, también de golpe", async (_, preparar) => {
    preparar();
    abrir();
    expect(await screen.findByText("secciones de golpe")).toBeInTheDocument();
  });
});
