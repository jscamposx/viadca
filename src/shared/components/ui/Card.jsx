import { forwardRef } from "react";
import { cva } from "class-variance-authority";
import { cn } from "../../utils/cn";

/**
 * Superficie de tarjeta. Adwaita es plano: por defecto un borde de 1px, sin
 * sombra. `elevated` existe solo para lo que flota de verdad (popovers).
 */
export const cardVariants = cva("rounded-card bg-card text-fg", {
  variants: {
    variant: {
      default: "border border-border-subtle",
      elevated: "border border-border-subtle shadow-popover",
      flat: "",
    },
    padding: {
      none: "",
      sm: "p-3",
      md: "p-4",
      lg: "p-6",
    },
  },
  defaultVariants: { variant: "default", padding: "md" },
});

const Card = forwardRef(({ className, variant, padding, ...props }, ref) => (
  <div
    ref={ref}
    className={cn(cardVariants({ variant, padding }), className)}
    {...props}
  />
));

Card.displayName = "Card";

export default Card;
