import { useCallback, useSyncExternalStore } from "react";

function suscribirScroll(onChange: () => void) {
  if (typeof window === "undefined") return () => {};
  window.addEventListener("scroll", onChange, { passive: true });
  return () => window.removeEventListener("scroll", onChange);
}

const snapshotBoolServidor = () => false;
const snapshotNumeroServidor = () => 0;

/**
 * Indica si el desplazamiento vertical actual supera el umbral dado.
 */
export function useScrolledPast(threshold: number): boolean {
  const obtenerSnapshot = useCallback(
    () => typeof window !== "undefined" && window.scrollY > threshold,
    [threshold],
  );
  return useSyncExternalStore(
    suscribirScroll,
    obtenerSnapshot,
    snapshotBoolServidor,
  );
}

/**
 * Devuelve `window.scrollY` sincronizado mediante `useSyncExternalStore`.
 */
export function useScrollY(): number {
  const obtenerSnapshot = useCallback(
    () => (typeof window !== "undefined" ? window.scrollY : 0),
    [],
  );
  return useSyncExternalStore(
    suscribirScroll,
    obtenerSnapshot,
    snapshotNumeroServidor,
  );
}
