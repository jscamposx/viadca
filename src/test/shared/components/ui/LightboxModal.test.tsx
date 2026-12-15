import { act, fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vite-plus/test";
import LightboxModal from "@/shared/components/ui/LightboxModal";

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

/**
 * Las tres pruebas de cierre llevan `await` porque **cerrar se difiere**: el
 * visor se pone la clase de salida y espera a que la animacion acabe antes de
 * llamar a `onClose`. En jsdom no hay Web Animations API, asi que la espera
 * resuelve en un microtick y basta con ceder el turno — no hace falta
 * adelantar temporizadores.
 *
 * Las tres **fallaron** al introducir el cierre diferido, que es como se
 * sabe que la espera de verdad esta puesta y no es decorativa.
 */
const cederTurno = () => act(() => Promise.resolve());
describe("LightboxModal", () => {
  it("cierra con Escape, sin tocar el raton", async () => {
    const onClose = abrir();
    fireEvent.keyDown(document, { key: "Escape" });
    await cederTurno();
    expect(onClose).toHaveBeenCalled();
  });

  it("cierra desde el boton Cerrar", async () => {
    const onClose = abrir();
    fireEvent.click(screen.getByRole("button", { name: "Cerrar" }));
    await cederTurno();
    expect(onClose).toHaveBeenCalled();
  });

  it("cierra al pulsar el fondo", async () => {
    const onClose = abrir();
    const dialogo = screen.getByRole("dialog");
    // El fondo es el primer hijo, presentacional. Antes el `onClick` estaba
    // en el propio `role="dialog"` y filtraba por `e.target`.
    const fondo = dialogo.firstElementChild;
    expect(fondo).not.toBeNull();
    fireEvent.click(fondo!);
    await cederTurno();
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

describe("LightboxModal: el foco", () => {
  /**
   * El contenedor declaraba `role="dialog" aria-modal="true"` sin atrapar
   * el foco. `aria-modal` le dice a un lector de pantalla que lo de fuera
   * es inerte, pero **no hace que Tab se pare**: se tabulaba del visor a
   * los enlaces de la pagina de detras, que siguen en el DOM.
   *
   * Lo que estas pruebas fijan es el ciclo —que envuelve por los dos
   * lados— y la restitucion. El **recuento de paradas visibles** no se
   * puede fijar aqui: en jsdom no hay CSS, asi que las cuatro flechas
   * (duplicadas `hidden md:flex` / `md:hidden`) pasan el filtro. Eso se
   * midio en el navegador.
   */
  it("al abrir, el foco entra en el dialogo", () => {
    render(<LightboxModal images={IMAGENES} isOpen onClose={vi.fn()} />);
    const dialogo = screen.getByRole("dialog");
    expect(dialogo.contains(document.activeElement)).toBe(true);
  });

  it("Tab desde el ultimo control vuelve al primero", () => {
    render(<LightboxModal images={IMAGENES} isOpen onClose={vi.fn()} />);
    const dialogo = screen.getByRole("dialog");
    const botones = [...dialogo.querySelectorAll("button")];
    const primero = botones[0]!;
    const ultimo = botones[botones.length - 1]!;

    ultimo.focus();
    fireEvent.keyDown(document, { key: "Tab" });
    expect(document.activeElement).toBe(primero);
  });

  it("Shift+Tab desde el primero va al ultimo", () => {
    render(<LightboxModal images={IMAGENES} isOpen onClose={vi.fn()} />);
    const dialogo = screen.getByRole("dialog");
    const botones = [...dialogo.querySelectorAll("button")];
    const primero = botones[0]!;
    const ultimo = botones[botones.length - 1]!;

    primero.focus();
    fireEvent.keyDown(document, { key: "Shift", shiftKey: true });
    fireEvent.keyDown(document, { key: "Tab", shiftKey: true });
    expect(document.activeElement).toBe(ultimo);
  });

  it("si el foco se escapa fuera, Tab lo devuelve dentro", () => {
    const fuera = document.createElement("button");
    fuera.textContent = "enlace de la pagina de detras";
    document.body.appendChild(fuera);
    render(<LightboxModal images={IMAGENES} isOpen onClose={vi.fn()} />);
    const dialogo = screen.getByRole("dialog");

    fuera.focus();
    expect(dialogo.contains(document.activeElement)).toBe(false);
    fireEvent.keyDown(document, { key: "Tab" });
    expect(dialogo.contains(document.activeElement)).toBe(true);
    fuera.remove();
  });

  it("al cerrar, el foco vuelve a lo que lo abrio", () => {
    const abridor = document.createElement("button");
    abridor.textContent = "Ver a pantalla completa";
    document.body.appendChild(abridor);
    abridor.focus();
    expect(document.activeElement).toBe(abridor);

    const { unmount } = render(
      <LightboxModal images={IMAGENES} isOpen onClose={vi.fn()} />,
    );
    expect(document.activeElement).not.toBe(abridor);
    unmount();
    expect(document.activeElement).toBe(abridor);
    abridor.remove();
  });
});

/**
 * El movimiento de ventana del visor. Lo que estas pruebas fijan no es el
 * aspecto —jsdom no ejecuta CSS— sino la **costura temporal**: que la llamada
 * a `onClose` se difiere hasta que la animacion acaba. Sin eso el visor se
 * desmonta en el acto (`if (!isOpen) return null`) y la salida no se ve nunca.
 */
describe("LightboxModal: el movimiento de ventana", () => {
  const nodos = () => {
    const dialogo = screen.getByRole("dialog");
    const envoltorio = screen.getByRole("img", {
      name: "Imagen 1",
    }).parentElement;
    expect(envoltorio).not.toBeNull();
    return { dialogo, envoltorio: envoltorio! };
  };

  it("abierto lleva las clases de entrada: fundido el fondo, escala la imagen", () => {
    abrir();
    const { dialogo, envoltorio } = nodos();
    expect(dialogo.className).toContain("animate-velo-entra");
    expect(envoltorio.className).toContain("animate-ventana-entra");
  });

  it("al cerrar cambia a las de salida **antes** de avisar al padre", () => {
    const onClose = abrir();
    fireEvent.click(screen.getByRole("button", { name: "Cerrar" }));

    // Sin ceder el turno todavia. Esto es el nucleo del cambio: el nodo sigue
    // en el DOM, ya con la salida puesta, y el padre aun no sabe nada — si
    // `onClose` se llamara aqui, el padre voltearia su bandera y la animacion
    // no se veria.
    const { dialogo, envoltorio } = nodos();
    expect(dialogo.className).toContain("animate-velo-sale");
    expect(envoltorio.className).toContain("animate-ventana-sale");
    expect(onClose).not.toHaveBeenCalled();
  });

  it("cerrar dos veces avisa una sola vez", async () => {
    const onClose = abrir();
    fireEvent.keyDown(document, { key: "Escape" });
    fireEvent.keyDown(document, { key: "Escape" });
    fireEvent.click(screen.getByRole("button", { name: "Cerrar" }));
    await cederTurno();
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it("una animacion que no acaba se rescata con el plazo, no cuelga el visor", async () => {
    vi.useFakeTimers();
    try {
      const onClose = abrir();
      const dialogo = screen.getByRole("dialog");
      // jsdom no trae Web Animations API, asi que aqui se finge: una
      // animacion cuya promesa **nunca** cumple. Es el caso de una animacion
      // infinita o de una pestaña en segundo plano.
      Object.defineProperty(dialogo, "getAnimations", {
        configurable: true,
        value: () => [{ finished: new Promise(() => undefined) }],
      });

      fireEvent.click(screen.getByRole("button", { name: "Cerrar" }));
      await act(() => Promise.resolve());
      expect(onClose).not.toHaveBeenCalled();

      await act(async () => {
        vi.advanceTimersByTime(400);
        await Promise.resolve();
      });
      expect(onClose).toHaveBeenCalledTimes(1);
    } finally {
      vi.useRealTimers();
    }
  });
});
