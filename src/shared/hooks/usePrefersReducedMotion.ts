import { useSyncExternalStore } from "react";
import { prefiereMovimientoReducido } from "@/shared/utils/viewTransition";

const CONSULTA_MOVIMIENTO = "(prefers-reduced-motion: reduce)";

const suscribir = (onChange: () => void) => {
  if (typeof window === "undefined") return () => {};

  const mq =
    typeof window.matchMedia === "function"
      ? window.matchMedia(CONSULTA_MOVIMIENTO)
      : null;

  if (mq && typeof mq.addEventListener === "function") {
    mq.addEventListener("change", onChange);
  }

  const observer =
    typeof MutationObserver !== "undefined" && typeof document !== "undefined"
      ? new MutationObserver(onChange)
      : null;

  observer?.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["data-movimiento"],
  });

  return () => {
    if (mq && typeof mq.removeEventListener === "function") {
      mq.removeEventListener("change", onChange);
    }
    observer?.disconnect();
  };
};

const obtenerInstantaneaServidor = () => false;

/**
 * Suscribe a la preferencia efectiva de movimiento reducido (`data-movimiento`
 * o `(prefers-reduced-motion: reduce)` del sistema).
 */
export function usePrefersReducedMotion(): boolean {
  return useSyncExternalStore(
    suscribir,
    prefiereMovimientoReducido,
    obtenerInstantaneaServidor,
  );
}
