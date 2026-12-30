import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vite-plus/test";

import ImageCarousel from "@/features/package/components/ImageCarousel";

const IMAGENES = ["playa", "hotel", "cena"].map((nombre) => ({
  id: nombre,
  nombre,
  url: `https://fotos.test/${nombre}.jpg`,
}));

const boton = (name: string) => screen.getByRole("button", { name });

describe("Ampliar una foto del carrusel", () => {
  it.each([
    ["con todas", [], 0],
    // El carrusel quita la rota y el visor no: contando las que quedan, se abría
    // la anterior a la pulsada.
    ["sin la primera, que no cargó", ["playa"], 1],
  ])("%s, dice cuál es en la lista completa", (_, rotas, indice) => {
    const ampliar = vi.fn();
    render(<ImageCarousel imagenes={IMAGENES} onRequestFullscreen={ampliar} />);
    for (const alt of rotas) {
      for (const foto of screen.queryAllByAltText(alt)) fireEvent.error(foto);
    }
    fireEvent.click(boton("Ver a pantalla completa"));
    expect(ampliar).toHaveBeenLastCalledWith(indice);

    fireEvent.click(screen.getAllByAltText("cena")[0]!);
    expect(ampliar).toHaveBeenLastCalledWith(2);
  });

  it("si la primera falla estando en la última, la que se ve es la segunda", () => {
    const ampliar = vi.fn();
    render(<ImageCarousel imagenes={IMAGENES} onRequestFullscreen={ampliar} />);
    fireEvent.click(boton("Imagen siguiente"));
    fireEvent.click(boton("Imagen siguiente"));
    fireEvent.click(boton("Ver a pantalla completa"));
    expect(ampliar).toHaveBeenLastCalledWith(2);

    for (const foto of screen.queryAllByAltText("playa")) fireEvent.error(foto);
    fireEvent.click(boton("Ver a pantalla completa"));
    expect(ampliar).toHaveBeenLastCalledWith(1);
  });
});
