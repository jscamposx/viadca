import { act, fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vite-plus/test";

import ScrollTopButton from "@/app/layout/ScrollTopButton";
import SkipLink from "@/app/SkipLink";

let posicion = 0;
const irA = vi.fn();

const bajarA = (y: number) => {
  posicion = y;
  act(() => {
    window.dispatchEvent(new Event("scroll"));
  });
};

const boton = () =>
  screen.queryByRole("button", { name: "Subir al inicio de la página" });

beforeEach(() => {
  posicion = 0;
  irA.mockReset();
  vi.spyOn(window, "scrollTo").mockImplementation(irA);
  vi.spyOn(window, "scrollY", "get").mockImplementation(() => posicion);
  render(
    <MemoryRouter>
      <SkipLink />
      <ScrollTopButton />
    </MemoryRouter>,
  );
});

describe("ScrollTopButton", () => {
  it("solo existe después de bajar, y se va al subir", () => {
    expect(boton()).toBeNull();
    bajarA(401);
    expect(boton()).toBeInTheDocument();
    bajarA(0);
    expect(boton()).toBeNull();
  });

  it("lleva arriba del todo", () => {
    bajarA(1200);
    fireEvent.click(boton()!, { detail: 1 });
    expect(irA).toHaveBeenCalledWith(expect.objectContaining({ top: 0 }));
  });

  it("con teclado el foco sube también; con el ratón no se mueve", () => {
    const salto = screen.getByText("Saltar al contenido");
    bajarA(1200);
    fireEvent.click(boton()!, { detail: 1 });
    expect(salto).not.toHaveFocus();
    fireEvent.click(boton()!, { detail: 0 });
    expect(salto).toHaveFocus();
  });
});
