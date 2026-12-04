import { cva } from "class-variance-authority";

/**
 * Variantes de la navegación pública.
 *
 * `onImage` es el caso que Adwaita no contempla: la cabecera flotando sobre
 * la foto del héroe, donde el texto tiene que ser claro y llevar un velo
 * detrás para que se lea. Fuera de ese caso, todo va con tokens.
 */

export const headerVariants = cva(
  "fixed inset-x-0 top-0 z-50 transition-colors duration-300",
  {
    variants: {
      surface: {
        solid: "border-b border-border-subtle bg-headerbar",
        transparent: "bg-transparent",
      },
    },
    defaultVariants: { surface: "solid" },
  },
);

/** Enlace de la barra en escritorio. */
export const navLinkVariants = cva(
  [
    "relative rounded-control px-3 py-2 text-sm font-medium transition-colors",
    "focus-visible:outline-2 focus-visible:outline-offset-2",
  ],
  {
    variants: {
      onImage: {
        true: "focus-visible:outline-white",
        false: "focus-visible:outline-accent",
      },
      active: { true: "", false: "" },
    },
    compoundVariants: [
      { onImage: false, active: true, class: "bg-accent/10 text-accent" },
      { onImage: false, active: false, class: "text-fg hover:bg-divider" },
      { onImage: true, active: true, class: "bg-white/20 text-white" },
      {
        onImage: true,
        active: false,
        class: "text-white/90 hover:bg-white/10 hover:text-white",
      },
    ],
    defaultVariants: { onImage: false, active: false },
  },
);

/** Fila del panel móvil y del menú de usuario. */
export const navRowVariants = cva(
  [
    "flex w-full items-center gap-3 rounded-control px-3 py-2.5 text-left text-sm",
    "transition-colors focus-visible:outline-2 focus-visible:outline-accent",
    "focus-visible:-outline-offset-2",
  ],
  {
    variants: {
      active: {
        true: "bg-accent-bg font-medium text-accent-fg",
        false: "text-fg hover:bg-divider",
      },
      danger: { true: "", false: "" },
    },
    compoundVariants: [
      {
        active: false,
        danger: true,
        class: "text-destructive hover:bg-destructive/10",
      },
    ],
    defaultVariants: { active: false, danger: false },
  },
);

/** Botón que abre el menú de usuario en escritorio. */
export const userButtonVariants = cva(
  [
    "flex items-center gap-2 rounded-full border px-2 py-1.5 text-sm transition-colors",
    "focus-visible:outline-2 focus-visible:outline-offset-2",
  ],
  {
    variants: {
      onImage: {
        true: "border-white/40 text-white hover:bg-white/15 focus-visible:outline-white",
        false:
          "border-border-subtle text-fg hover:bg-divider focus-visible:outline-accent",
      },
      open: { true: "", false: "" },
    },
    compoundVariants: [
      { onImage: false, open: true, class: "bg-divider" },
      { onImage: true, open: true, class: "bg-white/20" },
    ],
    defaultVariants: { onImage: false, open: false },
  },
);
