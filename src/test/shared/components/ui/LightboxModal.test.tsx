import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vite-plus/test";
import LightboxModal from "@/shared/components/ui/LightboxModal";
import type { LightboxModalProps } from "@/shared/components/ui/LightboxModal";

const IMAGENES = ["/a.jpg", "/b.jpg", "/c.jpg"];

const visor = (isOpen: boolean, props?: LightboxModalProps) => (
  <LightboxModal images={IMAGENES} isOpen={isOpen} {...props} />
);
const abrir = (onClose = vi.fn()) => {
  render(visor(true, { onClose }));
  return onClose;
};

/** Deja que se cumplan las promesas pendientes, como la de una animacion. */
const cederTurno = () => act(() => Promise.resolve());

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
    const foto = screen.getByRole("img", { name: "Imagen 1" });
    expect(foto).toHaveStyle({ transform: "translate(0px, 0px) scale(2)" });
    // El doble de lo que se ve, no de lo que mide el archivo.
    expect(foto).toHaveClass("max-h-full", "max-w-full");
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

  it("Alt+← es «atrás» en el teclado, no la foto anterior", () => {
    abrir();
    fireEvent.keyDown(document, { key: "ArrowLeft", altKey: true });
    expect(screen.getByRole("img", { name: "Imagen 1" })).toBeInTheDocument();
  });

  it("bloquea el scroll de la pagina mientras esta abierto, y lo restituye", async () => {
    document.body.style.overflow = "";
    const { rerender } = render(visor(true));
    expect(document.body.style.overflow).toBe("hidden");
    // Cerrarlo no lo desmonta: sigue en la ficha.
    rerender(visor(false));
    await cederTurno();
    expect(document.body.style.overflow).toBe("");
  });
});

