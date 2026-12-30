import { act, cleanup, render, screen } from "@testing-library/react";
import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from "vite-plus/test";

import RouteMapDeferred from "@/features/package/components/RouteMapDeferred";
import type { PaqueteDetallado } from "@/features/package/packageTypes";

const pedido = vi.hoisted(() => vi.fn());
vi.mock("@/features/package/components/RouteMap", () => {
  pedido();
  return { default: () => <p>mapa</p> };
});

const paquete = { titulo: "Caribe a tu ritmo" } as PaqueteDetallado;

let ratoLibre = () => {};
let mirar = (_aLaVista: boolean) => {};
const pedirRato = vi.fn((tarea: () => void) => {
  ratoLibre = tarea;
  return 7;
});
const cancelar = vi.fn();
const soltar = vi.fn();

beforeEach(() => {
  vi.stubGlobal("requestIdleCallback", pedirRato);
  vi.stubGlobal("cancelIdleCallback", cancelar);
  vi.stubGlobal(
    "IntersectionObserver",
    class {
      constructor(
        avisar: (
          entradas: Pick<IntersectionObserverEntry, "isIntersecting">[],
        ) => void,
      ) {
        mirar = (isIntersecting) => avisar([{ isIntersecting }]);
      }
      observe() {}
      disconnect = soltar;
    },
  );
});
afterEach(() => {
  cleanup();
  Reflect.deleteProperty(navigator, "connection");
  vi.clearAllMocks();
  vi.unstubAllGlobals();
});

describe("RouteMapDeferred", () => {
  it("al salir antes de tiempo no pide el mapa ni sigue mirando", () => {
    const { unmount } = render(<RouteMapDeferred paquete={paquete} />);

    unmount();

    expect(cancelar).toHaveBeenCalledWith(7);
    expect(soltar).toHaveBeenCalledOnce();
    expect(pedido).not.toHaveBeenCalled();
  });

  it("con una red lenta no se adelanta: espera a que se acerque", () => {
    Object.defineProperty(navigator, "connection", {
      configurable: true,
      value: { effectiveType: "3g" },
    });
    render(<RouteMapDeferred paquete={paquete} />);
    expect(pedirRato).not.toHaveBeenCalled();
  });

  it("pide el código en un rato libre y pone el mapa al acercarse", async () => {
    render(<RouteMapDeferred paquete={paquete} />);
    act(() => mirar(false));
    expect(pedido).not.toHaveBeenCalled();

    await act(async () => {
      ratoLibre();
      await vi.dynamicImportSettled();
    });
    expect(pedido).toHaveBeenCalledOnce();
    expect(screen.queryByText("mapa")).toBeNull();

    act(() => mirar(true));
    await act(async () => {});
    expect(screen.getByText("mapa")).toBeInTheDocument();
  });

  it("si su código no llega, lo dice en su hueco y no tumba la ficha", async () => {
    vi.resetModules();
    vi.doMock("@/features/package/components/RouteMap", () => {
      throw new Error("sin red");
    });
    const { default: SinMapa } =
      await import("@/features/package/components/RouteMapDeferred");
    render(
      <>
        <h1>Caribe</h1>
        <SinMapa paquete={paquete} />
      </>,
    );

    act(() => mirar(true));

    expect(await screen.findByText(/No se pudo cargar el mapa/)).toBeVisible();
    expect(screen.getByRole("heading", { name: "Caribe" })).toBeVisible();
  });
});
