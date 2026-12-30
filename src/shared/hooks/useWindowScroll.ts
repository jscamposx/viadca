import { useCallback, useSyncExternalStore } from "react";

function suscribirScroll(onChange: () => void) {
  if (typeof window === "undefined") return () => {};
  window.addEventListener("scroll", onChange, { passive: true });
  return () => window.removeEventListener("scroll", onChange);
}

const snapshotBoolServidor = () => false;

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
