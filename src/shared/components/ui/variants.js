import { cva } from "class-variance-authority";

/**
 * Las definiciones de cva viven aparte de los componentes a propósito: un
 * módulo que exporta un componente Y una función rompe Fast Refresh
 * (react-refresh/only-export-components).
 *
 * Además así se pueden aplicar los estilos a otro elemento sin arrastrar el
 * componente, que es justo lo que hace falta para que un <Link> parezca un
 * botón:  className={buttonVariants({ variant: "suggested" })}
 */

/** Botón Adwaita. Los nombres de variante son los de libadwaita. */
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
      pill: { true: "rounded-full", false: "rounded-control" },
    },
    defaultVariants: { variant: "default", size: "md", pill: false },
  },
);

/** Superficie de tarjeta. Adwaita es plano: borde de 1px, sin sombra. */
export const cardVariants = cva("rounded-card bg-card text-fg", {
  variants: {
    variant: {
      default: "border border-border-subtle",
      elevated: "border border-border-subtle shadow-popover",
      flat: "",
    },
    padding: { none: "", sm: "p-3", md: "p-4", lg: "p-6" },
  },
  defaultVariants: { variant: "default", padding: "md" },
});

export const badgeVariants = cva(
  "inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium",
  {
    variants: {
      tone: {
        neutral: "bg-divider text-fg",
        accent: "bg-accent-bg text-accent-fg",
        destructive: "bg-destructive-bg text-destructive-fg",
        warning: "bg-warning-bg text-warning-fg",
        success: "bg-success-bg text-success-fg",
      },
    },
    defaultVariants: { tone: "neutral" },
  },
);
