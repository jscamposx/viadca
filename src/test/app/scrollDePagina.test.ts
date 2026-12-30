import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from "vite-plus/test";

import {
  colocarScroll,
  irAlAncla,
  scrollActual,
  subirAlInicio,
} from "@/app/scrollDePagina";

/**
 * jsdom no tiene ni layout ni `ResizeObserver`, así que la página se finge: un
 * alto máximo de scroll y un observador que avisa cuando el alto cambia. Lo que
 * se prueba es la decisión —reintentar o soltar—, no el navegador.
 */
let posicion = 0;
let alto = 0;
let avisar = () => {};

const crecerHasta = (nuevo: number) => {
  alto = nuevo;
  avisar();
};

const lugar = (hash = "") => ({
  pathname: "/paquetes",
  search: "",
  hash,
  state: null,
  key: "k",
});

const irA = vi.fn((opciones?: ScrollToOptions | number) => {
  if (typeof opciones !== "object") return;
  // Una animación no llega en el acto: su final lo manda cada caso.
  if (opciones.behavior === "smooth") return;
  posicion = Math.min(opciones.top ?? 0, alto);
});

beforeEach(() => {
  posicion = 0;
  alto = 5000;
  irA.mockClear();
  vi.spyOn(window, "scrollTo").mockImplementation(irA);
  vi.spyOn(window, "scrollY", "get").mockImplementation(() => posicion);
  vi.stubGlobal(
    "ResizeObserver",
    class {
      constructor(aviso: () => void) {
        avisar = aviso;
      }
      observe() {}
      disconnect() {
        avisar = () => {};
      }
    },
  );
});

afterEach(() => {
  window.dispatchEvent(new Event("wheel"));
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  document.body.innerHTML = "";
});

describe("colocarScroll", () => {
  it("una página nueva empieza arriba", () => {
    posicion = 900;
    colocarScroll(lugar());
    expect(posicion).toBe(0);
  });

  it("al volver espera a que la lista crezca hasta donde estaba", () => {
    alto = 100;
    colocarScroll(lugar(), 420);
    expect(posicion).toBe(100);
    // Recargar aquí tiene que guardar 420, no los 100 de una página a medias.
    expect(scrollActual()).toBe(420);

    crecerHasta(3000);
    expect(posicion).toBe(420);
  });

  it.each(["wheel", "touchstart", "pointerdown", "click", "keydown"])(
    "se suelta en cuanto la persona toca algo (%s)",
    (tipo) => {
      alto = 100;
      colocarScroll(lugar(), 420);
      window.dispatchEvent(new Event(tipo));
      crecerHasta(3000);
      expect(posicion).toBe(100);
      expect(scrollActual()).toBe(100);
    },
  );

  it("cerrar una foto no es tocar la página: debajo está bloqueada", () => {
    alto = 100;
    colocarScroll(lugar(), 420);
    document.body.style.overflow = "hidden";
    window.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape" }));
    document.body.style.overflow = "";
    crecerHasta(3000);
    expect(posicion).toBe(420);
  });

  it.each([
    ["F5", {}],
    ["Control", { ctrlKey: true }],
    ["r", { ctrlKey: true }],
    ["R", { metaKey: true, shiftKey: true }],
  ])("recargar otra vez (%s) no pierde la posición", (key, modificadores) => {
    alto = 100;
    colocarScroll(lugar(), 420);
    window.dispatchEvent(
      new KeyboardEvent("keydown", { key, ...modificadores }),
    );
    expect(scrollActual()).toBe(420);
  });

  it("va al ancla, también con tildes, y una que no existe no rompe", () => {
    document.body.innerHTML = '<section id="sección"></section>';
    const mostrar = vi.fn();
    document.getElementById("sección")!.scrollIntoView = mostrar;

    colocarScroll(lugar(`#${encodeURIComponent("sección")}`));
    expect(mostrar).toHaveBeenCalledOnce();
    expect(() => colocarScroll(lugar("#nada"))).not.toThrow();
    expect(() => colocarScroll(lugar("#%E0%A4%A"))).not.toThrow();
  });
});

describe("irAlAncla", () => {
  const seccion = () => document.getElementById("pagos")!;

  beforeEach(() => {
    document.body.innerHTML =
      '<a href="#pagos">Pagos</a><section id="pagos"><a href="/x">Tarjetas</a></section>';
    seccion().scrollIntoView = vi.fn();
  });

  it("lleva también el foco, para que el siguiente Tab salga de ahí", () => {
    document.querySelector("a")!.focus();
    expect(irAlAncla("#pagos")).toBe(true);
    expect(seccion()).toHaveFocus();
  });

  it("no se lo quita a quien ya está dentro", () => {
    const enlace = seccion().querySelector("a")!;
    enlace.focus();
    irAlAncla("#pagos");
    expect(enlace).toHaveFocus();
  });

  it("dice que no cuando el ancla no existe", () => {
    expect(irAlAncla("#nada")).toBe(false);
  });
});

describe("subirAlInicio", () => {
  const terminarEn = (y: number) => {
    posicion = y;
    window.dispatchEvent(new Event("scrollend"));
  };

  it("si algo corta la subida a medias, la retoma", () => {
    // Medido en la portada: GSAP recoloca la página al recalcular, eso cancela
    // la animación, y el botón parecía no hacer nada.
    posicion = 1000;
    subirAlInicio();
    expect(irA).toHaveBeenCalledTimes(1);
    terminarEn(1000);
    expect(irA).toHaveBeenCalledTimes(2);
    terminarEn(0);
    expect(irA).toHaveBeenCalledTimes(2);
  });

  it("si la persona la detiene, no insiste", () => {
    posicion = 1000;
    subirAlInicio();
    window.dispatchEvent(new Event("wheel"));
    terminarEn(600);
    expect(irA).toHaveBeenCalledTimes(1);
    expect(posicion).toBe(600);
  });
});
