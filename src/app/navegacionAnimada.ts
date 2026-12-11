import { MOVIMIENTO } from "@/shared/utils/spring";
import {
  correrTransicionDeVista,
  puedeAnimarTransiciones,
} from "@/shared/utils/viewTransition";

/**
 * El movimiento de navegación, portado de "Casa Inteligente".
 *
 * La idea no es un fundido entre páginas: es que **la página nueva crezca
 * desde la superficie que pulsaste** y, al volver, se encoja de vuelta a
 * ella. Es la transición de contenedor de libadwaita, y lo que la hace
 * legible es que el origen no es un punto fijo, es la tarjeta concreta que
 * hay debajo del dedo.
 *
 * Eso no se puede escribir en CSS estático, porque el rectángulo cambia en
 * cada navegación. Se anima con la Web Animations API **sobre los
 * pseudo-elementos** de la transición de vista
 * (`::view-transition-old(root)` y `::view-transition-new(root)`), que es
 * lo que permite pasarle keyframes calculados al vuelo.
 *
 * Al ir hacia delante (`avance`):
 * - la página que se va hace un zoom corto hacia dentro, para que se lea
 *   como que se queda detrás;
 * - la que llega entra recortada al rectángulo de la superficie —con su
 *   propio radio de esquina— y el recorte se abre a pantalla completa.
 *
 * Al volver (`retroceso`) es la misma película al revés, y además la página
 * que se va **se desvanece al final del recorrido**, no al final del reloj:
 * por eso el fundido se programa con `alcanza()` del muelle y no con un
 * retardo en milisegundos. Con rebote, esas dos cosas no coinciden.
 */
export const DIRECCIONES = {
  avance: "avance",
  retroceso: "retroceso",
} as const;
export type Direccion = (typeof DIRECCIONES)[keyof typeof DIRECCIONES];

const ESCALA_DE_ZOOM = 1.12;
const PROPORCION_DE_RESPALDO = 0.4;
const RADIO_DE_RESPALDO = 28;
const RADIO_MINIMO = 16;
const MITAD = 2;
const RECORTE_COMPLETO = "inset(0px 0px 0px 0px round 0px)";
const IDENTIDAD = "translate(0px, 0px) scale(1)";
const ARRIBA_IZQUIERDA = "0 0";
const FUNDIDO_DESDE = 0.7;
const FUNDIDO_HASTA = 0.98;
const TRAMO_MINIMO_DE_FUNDIDO = 0.2;
const LINEAL = "linear";

/**
 * Qué cuenta como "la superficie que pulsaste".
 *
 * Una tarjeta de paquete es un `<article>` con un `<Link>` dentro, así que
 * el enlace no es el rectángulo que el ojo ve crecer: lo es su tarjeta. El
 * atributo lo pone quien quiera que su contenedor sea el origen; sin él se
 * usa el propio enlace, que para un elemento del nav es exactamente lo
 * correcto.
 */
const SELECTOR_DE_SUPERFICIE = "[data-superficie]";

export type Origen = {
  rect: {
    left: number;
    top: number;
    right: number;
    bottom: number;
    width: number;
    height: number;
  };
  radio: number;
};

const tamanoDeVentana = () => ({
  ancho: window.innerWidth,
  alto: window.innerHeight,
});

const centroDeRect = (rect: Origen["rect"]) => ({
  x: rect.left + rect.width / MITAD,
  y: rect.top + rect.height / MITAD,
});

const admitePseudoAnimaciones = () =>
  typeof KeyframeEffect === "function" &&
  "pseudoElement" in KeyframeEffect.prototype;

const enPantalla = (rect: DOMRect) =>
  rect.width > 0 &&
  rect.height > 0 &&
  rect.bottom > 0 &&
  rect.top < window.innerHeight;

const superficieDe = (enlace: Element) =>
  enlace.closest(SELECTOR_DE_SUPERFICIE) ?? enlace;

