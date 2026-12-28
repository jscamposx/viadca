import { matchPath } from "react-router-dom";

import type { Previa } from "@/app/rastro";
import { ASCII_ALIASES, ROUTES, rutaLegible } from "@/app/routes";

type Destino = {
  patron: string;
  /**
   * Con su preposición, para que "Volver" e "Ir" se lean bien delante. Y sin
   * verbos: "volver a iniciar sesión" es iniciarla otra vez.
   */
  nombre: string;
  /** Si pide sesión (`true`) o solo tiene sentido sin ella (`false`). */
  sesion?: boolean;
};

/**
 * A qué páginas puede llevar un "Volver", y cómo se llaman.
 *
 * **Lo que no está aquí se salta a propósito**, porque volver ahí no sirve:
 * verificar el correo y restablecer la contraseña llevan un token de un solo
 * uso, la aprobación pendiente es una sala de espera, y los formularios del
 * panel ya se enviaron o se abandonaron. Una dirección que no existe tampoco
 * casa con nada. `destinos.test.ts` obliga a decidirlo en cada ruta nueva.
 */
const DESTINOS: Destino[] = [
  { patron: ROUTES.home, nombre: "al inicio" },
  { patron: ROUTES.packages, nombre: "a paquetes" },
  { patron: ROUTES.packageDetail, nombre: "al paquete" },
  { patron: ROUTES.myPackages, nombre: "a mis paquetes" },
  { patron: ROUTES.contact, nombre: "a contacto" },
  { patron: ROUTES.faq, nombre: "a ayuda" },
  { patron: ROUTES.privacy, nombre: "a privacidad" },
  { patron: ROUTES.terms, nombre: "a términos" },
  { patron: ROUTES.cookies, nombre: "a cookies" },
  { patron: ROUTES.login, nombre: "al inicio de sesión", sesion: false },
  { patron: ROUTES.register, nombre: "al registro", sesion: false },
  {
    patron: ROUTES.forgotPassword,
    nombre: "a la recuperación de contraseña",
    sesion: false,
  },
  { patron: ROUTES.profile, nombre: "a mi perfil", sesion: true },
  { patron: ROUTES.admin, nombre: "al panel", sesion: true },
  { patron: ROUTES.adminPackages, nombre: "a paquetes", sesion: true },
  { patron: ROUTES.adminWholesalers, nombre: "a mayoristas", sesion: true },
  { patron: ROUTES.adminUsers, nombre: "a usuarios", sesion: true },
  { patron: ROUTES.adminQueue, nombre: "al monitor", sesion: true },
  { patron: ROUTES.adminTrash, nombre: "a la papelera", sesion: true },
  { patron: ROUTES.adminProfile, nombre: "a mi perfil", sesion: true },
  { patron: ROUTES.adminSettings, nombre: "a configuración", sesion: true },
];

const ALIAS: Record<string, string> = ASCII_ALIASES;

const buscar = (pathname: string) => {
  const ruta = rutaLegible(pathname);
  return DESTINOS.find(({ patron }) => matchPath(patron, ALIAS[ruta] ?? ruta));
};

export const nombreDeDestino = (pathname: string) => buscar(pathname)?.nombre;

/**
 * La última página **distinta** que se vio y a la que todavía se puede entrar.
 *
 * Distinta por ruta: abrir un ancla o pulsar dos veces la misma tarjeta deja
 * entradas de la misma página, y "Volver" no puede dejarte donde estabas.
 */
export const destinoDeVuelta = (
  previas: Previa[],
  pathname: string,
  haySesion: boolean,
) => {
  const aqui = rutaLegible(pathname);
  for (const previa of previas) {
    if (rutaLegible(previa.ruta) === aqui) continue;
    const destino = buscar(previa.ruta);
    if (!destino) continue;
    if (destino.sesion !== undefined && destino.sesion !== haySesion) continue;
    return { ...previa, nombre: destino.nombre };
  }
  return null;
};
