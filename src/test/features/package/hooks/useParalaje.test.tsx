import { fireEvent, render, screen } from "@testing-library/react";
import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from "vite-plus/test";

import { useParalaje } from "@/features/package/hooks/useParalaje";

let posicion = 0;
const renders = vi.fn();

const Portada = ({ activo = true }: { activo?: boolean }) => {
  renders();
  return <div ref={useParalaje(0.2, activo)} data-testid="portada" />;
};

const desplazamiento = () => screen.getByTestId("portada").style.transform;
const bajarA = (y: number) => {
  posicion = y;
  fireEvent.scroll(window);
};

beforeEach(() => {
  posicion = 0;
  renders.mockReset();
  vi.useFakeTimers();
  vi.spyOn(window, "scrollY", "get").mockImplementation(() => posicion);
});
afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
});

describe("useParalaje", () => {
  it("mueve el elemento esa fracción, sin volver a calcular el componente", () => {
    render(<Portada />);
    bajarA(300);
    expect(desplazamiento()).toBe("translateY(60px)");
    bajarA(50);
    expect(desplazamiento()).toBe("translateY(10px)");
    expect(renders).toHaveBeenCalledTimes(1);
  });

  it("si aparece a media página, se coloca en el fotograma siguiente", () => {
    posicion = 500;
    render(<Portada />);
    expect(desplazamiento()).toBe("");
    vi.advanceTimersToNextFrame();
    expect(desplazamiento()).toBe("translateY(100px)");
  });

  it("apagado no lo mueve", () => {
    render(<Portada activo={false} />);
    bajarA(300);
    vi.advanceTimersToNextFrame();
    expect(desplazamiento()).toBe("");
  });

  it("al apagarse lo devuelve a su sitio y deja de escuchar", () => {
    const { rerender } = render(<Portada />);
    bajarA(300);
    rerender(<Portada activo={false} />);
    expect(desplazamiento()).toBe("");
    bajarA(400);
    expect(desplazamiento()).toBe("");
  });
});
