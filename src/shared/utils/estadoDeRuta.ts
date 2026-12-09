import { esRegistro } from "./esRegistro";

/**
 * Leer el `state` que una navegación dejó en la ruta.
 *
 * `useLocation().state` es `any` en react-router por diseño: ahí va lo
 * que cualquier `navigate(ruta, { state })` haya puesto, y nada
 * garantiza que esté. Tres páginas lo leían directo
 * (`location.state?.message`, `.fromRegisterBack`, `.from`), y eso es un
 * `any` recorriendo la app desde el router.
 *
 * `textoDeEstado` devuelve `undefined` si no hay texto, y
 * `banderaDeEstado` solo es `true` ante un `true` de verdad: un `"false"`
 * de texto no cuenta.
 */
export const textoDeEstado = (
  estado: unknown,
  clave: string,
): string | undefined => {
  if (!esRegistro(estado)) return undefined;
  const valor = estado[clave];
  return typeof valor === "string" && valor ? valor : undefined;
};

export const banderaDeEstado = (estado: unknown, clave: string): boolean =>
  esRegistro(estado) && estado[clave] === true;
