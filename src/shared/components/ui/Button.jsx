import { forwardRef } from "react";
import { cva } from "class-variance-authority";
import { cn } from "../../utils/cn";

/**
 * Botón Adwaita. Las variantes siguen los nombres de libadwaita:
 * `suggested` es la acción principal, `destructive` la que borra,
 * `flat` la que no lleva relleno ni borde (barras de herramientas).
 */
export const buttonVariants = cva(
  [
    "inline-flex items-center justify-center gap-2 font-medium whitespace-nowrap",
    "transition-colors select-none",
    "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent",
    "disabled:pointer-events-none disabled:opacity-50",
  ],
  {
    variants: {
      variant: {
        default: "border border-border-subtle bg-card text-fg hover:bg-window",
        suggested: "bg-accent-bg text-accent-fg hover:bg-accent-bg-hover",
        destructive:
          "bg-destructive-bg text-destructive-fg hover:brightness-110",
        flat: "bg-transparent text-fg hover:bg-divider",
      },
      size: {
        sm: "h-8 px-3 text-sm",
        md: "h-10 px-4 text-sm",
        lg: "h-12 px-6 text-base",
        icon: "h-10 w-10",
      },
      pill: {
        true: "rounded-full",
        false: "rounded-control",
      },
    },
    defaultVariants: { variant: "default", size: "md", pill: false },
  },
);

const Button = forwardRef(
  ({ className, variant, size, pill, type = "button", ...props }, ref) => (
    <button
      ref={ref}
      type={type}
      className={cn(buttonVariants({ variant, size, pill }), className)}
      {...props}
    />
  ),
);

Button.displayName = "Button";

export default Button;
