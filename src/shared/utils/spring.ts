/**
 * Un muelle integrado numéricamente, emitido como easing `linear()` de CSS.
 *
 * Portado del proyecto "Casa Inteligente", donde sostiene las transiciones
 * de abrir y cerrar ventanas. La idea es la que hace que valga la pena:
 * en vez de animar con un bucle de JS, se **muestrea** la curva del muelle
 * y se escribe como `linear(0, 0.08, 0.31, …, 1)`, que el navegador
 * interpola solo. Resultado: física de resorte con animación CSS pura, sin
 * un solo frame de JavaScript y sin dependencia de animación.
 *
 * `visualDuration` es cuánto tarda en *parecer* que llegó, no la duración
 * total: un muelle con rebote sigue oscilando después. La duración que
 * devuelve es la real, la del último muestreo.
 *
 * `bounce` va de 0 (sin rebote, crítico) a ~1 (muy elástico).
 *
 * Esta función es el **generador**: sus valores se escriben a mano en el
 * `@theme` de `index.css`, no se inyectan en tiempo de ejecución. Así el
 * CSS sigue siendo la fuente —la regla CSS-first de Tailwind 4 de este
 * repo— y no hay trabajo en el arranque. Para regenerarlos, ver la prueba
 * de este archivo, que fija la salida exacta de cada token.
 */

const VUELTA_COMPLETA = 2 * Math.PI;
const FACTOR_DE_PERIODO = 1.2;
const AMORTIGUAMIENTO_CRITICO = 2;
const RAZON_MINIMA = 0.05;
const SEGUNDOS_POR_FRAME = 1 / 60;
const SUBPASOS = 4;
const DISTANCIA_DE_REPOSO = 0.0005;
const VELOCIDAD_POR_DISTANCIA = 10;
const SEGUNDOS_MAXIMOS = 2;
const MS_POR_SEGUNDO = 1000;
const PRECISION = 1000;

const redondear = (valor: number) => Math.round(valor * PRECISION) / PRECISION;

const acotar = (valor: number, minimo: number, maximo: number) =>
  Math.min(Math.max(valor, minimo), maximo);

const enReposo = (posicion: number, velocidad: number, reposo: number) =>
  Math.abs(1 - posicion) < reposo &&
  Math.abs(velocidad) < reposo * VELOCIDAD_POR_DISTANCIA;

export type Muelle = {
  /** Duración real en milisegundos, hasta el último muestreo. */
  duracion: number;
  /** La curva, lista para `animation-timing-function`. */
  easing: string;
  /**
   * En qué fracción del tiempo el muelle alcanza `progreso` por primera vez.
   *
   * Sirve para encadenar otra animación **al movimiento**, no al reloj. El
   * caso real es el fundido de la página que se va al navegar: empieza cuando
   * el muelle lleva un 70% del recorrido, no a los X milisegundos. Con un
   * muelle con rebote esas dos cosas no coinciden, y encadenar por reloj hace
   * que el fundido se adelante o se retrase según el rebote.
   */
  alcanza: (progreso: number) => number;
};

export const muelle = ({
  duracionVisual,
  rebote = 0,
  reposo = DISTANCIA_DE_REPOSO,
}: {
  duracionVisual: number;
  rebote?: number;
  reposo?: number;
}): Muelle => {
  const frecuencia = VUELTA_COMPLETA / (duracionVisual * FACTOR_DE_PERIODO);
  const rigidez = frecuencia ** 2;
  const amortiguamiento =
    AMORTIGUAMIENTO_CRITICO * acotar(1 - rebote, RAZON_MINIMA, 1) * frecuencia;
  const paso = SEGUNDOS_POR_FRAME / SUBPASOS;
  const muestras = [0];
  let posicion = 0;
  let velocidad = 0;

  while (
    muestras.length * SEGUNDOS_POR_FRAME < SEGUNDOS_MAXIMOS &&
    !enReposo(posicion, velocidad, reposo)
  ) {
    for (let subpaso = 0; subpaso < SUBPASOS; subpaso += 1) {
      velocidad +=
        (rigidez * (1 - posicion) - amortiguamiento * velocidad) * paso;
      posicion += velocidad * paso;
    }
    muestras.push(redondear(posicion));
  }

  // El último muestreo se fija en 1: si la animación acabara en 0,999 el
  // elemento se quedaría a un pelo de su tamaño final, y eso se ve.
  muestras[muestras.length - 1] = 1;

  const alcanzadoEn = (progreso: number) =>
    muestras.findIndex((muestra) => muestra >= progreso) /
    (muestras.length - 1);

  return {
    duracion: Math.round(
      (muestras.length - 1) * SEGUNDOS_POR_FRAME * MS_POR_SEGUNDO,
    ),
    easing: `linear(${muestras.join(", ")})`,
    alcanza: (progreso: number) => redondear(alcanzadoEn(progreso)),
  };
};

/**
 * Los muelles que usa el sistema de movimiento.
 *
 * `abrir` lleva un rebote discreto (0,12) y no el 0,25 del proyecto
 * original: aquí el idioma es Adwaita, que es contenido. `cerrar` es más
 * rápido que `abrir` a propósito —cerrar una ventana no debe hacerte
 * esperar— y sin apenas rebote.
 *
 * **El `reposo` de 0,008 no es decorativo**, y se me había olvidado al
 * portarlo. Con la distancia de reposo por defecto (0,0005) el muestreo
 * sigue hasta que el muelle se queda quieto de verdad, y eso añade una
 * cola de `1, 1, 1.001, 1.001, …, 1` que **nadie ve** pero que el
 * navegador sí cuenta como animación en curso: `abrir` pasaba de 317 ms
 * a **467 ms**. Importa porque Radix espera el `animationend` para
 * desmontar, así que la cola se paga en el cierre.
 */
const ASENTADO = 0.008;

export const MUELLES = {
  abrir: { duracionVisual: 0.26, rebote: 0.12, reposo: ASENTADO },
  cerrar: { duracionVisual: 0.1, rebote: 0.1, reposo: ASENTADO },
} as const;

/** Los dos muelles ya calculados, que es como los usa la navegación. */
export const MOVIMIENTO = {
  abrir: muelle(MUELLES.abrir),
  cerrar: muelle(MUELLES.cerrar),
};
