import { clsx, type ClassValue } from "clsx";
import { extendTailwindMerge } from "tailwind-merge";

/**
 * tailwind-merge no conoce nuestros tokens, así que hay que declarárselos.
 */
const twMerge = extendTailwindMerge<"rounded" | "shadow" | "animate">({
  extend: {
    classGroups: {
      rounded: [{ rounded: ["control", "popover", "card"] }],
      shadow: [{ shadow: ["dialog", "popover"] }],
      /**
       * Las animaciones de ventana del diálogo. Sin declararlas, twMerge
       * no las ve como parte del grupo `animate-*` —solo conoce sus
       * cinco valores de fábrica— y deja **las dos** puestas: un
       * `className="animate-pulse"` de un consumidor no resolvería
       * contra `animate-ventana-entra`, y cuál gana lo decidiría el
       * orden del CSS. Lo mismo que pasaba con `rounded-card`.
       * Hay una prueba de las dos cosas: que con la misma variante la
       * última gana, y que con variantes distintas —que es como van
       * entrar y salir— sobreviven las dos.
       */
      animate: [
        {
          animate: [
            "ventana-entra",
            "ventana-sale",
            "velo-entra",
            "velo-sale",
            "toast-progress",
          ],
        },
      ],
    },
  },
});

/**
 * Combina clases de Tailwind resolviendo conflictos: la última gana.
 */
export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs));
}
