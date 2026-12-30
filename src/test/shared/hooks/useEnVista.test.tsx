import { act, render, screen } from "@testing-library/react";
import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from "vite-plus/test";

import { useEnVista } from "@/shared/hooks/useEnVista";

let avisar: (visibles: boolean[]) => void = () => {};
const desconectar = vi.fn();

beforeEach(() => {
  desconectar.mockReset();
  vi.stubGlobal(
    "IntersectionObserver",
    class {
      constructor(
        aviso: (
          entradas: Pick<IntersectionObserverEntry, "isIntersecting">[],
        ) => void,
      ) {
        avisar = (visibles) =>
          act(() =>
            aviso(visibles.map((isIntersecting) => ({ isIntersecting }))),
          );
      }
      observe = vi.fn();
      disconnect = desconectar;
    },
  );
});
afterEach(() => {
  vi.unstubAllGlobals();
});

const Puntos = () => {
  const [ref, enVista] = useEnVista();
  return <div ref={ref}>{enVista ? "late" : "quieto"}</div>;
};

describe("useEnVista", () => {
  it("empieza quieto, y sigue al elemento al entrar y al salir", () => {
    render(<Puntos />);
    expect(screen.getByText("quieto")).toBeInTheDocument();
    avisar([true]);
    expect(screen.getByText("late")).toBeInTheDocument();
    avisar([false]);
    expect(screen.getByText("quieto")).toBeInTheDocument();
  });

  it("si llegan varios avisos juntos, vale el último", () => {
    render(<Puntos />);
    avisar([false, true]);
    expect(screen.getByText("late")).toBeInTheDocument();
    avisar([true, false]);
    expect(screen.getByText("quieto")).toBeInTheDocument();
  });

  it("deja de observar al desmontarse", () => {
    const { unmount } = render(<Puntos />);
    expect(desconectar).not.toHaveBeenCalled();
    unmount();
    expect(desconectar).toHaveBeenCalledTimes(1);
  });
});
