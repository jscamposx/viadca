import type { ComponentType } from "react";
import { matchPath } from "react-router-dom";

import { rutaLegible } from "@/app/routes";
import { conPrecarga } from "@/shared/utils/conPrecarga";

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
type Entrada = {
  ruta: string;
  precargar: () => Promise<boolean>;
  /** Si entra en la precarga ociosa. El panel de admin no. */
  publica: boolean;
};

const entradas: Entrada[] = [];

/** Una página en su propio trozo, apuntada en el registro. Ver `conPrecarga`. */
export const perezosa = (
  ruta: string,
  cargar: () => Promise<{ default: ComponentType }>,
  { publica = true }: { publica?: boolean } = {},
) => {
  const { Componente, precargar } = conPrecarga(cargar);
  entradas.push({ ruta, precargar, publica });
  return Componente;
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
 *
 * Dice si llegó: `false` es que la página no se puede montar.
 */
export const precargarRuta = async (pathname: string) => {
  const ruta = rutaLegible(pathname);
  const casan = entradas.filter(
    (entrada) =>
      matchPath({ path: entrada.ruta, end: true }, ruta) !== null ||
      matchPath({ path: entrada.ruta, end: false }, ruta) !== null,
  );
  const llegaron = await Promise.all(
    casan.map((entrada) => entrada.precargar()),
  );
  return llegaron.every(Boolean);
};

/** Las públicas, para pedirlas en tiempo ocioso tras la carga inicial. */
export const precargarPublicas = () => {
  entradas
    .filter((entrada) => entrada.publica)
    .forEach((entrada) => {
      void entrada.precargar();
    });
};
