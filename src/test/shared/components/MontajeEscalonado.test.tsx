import { StrictMode, useEffect, type ReactNode } from "react";
import { act, fireEvent, render, screen } from "@testing-library/react";
import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from "vite-plus/test";

import MontajeEscalonado from "@/shared/components/MontajeEscalonado";

const montajes = vi.fn<(n: number) => void>();

const Hijo = ({ n }: { n: number }) => {
  useEffect(() => {
    montajes(n);
  }, [n]);
  return <li>{n}</li>;
};

const lista = (cuantos: number, tanda?: number) => (
  <MontajeEscalonado tanda={tanda}>
    {Array.from({ length: cuantos }, (_, n) => (
      <Hijo key={n} n={n} />
    ))}
  </MontajeEscalonado>
);

const puestos = () => screen.queryAllByRole("listitem").length;

/** Un fotograma pintado y la tarea que va detrás. */
const fotograma = () =>
  act(() => {
    vi.advanceTimersToNextFrame();
    vi.advanceTimersByTime(1);
  });

const pasan = (ms: number) => {
  act(() => {
    vi.advanceTimersByTime(ms);
  });
};

beforeEach(() => {
  montajes.mockReset();
  vi.useFakeTimers();
});
afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

describe("MontajeEscalonado", () => {
  it("pone uno de entrada y otro en cada fotograma", () => {
    render(lista(3));
    expect(puestos()).toBe(1);
    fotograma();
    expect(puestos()).toBe(2);
    fotograma();
    expect(puestos()).toBe(3);
  });

  it("al acabar no deja nada pendiente, y cada hijo se montó una vez", () => {
    render(lista(3));
    for (let i = 0; i < 5; i++) fotograma();
    expect(vi.getTimerCount()).toBe(0);
    expect(montajes.mock.calls).toEqual([[0], [1], [2]]);
  });

  it("respeta el tamaño de la tanda", () => {
    render(lista(9, 4));
    expect(puestos()).toBe(4);
    fotograma();
    expect(puestos()).toBe(8);
    fotograma();
    expect(puestos()).toBe(9);
  });

  it("con `Infinity` entran todos en el primer commit", () => {
    render(lista(9, Infinity));
    expect(puestos()).toBe(9);
    expect(vi.getTimerCount()).toBe(0);
  });

  it("si luego llegan más hijos, también entran", () => {
    // Las reseñas empiezan con una de respaldo y crecen al llegar los datos.
    const { rerender } = render(lista(1, 4));
    expect(puestos()).toBe(1);
    rerender(lista(6, 4));
    expect(puestos()).toBe(4);
    fotograma();
    expect(puestos()).toBe(6);
  });

  it("al acabar, uno que llega en medio no desmonta al último", () => {
    const conUnoEnMedio = (medio: ReactNode) => (
      <MontajeEscalonado>
        <Hijo n={0} />
        {medio}
        <Hijo n={2} />
      </MontajeEscalonado>
    );
    const { rerender } = render(conUnoEnMedio(null));
    fotograma();
    const ultimo = screen.getByText("2");
    rerender(conUnoEnMedio(<Hijo n={1} />));
    expect(puestos()).toBe(3);
    expect(screen.getByText("2")).toBe(ultimo);
  });

  it("una tecla pone los que faltan en el acto", () => {
    // Fin baja hasta donde llegue la página al acabar el manejador.
    render(lista(9));
    fireEvent.keyDown(window, { key: "End" });
    expect(puestos()).toBe(9);
    expect(vi.getTimerCount()).toBe(0);
  });

  it("en una pestaña de fondo, sin fotogramas, acaba igualmente", () => {
    vi.stubGlobal("requestAnimationFrame", () => 0);
    render(lista(9));
    pasan(1000);
    expect(puestos()).toBe(1);
    pasan(1000);
    expect(puestos()).toBe(9);
  });

  it("si la pestaña se esconde a medias, sigue por tandas al volver", () => {
    const pedidos: FrameRequestCallback[] = [];
    vi.stubGlobal("requestAnimationFrame", (cb: FrameRequestCallback) =>
      pedidos.push(cb),
    );
    const pintar = () => {
      act(() => {
        for (const cb of pedidos.splice(0)) cb(0);
        vi.advanceTimersByTime(1);
      });
    };
    render(lista(9));
    pintar();
    expect(puestos()).toBe(2);
    pasan(60_000);
    expect(puestos()).toBe(2);
    pintar();
    expect(puestos()).toBe(3);
  });

  it("desmontado a medias no deja un fotograma pedido", () => {
    const { unmount } = render(lista(5));
    fotograma();
    unmount();
    expect(vi.getTimerCount()).toBe(0);
  });

  it("bajo StrictMode avanza igual, de uno en uno", () => {
    render(<StrictMode>{lista(3)}</StrictMode>);
    expect(puestos()).toBe(1);
    fotograma();
    expect(puestos()).toBe(2);
    fotograma();
    expect(puestos()).toBe(3);
  });
});

describe("MontajeEscalonado dentro de otro", () => {
  const anidado = (dentro: ReactNode) => (
    <MontajeEscalonado>
      <ul>{dentro}</ul>
      <Hijo n={10} />
      <Hijo n={11} />
    </MontajeEscalonado>
  );
  const orden = () => montajes.mock.calls.flat();

  it("entra todo en el orden del documento, de uno en uno", () => {
    render(anidado(lista(3)));
    expect(orden()).toEqual([0]);
    for (const n of [1, 2, 10, 11]) {
      fotograma();
      expect(orden().at(-1)).toBe(n);
    }
    expect(orden()).toEqual([0, 1, 2, 10, 11]);
    expect(vi.getTimerCount()).toBe(0);
  });

  it("si el de dentro ya está completo, el de fuera no espera", () => {
    render(anidado(lista(3, Infinity)));
    fotograma();
    expect(orden()).toEqual([0, 1, 2, 10]);
  });

  it("si el de dentro desaparece a medias, el de fuera sigue", () => {
    const { rerender } = render(anidado(lista(5)));
    fotograma();
    rerender(anidado(null));
    fotograma();
    fotograma();
    expect(orden()).toEqual([0, 1, 10, 11]);
  });

  it("si al de dentro le llegan hijos al final, también entran", () => {
    const { rerender } = render(anidado(lista(1)));
    fotograma();
    fotograma();
    rerender(anidado(lista(3)));
    fotograma();
    fotograma();
    expect(orden()).toEqual([0, 10, 11, 1, 2]);
  });

  it("una tecla los pone todos, los de dentro y los de fuera", () => {
    render(anidado(lista(5)));
    fireEvent.keyDown(window, { key: "End" });
    expect(orden()).toHaveLength(7);
    expect(vi.getTimerCount()).toBe(0);
  });

  it("con tres niveles, el de fuera espera también al más interior", () => {
    // El de en medio ya tiene puestos los suyos cuando el de dentro sigue a medias.
    render(
      <MontajeEscalonado>
        <MontajeEscalonado>
          <ul>{lista(3)}</ul>
        </MontajeEscalonado>
        <Hijo n={3} />
      </MontajeEscalonado>,
    );
    for (let i = 0; i < 5; i++) fotograma();
    expect(montajes.mock.calls).toEqual([[0], [1], [2], [3]]);
  });

  it("bajo StrictMode también respeta el orden", () => {
    render(<StrictMode>{anidado(lista(2))}</StrictMode>);
    fotograma();
    expect(screen.queryByText("10")).not.toBeInTheDocument();
    fotograma();
    expect(screen.getByText("10")).toBeInTheDocument();
    expect(screen.queryByText("11")).not.toBeInTheDocument();
  });
});