/** El enlace visible que apunta a `ruta`, si hay alguno en pantalla. */
const superficieVisible = (ruta: string): Element | null => {
  const enlaces = [
    ...document.querySelectorAll(`a[href="${CSS.escape(ruta)}"]`),
  ];
  return (
    enlaces
      .map(superficieDe)
      .find((elemento) => enPantalla(elemento.getBoundingClientRect())) ?? null
  );
};

/** Sin superficie que señalar, se abre desde un rectángulo centrado. */
const origenCentrado = (): Origen => {
  const { ancho, alto } = tamanoDeVentana();
  const width = ancho * PROPORCION_DE_RESPALDO;
  const height = alto * PROPORCION_DE_RESPALDO;
  const left = (ancho - width) / MITAD;
  const top = (alto - height) / MITAD;
  return {
    rect: {
      left,
      top,
      width,
      height,
      right: left + width,
      bottom: top + height,
    },
    radio: RADIO_DE_RESPALDO,
  };
};

const origenDe = (superficie: Element | null): Origen => {
  if (!superficie) return origenCentrado();
  const radio = Math.max(
    parseFloat(getComputedStyle(superficie).borderTopLeftRadius) || 0,
    RADIO_MINIMO,
  );
  return { rect: superficie.getBoundingClientRect(), radio };
};

const esquinaDe = ({ rect, radio }: Origen) =>
  Math.min(radio, rect.width / MITAD, rect.height / MITAD);

/** El recorte que deja ver solo el rectángulo de la superficie. */
const recorteDeSuperficie = (origen: Origen) => {
  const { rect } = origen;
  return `inset(${rect.top}px calc(100% - ${rect.right}px) calc(100% - ${rect.bottom}px) ${rect.left}px round ${esquinaDe(origen)}px)`;
};

/** La página que se va encogiéndose hasta caber en la superficie. */
const fotogramasDeEncogido = (origen: Origen) => {
  const { rect } = origen;
  const { ancho, alto } = tamanoDeVentana();
  const escala = Math.max(rect.width / ancho, rect.height / alto);
  const { x, y } = centroDeRect(rect);
  const desplazamientoX = x - (ancho * escala) / MITAD;
  const desplazamientoY = y - (alto * escala) / MITAD;
  const dentroX = ancho / MITAD - rect.width / (MITAD * escala);
  const dentroY = alto / MITAD - rect.height / (MITAD * escala);
  return [
    {
      transformOrigin: ARRIBA_IZQUIERDA,
      transform: IDENTIDAD,
      clipPath: RECORTE_COMPLETO,
    },
    {
      transformOrigin: ARRIBA_IZQUIERDA,
      transform: `translate(${desplazamientoX}px, ${desplazamientoY}px) scale(${escala})`,
      clipPath: `inset(${dentroY}px ${dentroX}px ${dentroY}px ${dentroX}px round ${esquinaDe(origen) / escala}px)`,
    },
  ];
};

/**
 * El fundido va atado al recorrido del muelle, no al reloj.
 *
 * Empieza cuando el muelle lleva el 70% del camino y acaba al 98%, así que
 * la página desaparece justo cuando ya ha llegado a su sitio. Programarlo
 * por milisegundos haría que con rebote se adelantara o se retrasara.
 */
const fotogramasDeFundido = () => {
  const inicio = MOVIMIENTO.cerrar.alcanza(FUNDIDO_DESDE);
  const fin = Math.min(
    Math.max(
      MOVIMIENTO.cerrar.alcanza(FUNDIDO_HASTA),
      inicio + TRAMO_MINIMO_DE_FUNDIDO,
    ),
    1,
  );
  return [
    { opacity: 1 },
    { opacity: 1, offset: inicio },
    { opacity: 0, offset: fin },
    { opacity: 0 },
  ];
};

const fotogramasDeZoom = ({ rect }: Origen, desde: number, hasta: number) => {
  const { x, y } = centroDeRect(rect);
  const transformOrigin = `${x}px ${y}px`;
  return [
    { transformOrigin, transform: `scale(${desde})` },
    { transformOrigin, transform: `scale(${hasta})` },
  ];
};

