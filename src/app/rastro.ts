import { createContext } from "react";
import { NavigationType } from "react-router-dom";

import { rutaLegible } from "@/app/routes";
import type { Recuerdos } from "@/shared/hooks/useRecordado";
import { comoArray, esRegistro } from "@/shared/utils/esRegistro";
import { parsearJson } from "@/shared/utils/jsonSeguro";

/**
 * El rastro: qué páginas hay detrás de la que se está viendo.
 *
 * El navegador deja moverse por el historial pero no leerlo, y para un
 * "Volver" no basta con retroceder a ciegas: la página de detrás puede ser el
 * panel después de cerrar sesión, o un enlace de verificación que ya se gastó.
 * Con el rastro se sabe a dónde lleva cada paso, y se puede elegir y nombrar.
 *
 * Es una lista indexada por `idx`, la posición que React Router escribe en
 * `history.state` y que sobrevive a una recarga. Se guarda en `sessionStorage`,
 * que es de la pestaña, igual que el historial. **Solo se guarda el
 * `pathname`**: la búsqueda puede llevar el token de un correo.
 */
type Entrada = {
  ruta: string;
  /** La `key` del router: dice si lo guardado es de este mismo historial. */
  clave: string | undefined;
  /**
   * Dónde se quedó el scroll. Se anota al salir de la página, así que
   * `undefined` en una de detrás es que se pidió y no llegó a verse.
   */
  scroll: number | undefined;
  recuerdos: Recuerdos;
};

export type Previa = { ruta: string; indice: number };

/**
 * En el `state` de una entrada que se abrió encima de la página, como una foto.
 * La de justo detrás es esa misma página, que sigue puesta debajo.
 */
export const ENCIMA = "encima";

/** Las páginas de detrás de la que se ve, la más cercana primero. */
export const RastroContext = createContext<Previa[]>([]);

const CLAVE = "viadca_rastro";

const leerEstado = () => {
  const estado: unknown = window.history.state;
  const { idx, key } = esRegistro(estado) ? estado : {};
  return {
    indice: typeof idx === "number" ? idx : null,
    clave: typeof key === "string" ? key : undefined,
  };
};

export const indiceActual = () => leerEstado().indice;

/**
 * Identifica la entrada en la que está el historial. Quien vaya a navegar
 * después de una espera la compara con la de antes: si ha cambiado, la persona
 * ya se fue y no hay que traerla de vuelta.
 */
export const entradaActual = () => leerEstado().clave;

const comoEntrada = (valor: unknown): Entrada | undefined => {
  if (!esRegistro(valor) || typeof valor.ruta !== "string") return undefined;
  return {
    ruta: valor.ruta,
    clave: typeof valor.clave === "string" ? valor.clave : undefined,
    scroll: typeof valor.scroll === "number" ? valor.scroll : undefined,
    recuerdos: esRegistro(valor.recuerdos) ? valor.recuerdos : {},
  };
};

const leerGuardado = (): (Entrada | undefined)[] => {
  const { indice, clave } = leerEstado();
  // Sin estado es una visita nueva en esta pestaña: lo guardado es de otra.
  if (indice === null) return [];
  try {
    const texto = window.sessionStorage.getItem(CLAVE) ?? "";
    const entradas = comoArray(parsearJson(texto)).map(comoEntrada);
    return entradas[indice]?.clave === clave ? entradas : [];
  } catch {
    return [];
  }
};

/**
 * Escribir otra vez la misma dirección, o pulsar su marcador, conserva el estado
 * igual que una recarga, pero es entrar de nuevo: se empieza arriba.
 */
const seEntraDeNuevo = () => {
  const [carga] = window.performance.getEntriesByType("navigation");
  return carga !== undefined && "type" in carga && carga.type === "navigate";
};

const entradas = leerGuardado();
let actual = indiceActual() ?? -1;
let direccion = window.location.href;

