import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it } from "vite-plus/test";

import ThemeSwitcher from "@/app/layout/ThemeSwitcher";
import { useThemeStore } from "@/app/themeStore";

/**
 * Lo que se fija aquí es la semántica, no el aspecto: que la apariencia y el
 * acento son **dos** grupos de radio y no once botones sueltos, y que el
 * estado marcado sale del store y no de un `useState` local.
 *
 * La variante en línea (`conEtiquetas`) es la que usan casi todas las
 * pruebas, porque es la que pinta los controles sin abrir nada. El popover de
 * escritorio tiene las suyas aparte, que son las que fijan que lo que cuelga
 * del icono es lo mismo.
 */
describe("ThemeSwitcher", () => {
  beforeEach(() => {
    localStorage.clear();
    delete document.documentElement.dataset.theme;
    delete document.documentElement.dataset.acento;
    useThemeStore.setState({ preferencia: "sistema", acento: "viadca" });
  });

  it("la apariencia es un grupo de radio con las tres opciones", () => {
    render(<ThemeSwitcher conEtiquetas />);
    expect(
      screen.getByRole("radiogroup", { name: "Apariencia" }),
    ).toBeInTheDocument();
    expect(
      screen.getAllByRole("radio", { name: /Claro|Oscuro|Automático/ }),
    ).toHaveLength(3);
  });

  it("el automático sale primero marcado, porque es el valor por defecto", () => {
    render(<ThemeSwitcher conEtiquetas />);
    expect(screen.getByRole("radio", { name: "Automático" })).toBeChecked();
  });

  it("pulsar una opción cambia el tema de verdad, no solo la marca", () => {
    render(<ThemeSwitcher conEtiquetas />);
    fireEvent.click(screen.getByRole("radio", { name: "Oscuro" }));

    expect(screen.getByRole("radio", { name: "Oscuro" })).toBeChecked();
    expect(screen.getByRole("radio", { name: "Automático" })).not.toBeChecked();
    expect(document.documentElement.dataset.theme).toBe("dark");
  });

  it("con etiquetas, el texto acompaña al icono", () => {
    render(<ThemeSwitcher conEtiquetas />);
    expect(screen.getByRole("radio", { name: "Claro" })).toHaveTextContent(
      "Claro",
    );
  });

  it("el acento es su propio grupo, con los ocho colores", () => {
    render(<ThemeSwitcher conEtiquetas />);
    const grupo = screen.getByRole("radiogroup", { name: "Color de acento" });
    expect(grupo).toBeInTheDocument();
    expect(screen.getByRole("radio", { name: "Azul Viadca" })).toBeChecked();
  });

  /**
   * Lo que de verdad importa del acento: que `viadca` **borra** el atributo en
   * vez de escribir su nombre. Si escribiera `data-acento="viadca"`, el CSS
   * necesitaría un bloque para el valor por defecto y el azul de marca
   * dependería de que ese bloque exista.
   */
  it("elegir un acento lo escribe en el html, y volver al de marca lo borra", () => {
    render(<ThemeSwitcher conEtiquetas />);

    fireEvent.click(screen.getByRole("radio", { name: "Verde" }));
    expect(document.documentElement.dataset.acento).toBe("verde");
    expect(screen.getByRole("radio", { name: "Verde" })).toBeChecked();

    fireEvent.click(screen.getByRole("radio", { name: "Azul Viadca" }));
    expect(document.documentElement.dataset.acento).toBeUndefined();
  });

  it("el acento y la apariencia son independientes", () => {
    render(<ThemeSwitcher conEtiquetas />);
    fireEvent.click(screen.getByRole("radio", { name: "Oscuro" }));
    fireEvent.click(screen.getByRole("radio", { name: "Morado" }));

    expect(document.documentElement.dataset.theme).toBe("dark");
    expect(document.documentElement.dataset.acento).toBe("morado");
  });

  describe("el popover de escritorio", () => {
    it("empieza cerrado y no pinta los controles", () => {
      render(<ThemeSwitcher />);
      expect(
        screen.queryByRole("radiogroup", { name: "Apariencia" }),
      ).not.toBeInTheDocument();
      expect(
        screen.getByRole("button", { name: "Tema y color" }),
      ).toHaveAttribute("aria-expanded", "false");
    });

    it("el icono lo abre, y lo que sale son los dos grupos", () => {
      render(<ThemeSwitcher />);
      fireEvent.click(screen.getByRole("button", { name: "Tema y color" }));

      expect(
        screen.getByRole("radiogroup", { name: "Apariencia" }),
      ).toBeInTheDocument();
      expect(
        screen.getByRole("radiogroup", { name: "Color de acento" }),
      ).toBeInTheDocument();
    });

    /**
     * Apuntar con el ratón abre; con el dedo no. En táctil el primer toque
     * sería a la vez apuntar y pulsar, así que el menú se abriría solo.
     */
    it("se despliega al apuntarlo con el ratón", () => {
      render(<ThemeSwitcher />);
      const boton = screen.getByRole("button", { name: "Tema y color" });

      fireEvent.pointerEnter(boton.parentElement!, { pointerType: "mouse" });
      expect(
        screen.getByRole("radiogroup", { name: "Apariencia" }),
      ).toBeInTheDocument();
    });

    it("un dedo no lo despliega", () => {
      render(<ThemeSwitcher />);
      const boton = screen.getByRole("button", { name: "Tema y color" });

      fireEvent.pointerEnter(boton.parentElement!, { pointerType: "touch" });
      expect(
        screen.queryByRole("radiogroup", { name: "Apariencia" }),
      ).not.toBeInTheDocument();
    });

    it("por defecto (abajo) abre hacia abajo desde la derecha y usa fondo opaco", () => {
      render(<ThemeSwitcher />);
      fireEvent.click(screen.getByRole("button", { name: "Tema y color" }));

      const menu = screen.getByRole("menu");
      expect(menu).toHaveClass("top-full", "right-0", "origin-top-right");
      expect(menu).toHaveClass("bg-view");
    });

    it("con ubicacion='arriba' abre hacia arriba desde la izquierda", () => {
      render(<ThemeSwitcher ubicacion="arriba" />);
      fireEvent.click(screen.getByRole("button", { name: "Tema y color" }));

      const menu = screen.getByRole("menu");
      expect(menu).toHaveClass("bottom-full", "left-0", "origin-bottom-left");
    });

    it("con ubicacion='derecha' abre a la derecha desde abajo", () => {
      render(<ThemeSwitcher ubicacion="derecha" />);
      fireEvent.click(screen.getByRole("button", { name: "Tema y color" }));

      const menu = screen.getByRole("menu");
      expect(menu).toHaveClass("bottom-0", "left-full", "origin-bottom-left");
    });
  });
});
