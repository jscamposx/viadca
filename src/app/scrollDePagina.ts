import type { Location } from "react-router-dom";

import { comportamientoDeScroll } from "@/shared/utils/viewTransition";

/** Cuánto se espera a que la página crezca hasta donde estaba. */
const ESPERA_MS = 10_000;
/** Y cuánto se sostiene al llegar, por lo que aún se mueva debajo. */
const ASENTAR_MS = 1_000;

/** `click` va aparte del puntero: un lector de pantalla lo manda sin él. */
const INTERACCIONES = [
  "wheel",
  "touchstart",
  "pointerdown",
  "click",
  "keydown",
] as const;

/** Recargar con el teclado no es moverse por la página. */
const esDeRecargar = (evento: Event) =>
  evento instanceof KeyboardEvent &&
  (["F5", "Control", "Meta"].includes(evento.key) ||
    ((evento.ctrlKey || evento.metaKey) && evento.key.toLowerCase() === "r"));

/** Debajo de un visor abierto la página no se mueve, se toque lo que se toque. */
const estaBloqueada = () => document.body.style.overflow === "hidden";

let enCurso: AbortController | null = null;
let pendiente: number | null = null;

const soltar = () => enCurso?.abort();

const alInteractuar = (evento: Event) => {
  if (!esDeRecargar(evento) && !estaBloqueada()) soltar();
};

/**
 * Coloca el scroll y lo mantiene mientras la página termina de armarse.
 *
 * Una vez no basta: al volver, la lista puede tardar en llegar, y en la portada
 * GSAP cambia el alto del héroe y recoloca la página al recalcular. Se reintenta
 * cuando cambia el alto y cuando un scroll acaba donde no era, y **se suelta en
 * cuanto la persona toca algo**, que manda más que cualquier posición guardada.
 *
 * `colocar` dice si ya llegó.
 */
const sostener = (colocar: () => boolean) => {
  if (typeof ResizeObserver === "undefined") {
    colocar();
    return;
  }
  const corte = new AbortController();
  const { signal } = corte;
  let llego = false;
  let plazo = window.setTimeout(soltar, ESPERA_MS);

  const intentar = () => {
    if (!colocar() || llego) return;
    llego = true;
    window.clearTimeout(plazo);
    plazo = window.setTimeout(soltar, ASENTAR_MS);
  };
  const observador = new ResizeObserver(intentar);

  signal.addEventListener("abort", () => {
    observador.disconnect();
    window.clearTimeout(plazo);
    pendiente = null;
    enCurso = null;
  });
  window.addEventListener("scrollend", intentar, { signal });
  INTERACCIONES.forEach((tipo) => {
    window.addEventListener(tipo, alInteractuar, {
      signal,
      capture: true,
      passive: true,
    });
  });

  enCurso = corte;
  intentar();
  observador.observe(document.body);
};

/** Una vez y de golpe, sin sostener. */
export const irA = (top: number) =>
  window.scrollTo({ top, left: 0, behavior: "instant" });

const elementoDe = (hash: string) => {
  const id = hash.slice(1);
  try {
    return document.getElementById(decodeURIComponent(id));
  } catch {
    return document.getElementById(id);
  }
};

/**
 * Lleva a un ancla la vista **y el foco**, como hace el navegador con las
 * suyas: si no, el siguiente Tab seguiría desde el enlace que se pulsó.
 */
export const irAlAncla = (hash: string) => {
  const elemento = elementoDe(hash);
  if (!elemento) return false;
  elemento.scrollIntoView({ behavior: "instant", block: "start" });
  if (!elemento.contains(document.activeElement)) {
    if (!elemento.hasAttribute("tabindex")) {
      elemento.tabIndex = -1;
      // No es un control, y el anillo rodearía media página.
      elemento.style.outline = "none";
    }
    elemento.focus({ preventScroll: true });
  }
  return true;
};

/** Coloca la página en su posición guardada, en su ancla o al principio. */
export const colocarScroll = ({ hash }: Location, guardado?: number) => {
  soltar();
  if (guardado !== undefined) {
    pendiente = guardado;
    sostener(() => {
      irA(guardado);
      return Math.abs(window.scrollY - guardado) < 2;
    });
    return;
  }
  irA(0);
  if (hash) sostener(() => irAlAncla(hash));
};

/** Sube al principio, animado si la persona no ha pedido menos movimiento. */
export const subirAlInicio = () => {
  soltar();
  sostener(() => {
    if (window.scrollY > 0) {
      window.scrollTo({ top: 0, behavior: comportamientoDeScroll() });
    }
    return window.scrollY === 0;
  });
};

/**
 * Dónde está la página, contando con una vuelta que aún no ha terminado: al
 * recargar dos veces seguidas, la segunda no puede guardar el 0 de una página a
 * medio cargar.
 */
export const scrollActual = () => pendiente ?? window.scrollY;
