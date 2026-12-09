import type { ReactNode } from "react";
import type {
  FieldError as ErrorDeCampo,
  FieldErrorsImpl,
  Merge,
} from "react-hook-form";
import { cn } from "@/shared/utils/cn";
import { aTexto } from "@/shared/utils/aTexto";

/** Lo que da React Hook Form en `errors.<campo>`, anidados incluidos. */
type ErrorDeFormulario =
  | ErrorDeCampo
  | Merge<ErrorDeCampo, FieldErrorsImpl<Record<string, unknown>>>
  | undefined;

/**
 * El mensaje de Zod bajo su campo. Nada si el campo está bien.
 *
 * Recibe el error de React Hook Form (`errors.titulo`), no su texto: así
 * el que lo usa no tiene que acordarse de entrar a `.message`. Lo que se
 * le pase como hijo va delante del mensaje, que es donde `PricingForm`
 * pone su icono.
 */
const FieldError = ({
  error,
  className,
  children,
}: {
  error?: ErrorDeFormulario;
  className?: string;
  children?: ReactNode;
}) =>
  error?.message ? (
    <p className={cn("mt-1 text-xs text-destructive", className)}>
      {children}
      {aTexto(error.message)}
    </p>
  ) : null;

export default FieldError;
