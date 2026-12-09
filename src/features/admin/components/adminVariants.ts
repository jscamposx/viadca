import { cva } from "class-variance-authority";

/** Tamaños del avatar. Antes era un objeto `sizeClasses` indexado a mano. */
export const avatarVariants = cva("", {
  variants: {
    size: {
      sm: "h-8 w-8 text-sm",
      md: "h-10 w-10 text-base",
      lg: "h-12 w-12 text-lg",
    },
  },
  defaultVariants: { size: "md" },
});
