import { fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from "vite-plus/test";

import PackageTopBar from "@/features/package/components/PackageTopBar";
import type { PaqueteDetallado } from "@/features/package/packageTypes";

let posicion = 0;
const compartir = vi.fn();
const marcar = vi.fn();

const abrir = (destinos: PaqueteDetallado["destinos"] = []) =>
  render(
    <MemoryRouter>
      <PackageTopBar
        paquete={{ destinos }}
        isLiked={false}
        onFavorito={marcar}
        onCompartir={compartir}
      />
    </MemoryRouter>,
  );
const destino = () => screen.getByLabelText("Destino del paquete");
const bajarA = (y: number) => {
  posicion = y;
  fireEvent.scroll(window);
};

beforeEach(() => {
  posicion = 0;
  compartir.mockReset();
  marcar.mockReset();
  vi.spyOn(window, "scrollY", "get").mockImplementation(() => posicion);
});
afterEach(() => {
  vi.restoreAllMocks();
});

describe("PackageTopBar", () => {
  it("es transparente hasta que se bajan 100 px, y vuelve a serlo al subir", () => {
    const { container } = abrir();
    const barra = container.firstElementChild;
    bajarA(100);
    expect(barra).toHaveClass("bg-transparent");
    bajarA(101);
    expect(barra).not.toHaveClass("bg-transparent");
    expect(barra).toHaveClass("backdrop-blur-xl");
    bajarA(0);
    expect(barra).toHaveClass("bg-transparent");
  });

  it("nombra el destino, o cuántos hay si son varios", () => {
    const { unmount } = abrir([{ ciudad: "Cancún" }]);
    expect(destino()).toHaveTextContent("Cancún");
    unmount();
    const dos = abrir([{ ciudad: "París" }, { ciudad: "Roma" }]);
    expect(destino()).toHaveTextContent("2 destinos");
    dos.unmount();
    abrir();
    expect(destino()).toHaveTextContent("Destino");
  });

  it.each([
    ["favorito", "Agregar a favoritos", marcar],
    ["compartir", "Compartir paquete", compartir],
  ])("el botón de %s avisa a la página", (_, name, aviso) => {
    abrir();
    fireEvent.click(screen.getByRole("button", { name }));
    expect(aviso).toHaveBeenCalledOnce();
  });
});
