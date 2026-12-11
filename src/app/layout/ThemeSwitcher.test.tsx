import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it } from "vitest";

import ThemeSwitcher from "./ThemeSwitcher";
import { useThemeStore } from "@/app/themeStore";

/**
 * Lo que se fija aquí es la semántica, no el aspecto: que las tres opciones
 * son **un** grupo de radio y no tres botones sueltos, y que el estado marcado
 * sale del store y no de un `useState` local.
 */
describe("ThemeSwitcher", () => {
  beforeEach(() => {
    localStorage.clear();
    delete document.documentElement.dataset.theme;
    useThemeStore.setState({ preferencia: "sistema" });
  });

  it("es un grupo de radio con las tres opciones", () => {
    render(<ThemeSwitcher />);
    const grupo = screen.getByRole("radiogroup", { name: "Apariencia" });
    expect(grupo).toBeInTheDocument();
    expect(screen.getAllByRole("radio")).toHaveLength(3);
  });

  it("el automático sale primero marcado, porque es el valor por defecto", () => {
    render(<ThemeSwitcher />);
    expect(screen.getByRole("radio", { name: "Automático" })).toBeChecked();
  });

  it("pulsar una opción cambia el tema de verdad, no solo la marca", () => {
    render(<ThemeSwitcher />);
    fireEvent.click(screen.getByRole("radio", { name: "Oscuro" }));

    expect(screen.getByRole("radio", { name: "Oscuro" })).toBeChecked();
    expect(screen.getByRole("radio", { name: "Automático" })).not.toBeChecked();
    expect(document.documentElement.dataset.theme).toBe("dark");
  });

  it("sin etiquetas visibles, el nombre accesible sigue estando", () => {
    render(<ThemeSwitcher />);
    // Es la razón del `aria-label`: con solo el icono, un lector de pantalla
    // no tendría de dónde sacar el nombre.
    expect(screen.getByRole("radio", { name: "Claro" }).textContent).toBe("");
  });

  it("con etiquetas, el texto acompaña al icono", () => {
    render(<ThemeSwitcher conEtiquetas />);
    expect(screen.getByRole("radio", { name: "Claro" })).toHaveTextContent(
      "Claro",
    );
  });
});
