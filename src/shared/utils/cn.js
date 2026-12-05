import { clsx } from "clsx";
import { extendTailwindMerge } from "tailwind-merge";

/**
 * tailwind-merge no conoce nuestros tokens, asi que hay que declararselos.
 *
 * Sin esto, `cn("rounded-card", "rounded-full")` devuelve LAS DOS clases:
 * twMerge no sabe que `rounded-card` es un radio, no lo ve en conflicto con
 * `rounded-full` y deja que gane la que Tailwind haya emitido despues. O
 * sea, justo el bug que cn() existe para evitar.
 *
 * Los colores no hacen falta: twMerge agrupa cualquier `bg-*` / `text-*`
 * como color por defecto. Lo que no reconoce son las escalas propias.
 */
const twMerge = extendTailwindMerge({
  extend: {
    classGroups: {
      rounded: [{ rounded: ["control", "popover", "card"] }],
      shadow: [{ shadow: ["dialog", "popover"] }],
    },
  },
});

/**
 * Combina clases de Tailwind resolviendo conflictos: la última gana.
 *
 *   cn("px-2 py-1", isLarge && "px-4")   -> "py-1 px-4"
 *   cn("bg-card", className)             -> el className de fuera pisa
 *
 * Úsalo SIEMPRE que haya clases condicionales o un `className` que entre
 * por props (regla 4.1).
 */
export function cn(...inputs) {
  return twMerge(clsx(inputs));
}
