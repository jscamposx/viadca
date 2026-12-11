import { useEffect } from "react";

import { precargarRuta } from "@/app/perezosa";

/**
 * Al apuntar un enlace, se adelanta lo que esa navegación va a necesitar.
 *
 * Dos cosas, y las dos importan para que la transición se vea bien:
 *
 * 1. **El chunk de la ruta.** La navegación espera a tenerlo antes de cambiar
 *    de página (ver `useNavegacionAnimada`), así que adelantarlo al hover
 *    acorta esa espera, normalmente a cero.
 * 2. **Las imágenes diferidas que hay dentro del enlace.** Esta es la que se
 *    ve: las tarjetas del carrusel llevan `loading="lazy"` a partir de la
 *    tercera, así que una tarjeta que todavía no ha entrado en vista está
 *    **vacía**. La transición recorta la página nueva al rectángulo de esa
 *    tarjeta, y si la tarjeta no tiene imagen, lo que crece es un hueco gris.
 *
 * Se hace por delegación en el documento, no con un `onMouseEnter` por
 * componente: así vale para todo enlace de la app —tarjetas, nav, pie,
 * recomendados, panel— sin tocar ninguno, y sin añadir un manejador por cada
 * elemento de una lista.
 *
 * `pointerover` en vez de `mouseover` para que cuente también el lápiz, y
 * `focusin` para que quien navega con el tabulador reciba lo mismo. En táctil
 * no hay hover: ahí no se adelanta nada y la navegación espera como siempre,
 * que es el comportamiento correcto y no uno degradado.
 */
const yaApuntados = new WeakSet<Element>();

const esInterno = (enlace: HTMLAnchorElement) => {
  if (enlace.target === "_blank" || enlace.hasAttribute("download"))
    return false;
  const destino = enlace.getAttribute("href");
  if (!destino || destino.startsWith("#") || destino.startsWith("mailto:")) {
    return false;
  }
  return enlace.origin === window.location.origin;
};

const despertarImagenes = (dentro: Element) => {
  dentro.querySelectorAll("img").forEach((imagen) => {
    if (imagen.complete || imagen.loading !== "lazy") return;
    // Quitarle el diferido basta: el navegador la pide en ese momento.
    imagen.loading = "eager";
  });
};

export default function usePrecargaAlApuntar() {
  useEffect(() => {
    const apuntar = (evento: Event) => {
      const objetivo = evento.target;
      if (!(objetivo instanceof Element)) return;
      const enlace = objetivo.closest("a[href]");
      if (!(enlace instanceof HTMLAnchorElement)) return;
      if (yaApuntados.has(enlace) || !esInterno(enlace)) return;
      yaApuntados.add(enlace);

      despertarImagenes(enlace);
      void precargarRuta(new URL(enlace.href).pathname);
    };

    document.addEventListener("pointerover", apuntar, { passive: true });
    document.addEventListener("focusin", apuntar, { passive: true });
    return () => {
      document.removeEventListener("pointerover", apuntar);
      document.removeEventListener("focusin", apuntar);
    };
  }, []);
}
