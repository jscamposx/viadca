/**
 * Transiciones de vista con revelado circular.
 *
 * Portado del sistema de movimiento de "Casa Inteligente". La idea: el
 * navegador saca una foto de la pantalla, se aplica el cambio, saca otra, y
 * entre las dos interpola — todo con `document.startViewTransition()`, sin
 * que React tenga que mantener los dos estados montados a la vez.
 *
 * Aquí lo usa el cambio de tema, que es el caso donde se nota: cambiar de
 * claro a oscuro repinta la pantalla entera, y sin transición es un corte
 * seco. Con el revelado, el tema nuevo entra como un círculo que crece desde
 * el botón que se pulsó.
 *
 * El trabajo de este módulo es solo el andamio; la animación está en CSS
 * (`animations.css`, `@keyframes circle-reveal`), enganchada al atributo
 * `data-transition` que se pone aquí en el `<html>`.
 */

/**
 * **No hace falta declarar nada.** La primera versión de este archivo traía un
 * `type` propio y un aumento de `Document`, y TypeScript los rechazó: ya tiene
 * `startViewTransition` y `ViewTransition` en su librería DOM, declarados
 * como opcionales. Así que se usan los suyos — ni declaración ni `as`.
 *
 * Lo que sí sigue haciendo falta es el `typeof` en línea donde se llama:
 * siendo opcional, TypeScript no lo estrecha a través de una llamada a
 * función, así que comprobarlo solo dentro de `puedeAnimarTransiciones` no
 * compila. Y extraer el método a una variable para comprobarlo dispara
 * `unbound-method`, porque necesita su `this`.
 */

const CONSULTA_MOVIMIENTO = "(prefers-reduced-motion: reduce)";

const MITAD = 2;
const MS_POR_PIXEL = 0.5;
const REVELADO_MINIMO_MS = 420;
const REVELADO_MAXIMO_MS = 720;

const acotar = (valor: number, minimo: number, maximo: number) =>
  Math.min(maximo, Math.max(minimo, valor));

/**
 * Entrada activa, para poder limpiar sus atributos si llega otra transición
 * antes de que esta acabe. Sin esto, dos cambios de tema seguidos dejan el
 * `data-transition` puesto y la regla de CSS aplicada a destiempo.
 */
let entradaActiva: { claves: string[]; transicion: ViewTransition } | null =
  null;

/**
 * Lee si el usuario prefiere movimiento reducido.
 *
 * Prioriza el atributo explícito `data-movimiento` en `<html>` (`"reducido"`
 * o `"normal"`), escrito por `app/motionStore.ts` y el script de arranque de
 * `index.html`. Si no está definido (`"sistema"`), delega en la consulta de
 * medios `(prefers-reduced-motion: reduce)`.
 */
export const prefiereMovimientoReducido = (): boolean => {
  if (typeof document !== "undefined") {
    const movimiento = document.documentElement.dataset.movimiento;
    if (movimiento === "reducido") return true;
    if (movimiento === "normal") return false;
  }
  if (
    typeof window === "undefined" ||
    typeof window.matchMedia !== "function"
  ) {
    return false;
  }
  return window.matchMedia(CONSULTA_MOVIMIENTO).matches;
};

export const comportamientoDeScroll = (): ScrollBehavior =>
  prefiereMovimientoReducido() ? "auto" : "smooth";

export const puedeAnimarTransiciones = () =>
  typeof document.startViewTransition === "function" &&
  !prefiereMovimientoReducido();

/**
 * Deja el origen y el tamaño del círculo en el `<html>`, para que el keyframe
 * los lea.
 *
 * El radio es la distancia a la **esquina más lejana**, no la mitad de la
 * pantalla: si no, el círculo acaba antes de cubrirla y queda una franja del
 * tema viejo. Y la duración sale del radio —medio milisegundo por píxel,
 * acotada— porque un revelado que cruza 1.400 px no puede tardar lo mismo que
 * uno de 300: a velocidad fija, el grande se arrastra y el pequeño da un
 * latigazo.
 */
export function fijarOrigenDelRevelado({
  x = window.innerWidth / MITAD,
  y = 0,
}: { x?: number; y?: number } = {}) {
  const ancho = window.innerWidth;
  const alto = window.innerHeight;
  const radio = Math.hypot(Math.max(x, ancho - x), Math.max(y, alto - y));
  const duracion = acotar(
    radio * MS_POR_PIXEL,
    REVELADO_MINIMO_MS,
    REVELADO_MAXIMO_MS,
  );
  const { style } = document.documentElement;
  style.setProperty("--revelado-x", `${x}px`);
  style.setProperty("--revelado-y", `${y}px`);
  style.setProperty("--revelado-radio", `${radio}px`);
  style.setProperty("--motion-revelado", `${Math.round(duracion)}ms`);
}

/**
 * El centro del elemento, o `undefined` si no tiene caja.
 *
 * **El caso de `undefined` se encontró midiendo, no previniendo.** Un elemento
 * con `display: none` —el selector de tema de escritorio por debajo de
 * `lg`, por ejemplo— devuelve un `getBoundingClientRect()` de **ceros**, no
 * `null`. Sin este guard el revelado salía de la esquina superior izquierda
 * con toda naturalidad, porque `0,0` es una coordenada perfectamente válida.
 *
 * Devolviendo `undefined`, `fijarOrigenDelRevelado` usa su valor por defecto
 * —centro arriba— que es un origen neutro y razonable en vez de una esquina.
 */
export const centroDelElemento = (elemento: Element) => {
  const caja = elemento.getBoundingClientRect();
  if (caja.width === 0 && caja.height === 0) return undefined;
  return {
    x: caja.left + caja.width / MITAD,
    y: caja.top + caja.height / MITAD,
  };
};

/**
 * Corre `actualizar` dentro de una transición de vista, con `atributos`
 * puestos en el `<html>` mientras dura.
 *
 * Si el navegador no sabe o el usuario pidió menos movimiento, **llama a
 * `actualizar` igual** y devuelve `null`: la transición es un adorno, nunca
 * la via por la que el cambio se aplica.
 */
export function correrTransicionDeVista(
  actualizar: () => void,
  atributos: Record<string, string>,
): ViewTransition | null {
  // El `typeof` va aquí en línea, y no solo dentro de
  // `puedeAnimarTransiciones`, porque TypeScript no estrecha a través de una
  // llamada a función: sin él, la llamada de abajo no compila.
  if (
    typeof document.startViewTransition !== "function" ||
    !puedeAnimarTransiciones()
  ) {
    actualizar();
    return null;
  }

  if (entradaActiva) limpiar(entradaActiva.claves);
  Object.assign(document.documentElement.dataset, atributos);

  const transicion = document.startViewTransition(actualizar);
  // `ready` rechaza si la transición se salta (otra la interrumpe, la pestaña
  // se oculta). No es un error que haya que propagar: el cambio ya se aplicó.
  void transicion.ready.catch(() => null);

  const entrada = { claves: Object.keys(atributos), transicion };
  entradaActiva = entrada;

  void transicion.finished
    .catch(() => null)
    .finally(() => {
      // Solo limpia si sigue siendo la vigente: si otra transición empezó
      // mientras esta corría, los atributos son de la nueva.
      if (entradaActiva !== entrada) return;
      limpiar(entrada.claves);
      entradaActiva = null;
    });

  return transicion;
}

const limpiar = (claves: string[]) => {
  claves.forEach((clave) => {
    delete document.documentElement.dataset[clave];
  });
};