const capa = (fase: "old" | "new") => `::view-transition-${fase}(root)`;

const animarPseudo = (
  pseudoElement: string,
  keyframes: Keyframe[],
  { duracion, easing }: { duracion: number; easing: string },
) =>
  document.documentElement.animate(keyframes, {
    duration: duracion,
    easing,
    fill: "both",
    pseudoElement,
  });

const abrirDesde = (origen: Origen) => [
  animarPseudo(
    capa("old"),
    fotogramasDeZoom(origen, 1, ESCALA_DE_ZOOM),
    MOVIMIENTO.abrir,
  ),
  animarPseudo(
    capa("new"),
    [{ clipPath: recorteDeSuperficie(origen) }, { clipPath: RECORTE_COMPLETO }],
    MOVIMIENTO.abrir,
  ),
];

const cerrarHacia = (origen: Origen) => [
  animarPseudo(
    capa("new"),
    fotogramasDeZoom(origen, ESCALA_DE_ZOOM, 1),
    MOVIMIENTO.cerrar,
  ),
  animarPseudo(capa("old"), fotogramasDeEncogido(origen), MOVIMIENTO.cerrar),
  animarPseudo(capa("old"), fotogramasDeFundido(), {
    duracion: MOVIMIENTO.cerrar.duracion,
    easing: LINEAL,
  }),
];

export type PlanDeMovimiento = {
  /** Se llama **dentro** de la transición, con el DOM nuevo ya aplicado. */
  alLlegar: () => void;
  animar: () => Animation[];
};

/**
 * El origen del retroceso se mide **después** de actualizar el DOM.
 *
 * Al volver a `/paquetes`, la tarjeta a la que hay que encogerse está en la
 * página que todavía no se ha pintado. Por eso `alLlegar` se ejecuta dentro
 * del callback de `startViewTransition`, que es el único momento en que el
 * DOM nuevo existe y el navegador aún no ha tomado la foto final.
 */
const planDeAvance = (hacia: string): PlanDeMovimiento => {
  const origen = origenDe(superficieVisible(hacia));
  return { alLlegar: () => undefined, animar: () => abrirDesde(origen) };
};

const planDeRetroceso = (desde: string): PlanDeMovimiento => {
  const destino: { origen: Origen | null } = { origen: null };
  return {
    alLlegar: () => {
      destino.origen = origenDe(superficieVisible(desde));
    },
    animar: () => (destino.origen ? cerrarHacia(destino.origen) : []),
  };
};

/**
 * Prepara el movimiento **antes** de navegar y devuelve quién lo corre.
 *
 * El orden importa: el rectángulo de la superficie se mide con la página
 * vieja todavía en pantalla, porque es ahí donde está la tarjeta pulsada.
 * Medirlo después no serviría de nada.
 */
export function prepararMovimientoDeRuta({
  hacia,
  desde,
  direccion,
  instantaneo = false,
}: {
  hacia: string;
  desde: string;
  direccion: Direccion;
  instantaneo?: boolean;
}) {
  const plan =
    direccion === DIRECCIONES.avance
      ? planDeAvance(hacia)
      : planDeRetroceso(desde);

  return function correrMovimiento(actualizar: () => void) {
    const animaciones: Animation[] = [];
    const terminar = () => {
      animaciones.forEach((animacion) => {
        animacion.cancel();
      });
    };
    const llegar = () => {
      actualizar();
      plan.alLlegar();
    };

    if (!puedeAnimarTransiciones() || instantaneo) {
      llegar();
      return;
    }

    const transicion = correrTransicionDeVista(llegar, {
      transicion: "ruta",
      nav: direccion,
    });
    if (!transicion) return;

    void transicion.ready
      .then(() => {
        if (admitePseudoAnimaciones()) animaciones.push(...plan.animar());
      })
      .catch(() => null);
    void transicion.finished.then(terminar, terminar);
  };
}