/** Los gestos son del visor: `touch-none` se los quita al navegador. */
describe("LightboxModal: con los dedos", () => {
  const dedo = (identifier: number, clientX: number, clientY = 400) => ({
    identifier,
    clientX,
    clientY,
  });
  const ampliada = "translate(0px, 0px) scale(2)";
  const entera = "translate(0px, 0px) scale(1)";

  const abrirLaSegunda = () => {
    const alPasar = vi.fn();
    render(visor(true, { startIndex: 1, onIndexChange: alPasar }));
    return { alPasar, foto: screen.getByRole("img", { name: "Imagen 2" }) };
  };
  const ampliar = () =>
    fireEvent.click(screen.getByRole("button", { name: "Ampliar imagen" }));

  const deslizar = (foto: HTMLElement, x: number, y = 400) => {
    const antes = dedo(0, 200);
    const despues = dedo(0, x, y);
    fireEvent.touchStart(foto, { touches: [antes], changedTouches: [antes] });
    fireEvent.touchMove(foto, {
      touches: [despues],
      changedTouches: [despues],
    });
    fireEvent.touchEnd(foto, { touches: [], changedTouches: [despues] });
  };

  /** Dos dedos a `separacion` pixeles, el 0 a la izquierda. */
  const dos = (separacion: number) =>
    [dedo(0, 195 - separacion / 2), dedo(1, 195 + separacion / 2)] as const;

  const apoyar = (
    foto: HTMLElement,
    separacion: number,
    dondeCaeElSegundo = foto,
  ) => {
    const [uno, otro] = dos(separacion);
    fireEvent.touchStart(foto, { touches: [uno], changedTouches: [uno] });
    fireEvent.touchStart(dondeCaeElSegundo, {
      touches: [uno, otro],
      changedTouches: [otro],
    });
  };

  const pellizcar = (
    foto: HTMLElement,
    [desde, hasta]: [number, number],
    dondeCaeElSegundo = foto,
  ) => {
    apoyar(foto, desde, dondeCaeElSegundo);
    for (const dedos of [dos(desde), dos(hasta)]) {
      fireEvent.touchMove(foto, { touches: dedos, changedTouches: dedos });
    }
  };

  /** De uno en uno, como en una mano. */
  const soltar = (foto: HTMLElement, separacion: number, antes: 0 | 1) => {
    const seVa = dos(separacion)[antes];
    const queda = dos(separacion)[antes === 0 ? 1 : 0];
    fireEvent.touchEnd(foto, { touches: [queda], changedTouches: [seVa] });
    fireEvent.touchEnd(foto, { touches: [], changedTouches: [queda] });
  };

  /** Dice si el navegador sigue adelante con lo suyo. */
  const tocar = (foto: HTMLElement) => {
    const uno = [dedo(0, 200)];
    fireEvent.touchStart(foto, { touches: uno, changedTouches: uno });
    return fireEvent.touchEnd(foto, { touches: [], changedTouches: uno });
  };

  it("los del navegador, apagados: deslizar seria ademas «atrás»", () => {
    abrir();
    expect(screen.getByRole("dialog")).toHaveClass("touch-none");
  });

  it("con uno se pasa de foto", () => {
    const { alPasar, foto } = abrirLaSegunda();
    deslizar(foto, 320);
    expect(alPasar).toHaveBeenLastCalledWith(0);
    deslizar(foto, 80);
    expect(alPasar).toHaveBeenLastCalledWith(1);
  });

  it("hacia abajo no hace nada, ni torcido ni dos veces seguidas", () => {
    const { alPasar, foto } = abrirLaSegunda();
    deslizar(foto, 270, 700);
    deslizar(foto, 270, 700);
    expect(alPasar).not.toHaveBeenCalled();
    expect(foto).toHaveStyle({ transform: entera });
  });

  it.each([0, 1] as const)(
    "dos sin moverse no hacen nada (se levanta antes el %s)",
    (primeroEnIrse) => {
      const { alPasar, foto } = abrirLaSegunda();
      apoyar(foto, 120);
      soltar(foto, 120, primeroEnIrse);
      expect(alPasar).not.toHaveBeenCalled();
      expect(foto).toHaveStyle({ transform: entera });
    },
  );

  it("separar dos la amplia, hasta el triple", () => {
    const { foto } = abrirLaSegunda();
    pellizcar(foto, [50, 300]);
    expect(foto).toHaveStyle({ transform: "translate(0px, 0px) scale(3)" });
  });

  it.each([0, 1] as const)(
    "juntar dos la reduce y no pasa de foto (se levanta antes el %s)",
    (primeroEnIrse) => {
      const { alPasar, foto } = abrirLaSegunda();
      ampliar();
      pellizcar(foto, [300, 90]);
      soltar(foto, 90, primeroEnIrse);
      expect(foto).toHaveStyle({ transform: entera });
      expect(alPasar).not.toHaveBeenCalled();
    },
  );

  it("ampliada, arrastrarla la mueve desde donde estaba y no pasa de foto", () => {
    const { alPasar, foto } = abrirLaSegunda();
    ampliar();
    deslizar(foto, 100);
    deslizar(foto, 100);
    expect(foto).toHaveStyle({ transform: "translate(-200px, 0px) scale(2)" });
    expect(alPasar).not.toHaveBeenCalled();
  });

  it("al encoger vuelve a su sitio a la vez que a su tamaño", () => {
    const { foto } = abrirLaSegunda();
    ampliar();
    deslizar(foto, 30, 550);
    pellizcar(foto, [200, 300]);
    expect(foto).toHaveStyle({
      transform: "translate(-170px, 150px) scale(3)",
    });
    pellizcar(foto, [300, 200]);
    expect(foto).toHaveStyle({ transform: "translate(-85px, 75px) scale(2)" });
    pellizcar(foto, [300, 90]);
    expect(foto).toHaveStyle({ transform: entera });
  });

  it("vale aunque el segundo dedo caiga fuera de la foto", () => {
    const { alPasar, foto } = abrirLaSegunda();
    const fuera = screen.getByRole("dialog");
    pellizcar(foto, [120, 240], fuera);
    expect(foto).toHaveStyle({ transform: ampliada });
    pellizcar(foto, [300, 90], fuera);
    soltar(foto, 90, 0);
    expect(foto).toHaveStyle({ transform: entera });
    expect(alPasar).not.toHaveBeenCalled();
  });

  it("si el sistema corta una pinza, la siguiente no da un salto", () => {
    const { foto } = abrirLaSegunda();
    pellizcar(foto, [120, 240]);
    fireEvent.touchCancel(foto);
    pellizcar(foto, [300, 300]);
    expect(foto).toHaveStyle({ transform: ampliada });
  });

  it("levantar un dedo y volver a apoyarlo fuera de la foto, tampoco", () => {
    const { foto } = abrirLaSegunda();
    pellizcar(foto, [120, 240]);
    const [uno, otro] = dos(240);
    fireEvent.touchEnd(foto, { touches: [uno], changedTouches: [otro] });
    // De ese apoyo el visor no se entera: solo ve moverse a los dos.
    fireEvent.touchMove(foto, { touches: dos(300), changedTouches: dos(300) });
    expect(foto).toHaveStyle({ transform: ampliada });
  });

  it("el doble toque la amplia, y para el `dblclick` que lo desharia", () => {
    const { foto } = abrirLaSegunda();
    expect(tocar(foto)).toBe(true);
    expect(tocar(foto)).toBe(false);
    expect(foto).toHaveStyle({ transform: ampliada });
  });

  it("dos toques sueltos no son un doble toque", () => {
    vi.useFakeTimers();
    try {
      const { foto } = abrirLaSegunda();
      tocar(foto);
      vi.advanceTimersByTime(300);
      tocar(foto);
      expect(foto).toHaveStyle({ transform: entera });
    } finally {
      vi.useRealTimers();
    }
  });
});