const primera = indiceActual() ?? 0;
if (seEntraDeNuevo()) entradas[primera] = undefined;

// La primera página se pinta antes de que `registrar` la apunte, y lo que
// recuerde tiene que quedar en su entrada.
entradas[primera] ??= {
  ruta: window.location.pathname,
  clave: undefined,
  scroll: undefined,
  recuerdos: {},
};

/**
 * Un ancla nativa (`href="#..."`) crea una entrada **sin estado**, y ahí React
 * Router pierde la cuenta: a la siguiente navegación le pone un 1. Se le
 * devuelve su posición. Pulsar otra vez la misma ancla no crea entrada nueva.
 */
const repararEstado = () => {
  const indice = window.location.href === direccion ? actual : actual + 1;
  const clave = Math.random().toString(36).slice(2, 10);
  window.history.replaceState({ usr: null, key: clave, idx: indice }, "");
  return { indice, clave };
};

let conGesto = false;
// Al cargar el módulo, y no en un efecto: así se entera antes que el router, y
// React pinta entre un oyente y el siguiente.
window.addEventListener("popstate", (evento) => {
  conGesto = evento.hasUAVisualTransition;
});

/**
 * Si el navegador ya enseñó este cambio con su gesto de deslizar. Animarlo
 * además sería verlo dos veces.
 */
export const yaSeVio = () => conGesto;

/**
 * Apunta la entrada en la que está el historial y devuelve su posición.
 *
 * `deLaVista` son los recuerdos de lo que hay en pantalla, si es la misma página.
 * Un ancla o un filtro cambian de entrada y ella sigue montada: tiene que seguir
 * con los suyos.
 */
export const registrar = (tipo: NavigationType, deLaVista?: Recuerdos) => {
  const estado = leerEstado();
  const { indice, clave } =
    estado.indice === null
      ? repararEstado()
      : { indice: estado.indice, clave: estado.clave };
  const esNueva = tipo !== NavigationType.Pop || estado.indice === null;
  if (esNueva) conGesto = false;

  // Navegar tira lo que hubiera por delante, y el rastro con ello.
  if (esNueva && indice > actual) {
    entradas.length = Math.min(entradas.length, actual + 1);
  }

  const ruta = window.location.pathname;
  const apuntada = entradas[indice];
  const misma = apuntada?.ruta === ruta ? apuntada : undefined;
  entradas[indice] = {
    ruta,
    clave,
    scroll: misma?.scroll,
    recuerdos: misma?.recuerdos ?? deLaVista ?? {},
  };
  actual = indice;
  direccion = window.location.href;
  return indice;
};

/**
 * Las de detrás a las que se puede volver: las que **se vieron** —con la red
 * lenta se puede pedir una página y, antes de que llegue, otra— y siguen en el
 * historial, que el navegador recorta a unas 50 entradas.
 */
export const previasDe = (indice: number): Previa[] =>
  entradas
    .slice(0, indice)
    .flatMap((entrada, i) =>
      entrada?.scroll === undefined || indice - i >= window.history.length
        ? []
        : { ruta: entrada.ruta, indice: i },
    )
    .reverse();

/**
 * Se pide también la página medida: si se navegó varias veces antes de que
 * llegara una, en ese índice puede haber ya otra.
 */
export const anotarScroll = (
  indice: number,
  pathname: string,
  scroll: number,
) => {
  const entrada = entradas[indice];
  if (entrada && rutaLegible(entrada.ruta) === rutaLegible(pathname)) {
    entrada.scroll = scroll;
  }
};

export const scrollDe = (indice: number | null) =>
  indice === null ? undefined : entradas[indice]?.scroll;

export const recuerdosDe = (indice: number) => entradas[indice]?.recuerdos;

export const guardarRastro = () => {
  try {
    window.sessionStorage.setItem(CLAVE, JSON.stringify(entradas));
  } catch {
    // Sin almacenamiento solo se pierde al recargar; en la visita vale igual.
  }
};
