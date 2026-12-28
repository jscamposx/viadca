import { act, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from "vite-plus/test";

import { indexarPaquete } from "@/features/destinations/catalogoPaquetes";
import PackageResultsGrid from "@/features/destinations/components/PackageResultsGrid";
import { RecuerdosContext } from "@/shared/hooks/useRecordado";
import type { Recuerdos } from "@/shared/hooks/useRecordado";

const paquetes = (cuantos: number, prefijo = "p") =>
  Array.from({ length: cuantos }, (_, i) =>
    indexarPaquete({ codigoUrl: `${prefijo}${i}`, titulo: `Viaje ${i}` }, i),
  );

/** El centinela del final está a la vista. */
let aLaVista = false;
let avisar: () => void = () => {};

/** Como el de verdad: avisa al empezar a observar y luego solo si algo cambia. */
class ObservadorFalso {
  constructor(alCambiar: IntersectionObserverCallback) {
    this.avisar = () =>
      alCambiar(
        [{ isIntersecting: aLaVista } as IntersectionObserverEntry],
        this as unknown as IntersectionObserver,
      );
  }
  avisar: () => void;
  observe() {
    avisar = this.avisar;
    queueMicrotask(this.avisar);
  }
  disconnect() {}
}

const rejilla = (resultados = paquetes(40), recuerdos?: Recuerdos) => (
  <MemoryRouter>
    <RecuerdosContext.Provider value={recuerdos}>
      <PackageResultsGrid resultados={resultados} />
    </RecuerdosContext.Provider>
  </MemoryRouter>
);

const tarjetas = () => screen.getAllByRole("listitem").length;

/** Deja pasar los avisos pendientes del observador. */
const asentar = () =>
  act(() => new Promise<void>((listo) => setTimeout(listo)));

beforeEach(() => {
  aLaVista = false;
  vi.stubGlobal("IntersectionObserver", ObservadorFalso);
});

afterEach(() => vi.unstubAllGlobals());

describe("PackageResultsGrid", () => {
  it("empieza con un tramo y, al acercarse al final, saca otro", async () => {
    render(rejilla());
    await asentar();
    expect(tarjetas()).toBe(12);

    aLaVista = true;
    act(() => {
      avisar();
      aLaVista = false;
    });
    await asentar();
    expect(tarjetas()).toBe(24);
  });

  it("sigue sacando mientras el final siga a la vista", async () => {
    // En una pantalla alta un tramo no llega a tapar el centinela, y un
    // observador no vuelve a avisar si nada cambia: se quedaba en el segundo.
    aLaVista = true;
    render(rejilla());
    for (let i = 0; i < 4; i++) await asentar();
    expect(tarjetas()).toBe(40);
  });

  it("al volver salen de una vez las que ya se habían visto", () => {
    render(rejilla(paquetes(40), { tarjetas: 36 }));
    expect(tarjetas()).toBe(36);
  });

  it("otra búsqueda empieza de nuevo por el primer tramo", () => {
    const recuerdos: Recuerdos = { tarjetas: 36 };
    const { rerender } = render(rejilla(paquetes(40), recuerdos));
    rerender(rejilla(paquetes(30, "otra"), recuerdos));
    expect(tarjetas()).toBe(12);
    expect(recuerdos.tarjetas).toBe(12);
  });
});