describe("LightboxModal: el foco", () => {
  afterEach(() => vi.unstubAllGlobals());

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

  it.each([
    // «Adelante» lo puede reabrir con la pagina en otro sitio: la mueve si no.
    ["sin mover la pagina", window.innerWidth, true],
    // En horizontal todo mide otra cosa, y la foto se quedaba fuera de la vista.
    ["y si se giro el telefono, la trae a la vista", 844, false],
  ])(
    "al cerrar, el foco vuelve a lo que lo abrio %s",
    async (_, ancho, preventScroll) => {
      const abridor = document.createElement("button");
      abridor.textContent = "Ver a pantalla completa";
      document.body.appendChild(abridor);
      abridor.focus();
      expect(document.activeElement).toBe(abridor);

      const { rerender } = render(visor(true));
      expect(document.activeElement).not.toBe(abridor);
      const enfocar = vi.spyOn(abridor, "focus");
      vi.stubGlobal("innerWidth", ancho);
      rerender(visor(false));
      await cederTurno();
      expect(document.activeElement).toBe(abridor);
      expect(enfocar).toHaveBeenCalledWith({ preventScroll });
      abridor.remove();
    },
  );
});

/**
 * El movimiento de ventana del visor. Lo que estas pruebas fijan no es el
 * aspecto —jsdom no ejecuta CSS— sino la **costura temporal**: que al dejar de
 * estar abierto sigue en el DOM, con las clases de salida, hasta que acaba la
 * animacion. Lo cierre quien lo cierre: con «atrás» nadie pulsa nada en el visor.
 */
describe("LightboxModal: el movimiento de ventana", () => {
  const nodos = (foto = "Imagen 1") => {
    const dialogo = screen.getByRole("dialog");
    const envoltorio = screen.getByRole("img", { name: foto }).parentElement;
    expect(envoltorio).not.toBeNull();
    return { dialogo, envoltorio: envoltorio! };
  };

  /** jsdom no trae Web Animations API. Esta acaba cuando se llama a lo que devuelve. */
  const conAnimacion = () => {
    let acabar = () => {};
    const finished = new Promise<void>((listo) => {
      acabar = listo;
    });
    Object.defineProperty(screen.getByRole("dialog"), "getAnimations", {
      configurable: true,
      value: () => [{ finished }],
    });
    return acabar;
  };

  it("abierto lleva las clases de entrada: fundido el fondo, escala la imagen", () => {
    abrir();
    const { dialogo, envoltorio } = nodos();
    expect(dialogo.className).toContain("animate-velo-entra");
    expect(envoltorio.className).toContain("animate-ventana-entra");
  });

  it("al cerrarse cambia a las de salida, y se va cuando acaban", async () => {
    const { rerender } = render(visor(true));
    const acabar = conAnimacion();
    rerender(visor(false));
    await cederTurno();
    const { dialogo, envoltorio } = nodos();
    expect(dialogo.className).toContain("animate-velo-sale");
    expect(envoltorio.className).toContain("animate-ventana-sale");

    acabar();
    await cederTurno();
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("sale con la foto que tenia, no con la primera", () => {
    const { rerender } = render(visor(true, { startIndex: 1 }));
    conAnimacion();
    rerender(visor(false, { startIndex: 0 }));
    expect(nodos("Imagen 2").dialogo).toBeInTheDocument();
  });

  it("una animacion que no acaba se rescata con el plazo, no cuelga el visor", async () => {
    vi.useFakeTimers();
    try {
      const { rerender } = render(visor(true));
      // Una infinita, o una pestaña en segundo plano.
      conAnimacion();
      rerender(visor(false));
      await cederTurno();
      expect(screen.getByRole("dialog")).toBeInTheDocument();

      await act(async () => {
        await vi.advanceTimersByTimeAsync(400);
      });
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    } finally {
      vi.useRealTimers();
    }
  });

  it("instantaneo, ni entra ni sale animado", () => {
    const { rerender } = render(visor(false));
    rerender(visor(true, { instantaneo: true }));
    const { dialogo, envoltorio } = nodos();
    expect(dialogo.className).not.toContain("animate-");
    expect(envoltorio.className).not.toContain("animate-");

    conAnimacion();
    rerender(visor(false, { instantaneo: true }));
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("eso se mira al abrir y al cerrar, no al pasar de foto", () => {
    const { rerender } = render(visor(true, { instantaneo: true }));
    // Al pasar ya no hay gesto que valga: la entrada correria con la foto puesta.
    rerender(visor(true, { startIndex: 1 }));
    expect(nodos("Imagen 2").dialogo.className).not.toContain("animate-");

    conAnimacion();
    rerender(visor(false));
    expect(nodos("Imagen 2").dialogo.className).toContain("animate-velo-sale");
  });
});
