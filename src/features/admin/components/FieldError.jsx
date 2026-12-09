import { cn } from "@/shared/utils/cn";

/**
 * El mensaje de Zod bajo su campo. Nada si el campo está bien.
 *
 * Recibe el error de React Hook Form (`errors.titulo`), no su texto: así
 * el que lo usa no tiene que acordarse de entrar a `.message`. Lo que se
 * le pase como hijo va delante del mensaje, que es donde `PricingForm`
 * pone su icono.
 */
const FieldError = ({ error, className, children }) =>
  error?.message ? (
    <p className={cn("mt-1 text-xs text-destructive", className)}>
      {children}
      {error.message}
    </p>
  ) : null;

export default FieldError;
