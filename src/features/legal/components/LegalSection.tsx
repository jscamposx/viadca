import type { ComponentPropsWithoutRef } from "react";
import { cn } from "@/shared/utils/cn";

/**
 * Bloque de contenido de una página legal.
 *
 * Sustituye al `sectionClass` que estaba copiado idéntico en las tres
 * páginas. Plano al estilo Adwaita: borde de 1px, sin la sombra que crecía
 * al pasar el ratón sobre un bloque de texto que no es interactivo.
 */
const LegalSection = ({
  className,
  ...props
}: ComponentPropsWithoutRef<"section">) => (
  <section
    className={cn(
      "border-b border-border-subtle bg-card p-6 md:rounded-card md:border md:p-10",
      "h-full",
      className,
    )}
    {...props}
  />
);

export default LegalSection;
