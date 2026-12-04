import { clsx } from "clsx";
import { twMerge } from "tailwind-merge";

/**
 * Combina clases de Tailwind resolviendo conflictos: la última gana.
 *
 *   cn("px-2 py-1", isLarge && "px-4")        -> "py-1 px-4"
 *   cn("bg-card", className)                  -> el className de fuera pisa
 *
 * Úsalo SIEMPRE que haya clases condicionales o un `className` que entre por
 * props (regla 4.1). Sin twMerge, `${className}` solo concatena y la clase
 * que gana depende del orden en que Tailwind las emitió, no del orden en que
 * las escribiste.
 */
export function cn(...inputs) {
  return twMerge(clsx(inputs));
}
