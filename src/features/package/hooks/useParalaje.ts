import { useCallback } from "react";

/**
 * Desplaza un elemento una fracción de lo que baja la página.
 *
 * Escribe el estilo directamente y no guarda la posición como estado: es un
 * valor nuevo en cada fotograma, y el componente que lo guardara se volvería a
 * calcular, con todo lo que lleve dentro, otras tantas veces.
 */
export const useParalaje = (factor: number, activo: boolean) =>
  useCallback(
    (el: HTMLElement | null) => {
      if (!el || !activo) return;

      const mover = () => {
        el.style.transform = `translateY(${window.scrollY * factor}px)`;
      };

      // La primera vez, en el siguiente fotograma: leer `scrollY` con la página
      // recién puesta obliga a colocarla entera en ese momento.
      const primera = requestAnimationFrame(mover);
      window.addEventListener("scroll", mover, { passive: true });
      return () => {
        cancelAnimationFrame(primera);
        window.removeEventListener("scroll", mover);
        el.style.transform = "";
      };
    },
    [factor, activo],
  );
