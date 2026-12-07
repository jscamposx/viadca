import { clsx, type ClassValue } from "clsx";
import { extendTailwindMerge } from "tailwind-merge";

/**
 * tailwind-merge no conoce nuestros tokens, así que hay que declarárselos.
 */
const twMerge = extendTailwindMerge<"rounded" | "shadow">({
  extend: {
    classGroups: {
      rounded: [{ rounded: ["control", "popover", "card"] }],
      shadow: [{ shadow: ["dialog", "popover"] }],
    },
  },
});

/**
 * Combina clases de Tailwind resolviendo conflictos: la última gana.
 */
export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs));
}
