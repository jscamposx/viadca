import { forwardRef } from "react";
import { cn } from "@/shared/utils/cn";

/**
 * El patrón de "boxed list" de GNOME: un contenedor redondeado cuyas filas
 * se separan con divisores de 1px en vez de con tarjetas sueltas y sombras.
 * Es lo que las tablas y los formularios del admin están imitando a mano.
 */
export const BoxedList = forwardRef(({ className, ...props }, ref) => (
  <div
    ref={ref}
    className={cn(
      "divide-y divide-divider overflow-hidden rounded-card border border-border-subtle bg-card",
      className,
    )}
    {...props}
  />
));

BoxedList.displayName = "BoxedList";

/**
 * Fila de una BoxedList. Con `as="button"` o `as={Link}` se vuelve
 * interactiva de forma accesible — nunca un <div onClick> (regla 4.3).
 */
export const BoxedListRow = forwardRef(
  ({ className, as: Tag = "div", interactive, ...props }, ref) => {
    const isInteractive = interactive ?? Tag !== "div";
    return (
      <Tag
        ref={ref}
        className={cn(
          "flex w-full items-center gap-3 px-4 py-3 text-left",
          isInteractive &&
            "cursor-pointer transition-colors hover:bg-window focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent",
          className,
        )}
        {...props}
      />
    );
  },
);

BoxedListRow.displayName = "BoxedListRow";
