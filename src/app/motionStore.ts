import { create } from "zustand";

/**
 * Preferencia global de animaciones y movimiento del sitio, persistida en
 * `localStorage`.
 *
 * Sigue el mismo modelo de tres estados que `themeStore`: `sistema` es el
 * valor por defecto y delega en `(prefers-reduced-motion: reduce)`, mientras
 * que `normal` y `reducido` fijan explícitamente el atributo `data-movimiento`
 * sobre `<html>` para prevalecer sobre el sistema operativo.
 */
export const PREFERENCIAS_DE_MOVIMIENTO = [
  "sistema",
  "normal",
  "reducido",
] as const;

export type PreferenciaDeMovimiento =
  (typeof PREFERENCIAS_DE_MOVIMIENTO)[number];

const CLAVE_DE_MOVIMIENTO = "viadca_movimiento";

const esPreferenciaDeMovimiento = (
  valor: unknown,
): valor is PreferenciaDeMovimiento =>
  typeof valor === "string" &&
  (PREFERENCIAS_DE_MOVIMIENTO as readonly string[]).includes(valor);

export const leerMovimientoGuardado = (): PreferenciaDeMovimiento => {
  if (typeof window === "undefined") return "sistema";
  try {
    const guardado: unknown = window.localStorage.getItem(CLAVE_DE_MOVIMIENTO);
    return esPreferenciaDeMovimiento(guardado) ? guardado : "sistema";
  } catch {
    return "sistema";
  }
};

const guardarMovimiento = (preferencia: PreferenciaDeMovimiento) => {
  if (typeof window === "undefined") return;
  try {
    if (preferencia === "sistema") {
      window.localStorage.removeItem(CLAVE_DE_MOVIMIENTO);
    } else {
      window.localStorage.setItem(CLAVE_DE_MOVIMIENTO, preferencia);
    }
  } catch {
    // Si el almacenamiento está bloqueado, se aplica en esta visita sin persistir.
  }
};

/**
 * Escribe `data-movimiento` en `<html>`.
 *
 * `sistema` borra el atributo para devolver el control al `@media
 * (prefers-reduced-motion: reduce)` del CSS y a `matchMedia`.
 */
export const aplicarMovimiento = (preferencia: PreferenciaDeMovimiento) => {
  if (typeof document === "undefined") return;
  const raiz = document.documentElement;
  if (preferencia === "sistema") {
    delete raiz.dataset.movimiento;
    return;
  }
  raiz.dataset.movimiento = preferencia;
};

/** Traduce la preferencia al prop `reducedMotion` de Framer Motion `<MotionConfig>`. */
export const reducedMotionDe = (
  preferencia: PreferenciaDeMovimiento,
): "always" | "never" | "user" => {
  if (preferencia === "reducido") return "always";
  if (preferencia === "normal") return "never";
  return "user";
};

export type MotionStore = {
  preferencia: PreferenciaDeMovimiento;
  cambiarMovimiento: (preferencia: PreferenciaDeMovimiento) => void;
};

export const useMotionStore = create<MotionStore>((set) => ({
  preferencia: leerMovimientoGuardado(),

  cambiarMovimiento: (preferencia) => {
    guardarMovimiento(preferencia);
    aplicarMovimiento(preferencia);
    set({ preferencia });
  },
}));
