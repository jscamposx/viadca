import { lazy } from "react";
import type { ComponentType } from "react";
import { matchPath } from "react-router-dom";

/**
 * Las rutas perezosas, con su cargador apuntado por ruta.
 *
 * El registro existe para poder **esperar el chunk de la ruta concreta a la
 * que se navega** antes de cambiar de página. Esa espera es lo que hace que
 * no haga falta ninguna pantalla de carga: la página vieja sigue en pantalla,
 * entera y usable, hasta que lo que viene está listo.
 *
 * Es la forma de navegar de "Casa Inteligente": allí `useRoute` hace
 * `await preloadRoute(...)` antes de correr el movimiento, y por eso su
 * fallback de ruta casi nunca llega a verse.
 */
type CargadorDePagina = () => Promise<{ default: ComponentType }>;

type Entrada = {
  ruta: string;
  cargar: CargadorDePagina;
  /** El componente, una vez cargado. Mientras es `null` se usa el `lazy`. */
  resuelto: ComponentType | null;
  enCurso: Promise<unknown> | null;
  /** Si entra en la precarga ociosa. El panel de admin no. */
  publica: boolean;
};

const entradas: Entrada[] = [];

const iniciar = (entrada: Entrada) => {
  entrada.enCurso ??= entrada
    .cargar()
    .then((modulo) => {
      entrada.resuelto = modulo.default;
    })
    .catch(() => {
      // Una precarga que falla no es un error: significa que esa navegación
      // volverá a pasar por el `lazy`, que es el camino correcto de siempre.
      entrada.enCurso = null;
    });
  return entrada.enCurso;
};

/**
 * `lazy`, pero que **deja de suspender** en cuanto su módulo está cargado.
 *
 * `React.lazy` suspende **siempre** la primera vez que se renderiza, aunque
 * el módulo ya esté en memoria. Eso está medido: era el origen del destello
 * de 306 ms al navegar, y dura lo mismo con el chunk precargado que sin él.
 * Así que lo que hace falta no es tener el módulo, es **no pasar por `lazy`**.
 */
export const perezosa = (
  ruta: string,
  cargar: CargadorDePagina,
  { publica = true }: { publica?: boolean } = {},
) => {
  const entrada: Entrada = {
    ruta,
    cargar,
    resuelto: null,
    enCurso: null,
    publica,
  };
  entradas.push(entrada);

  const Perezoso = lazy(cargar);

  const Pagina = () => {
    const Resuelto = entrada.resuelto;
    return Resuelto ? <Resuelto /> : <Perezoso />;
  };
  return Pagina;
};

/**
 * Espera a que el chunk que atiende `pathname` esté cargado.
 *
 * Se usan los patrones registrados, no el pathname pelado, para que
 * `/paquetes/cancun-5-dias` encuentre a `/paquetes/:url`. Las rutas de admin
 * son hijas, así que se comprueba también el prefijo del layout.
 *
 * Si no hay entrada que case —una URL inventada, que cae en el 404— no hay
 * nada que esperar y resuelve de inmediato.
 */
export const precargarRuta = async (pathname: string) => {
  const casan = entradas.filter(
    (entrada) =>
      matchPath({ path: entrada.ruta, end: true }, pathname) !== null ||
      matchPath({ path: entrada.ruta, end: false }, pathname) !== null,
  );
  if (casan.length === 0) return;
  await Promise.all(casan.map(iniciar));
};

/** Las públicas, para pedirlas en tiempo ocioso tras la carga inicial. */
export const precargarPublicas = () => {
  entradas
    .filter((entrada) => entrada.publica)
    .forEach((entrada) => {
      void iniciar(entrada);
    });
};
