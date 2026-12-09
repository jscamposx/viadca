import type { RefObject } from "react";

/** Un enlace de ruta de la barra. */
export type NavLink = { to: string; label: string };

/** Un ancla a una sección de la página actual. */
export type SectionLink = { id: string; label: string };

/**
 * Lo que la barra lee del usuario.
 *
 * Es más laxo que `Usuario` a propósito: `useDisplayUser` encadena los
 * fallbacks que ya existían (`nombre`, `name`, `usuario`, `username`, la
 * parte local del correo) y ninguno de ellos está garantizado.
 */
export type UsuarioVisible = {
  nombre?: string | null;
  name?: string | null;
  usuario?: string | null;
  username?: string | null;
  email?: string | null;
  correo?: string | null;
  rol?: string | null;
} | null;

/** Lo que UnifiedNav reparte a las dos zonas de cuenta. */
export type DatosUsuarioNav = {
  autenticado: boolean;
  esAdmin: boolean;
  displayName: string;
  displayEmail: string | null;
  userInitial: string;
  onLogout: () => void | Promise<void>;
};

export type RefDeElemento<T extends HTMLElement = HTMLElement> =
  RefObject<T | null>;
