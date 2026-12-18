import { useCallback, useSyncExternalStore } from "react";

const snapshotServidor = () => false;

/**
 * Suscribe a una media query sin duplicar estado ni `useEffect` en los
 * componentes consumidores.
 */
export function useMediaQuery(query: string): boolean {
  const suscribir = useCallback(
    (onChange: () => void) => {
      if (
        typeof window === "undefined" ||
        typeof window.matchMedia !== "function"
      ) {
        return () => {};
      }
      const mq = window.matchMedia(query);
      if (typeof mq.addEventListener === "function") {
        mq.addEventListener("change", onChange);
        return () => mq.removeEventListener("change", onChange);
      }
      return () => {};
    },
    [query],
  );

  const obtenerSnapshot = useCallback(() => {
    if (
      typeof window === "undefined" ||
      typeof window.matchMedia !== "function"
    ) {
      return false;
    }
    return window.matchMedia(query).matches;
  }, [query]);

  return useSyncExternalStore(suscribir, obtenerSnapshot, snapshotServidor);
}
