import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import LightboxModal from "./LightboxModal";

const IMAGENES = ["/a.jpg", "/b.jpg", "/c.jpg"];

const abrir = (onClose = vi.fn()) => {
  render(<LightboxModal images={IMAGENES} isOpen onClose={onClose} />);
  return onClose;
};

/**
 * El visor no se puede recorrer a mano en este entorno: vive en la ficha de
 * un paquete y la API no responde. Estas pruebas cubren justo lo que el
 * barrido de accesibilidad cambio, que es con que se puede cerrar y ampliar.
 */
describe("LightboxModal", () => {
  it("cierra con Escape, sin tocar el raton", () => {
    const onClose = abrir();
    fireEvent.keyDown(document, { key: "Escape" });
    expect(onClose).toHaveBeenCalled();
  });

  it("cierra desde el boton Cerrar", () => {
    const onClose = abrir();
    fireEvent.click(screen.getByRole("button", { name: "Cerrar" }));
    expect(onClose).toHaveBeenCalled();
  });

  it("cierra al pulsar el fondo", () => {
    const onClose = abrir();
    const dialogo = screen.getByRole("dialog");
    // El fondo es el primer hijo, presentacional. Antes el `onClick` estaba
    // en el propio `role="dialog"` y filtraba por `e.target`.
    const fondo = dialogo.firstElementChild;
    expect(fondo).not.toBeNull();
    fireEvent.click(fondo!);
    expect(onClose).toHaveBeenCalled();
  });

  it("no cierra al pulsar la imagen", () => {
    const onClose = abrir();
    fireEvent.click(screen.getByRole("img", { name: "Imagen 1" }));
    expect(onClose).not.toHaveBeenCalled();
  });

  it("amplia desde un boton, que es lo que el doble clic no permitia", () => {
    abrir();
    const zoom = screen.getByRole("button", { name: "Ampliar imagen" });
    expect(zoom).toHaveAttribute("aria-pressed", "false");

    fireEvent.click(zoom);

    const reset = screen.getByRole("button", { name: "Restablecer tamaño" });
    expect(reset).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByRole("img", { name: "Imagen 1" })).toHaveStyle({
      transform: "translate(0px, 0px) scale(2)",
    });
  });

  it("el doble clic sigue funcionando y hace lo mismo", () => {
    abrir();
    fireEvent.doubleClick(screen.getByRole("img", { name: "Imagen 1" }));
    expect(
      screen.getByRole("button", { name: "Restablecer tamaño" }),
    ).toHaveAttribute("aria-pressed", "true");
  });

  it("navega con las flechas del teclado", () => {
    abrir();
    fireEvent.keyDown(document, { key: "ArrowRight" });
    expect(screen.getByRole("img", { name: "Imagen 2" })).toBeInTheDocument();
    fireEvent.keyDown(document, { key: "ArrowLeft" });
    expect(screen.getByRole("img", { name: "Imagen 1" })).toBeInTheDocument();
  });

  it("bloquea el scroll de la pagina mientras esta abierto, y lo restituye", () => {
    // El bloqueo vive en su propio efecto, con `[isOpen]` por unica
    // dependencia. Si volviera a compartir efecto con el listener de
    // teclado, al cambiar un manejador leeria `overflow` ya como
    // "hidden" y la limpieza dejaria la pagina bloqueada al cerrar.
    document.body.style.overflow = "";
    const { unmount } = render(
      <LightboxModal images={IMAGENES} isOpen onClose={vi.fn()} />,
    );
    expect(document.body.style.overflow).toBe("hidden");
    unmount();
    expect(document.body.style.overflow).toBe("");
  });
});
