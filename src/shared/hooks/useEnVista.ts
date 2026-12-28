import { useCallback, useState } from "react";

/**
 * Si un elemento se está viendo, y lo sigue diciendo cuando deja de verse.
 *
 * Existe para las animaciones CSS infinitas, que recalculan estilos aunque la
 * página esté quieta, **se vean o no**: React escucha `animationiteration` en la
 * raíz, así que cada vuelta de cada una despierta al hilo principal. Con esto la
 * clase de animación se pone solo mientras sirve; a la vista cuesta lo mismo.
 */
export function useEnVista() {
  const [enVista, setEnVista] = useState(false);

  const ref = useCallback((nodo: HTMLElement | null) => {
    if (!nodo || typeof IntersectionObserver === "undefined") return;
    const observador = new IntersectionObserver((entradas) => {
      const ultima = entradas[entradas.length - 1];
      if (ultima) setEnVista(ultima.isIntersecting);
    });
    observador.observe(nodo);
    return () => observador.disconnect();
  }, []);

  return [ref, enVista] as const;
}
