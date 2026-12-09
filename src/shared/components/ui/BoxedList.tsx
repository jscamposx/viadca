import { forwardRef } from "react";
import type { ComponentPropsWithoutRef, ElementType } from "react";
import { cn } from "@/shared/utils/cn";

/**
 * El patrón de "boxed list" de GNOME: un contenedor redondeado cuyas filas
 * se separan con divisores de 1px en vez de con tarjetas sueltas y sombras.
 * Es lo que las tablas y los formularios del admin están imitando a mano.
 */
export const BoxedList = forwardRef<
  HTMLDivElement,
  ComponentPropsWithoutRef<"div">
>(({ className, ...props }, ref) => (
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

export type BoxedListRowProps<T extends ElementType = "div"> = {
  /** `as="button"` o `as={Link}` la vuelve interactiva de forma accesible. */
  as?: T;
  interactive?: boolean;
} & Omit<ComponentPropsWithoutRef<T>, "as">;

/**
 * Fila de una BoxedList. Con `as="button"` o `as={Link}` se vuelve
 * interactiva de forma accesible — nunca un <div onClick> (regla 4.3).
 *
 * Sin `forwardRef`: es genérica en la etiqueta que renderiza, y en React
 * 19 `ref` ya llega como una prop más, así que pasa por el spread.
 */
export const BoxedListRow = <T extends ElementType = "div">({
  className,
  as,
  interactive,
  ...props
}: BoxedListRowProps<T>) => {
  const Tag = (as ?? "div") as ElementType;
  const esInteractiva = interactive ?? Tag !== "div";

  return (
    <Tag
      className={cn(
        "flex w-full items-center gap-3 px-4 py-3 text-left",
        esInteractiva &&
          "cursor-pointer transition-colors hover:bg-window focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent",
        className,
      )}
      {...props}
    />
  );
};
