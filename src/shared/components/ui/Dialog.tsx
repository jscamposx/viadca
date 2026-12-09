import * as RadixDialog from "@radix-ui/react-dialog";
import type { ComponentPropsWithoutRef, ReactNode } from "react";
import { FiX } from "react-icons/fi";
import { cn } from "@/shared/utils/cn";
import Button from "./Button";

/**
 * Diálogo sobre las primitivas de Radix.
 *
 * Radix aporta lo que estaba roto en los diálogos hechos a mano: atrapa el
 * foco dentro, cierra con Escape, devuelve el foco al elemento que lo abrió
 * y marca el resto de la página como inerte para lectores de pantalla.
 * El estilo sigue siendo nuestro: Radix no trae CSS.
 */
export type DialogProps = {
  open?: boolean;
  onOpenChange?: (abierto: boolean) => void;
  children?: ReactNode;
};

export const Dialog = ({ open, onOpenChange, children }: DialogProps) => (
  <RadixDialog.Root open={open} onOpenChange={onOpenChange}>
    {children}
  </RadixDialog.Root>
);

export type DialogContentProps = ComponentPropsWithoutRef<
  typeof RadixDialog.Content
> & {
  /** Para lectores de pantalla: Radix exige un título accesible. */
  title?: ReactNode;
  description?: ReactNode;
  showClose?: boolean;
};

export const DialogContent = ({
  className,
  title,
  description,
  showClose = true,
  children,
  ...props
}: DialogContentProps) => (
  <RadixDialog.Portal>
    <RadixDialog.Overlay className="fixed inset-0 z-[2000] bg-black/50" />
    <RadixDialog.Content
      className={cn(
        "rounded-card border-border-subtle bg-card shadow-dialog",
        "fixed top-1/2 left-1/2 z-[2001] w-[calc(100%-2rem)] max-w-md",
        "-translate-x-1/2 -translate-y-1/2 border",
        "focus:outline-none",
        className,
      )}
      {...props}
    >
      {title && (
        <RadixDialog.Title className="sr-only">{title}</RadixDialog.Title>
      )}
      {description && (
        <RadixDialog.Description className="sr-only">
          {description}
        </RadixDialog.Description>
      )}
      {children}
      {showClose && (
        <RadixDialog.Close asChild>
          <Button
            variant="flat"
            size="icon"
            aria-label="Cerrar"
            className="absolute top-3 right-3"
          >
            <FiX className="h-5 w-5" aria-hidden="true" />
          </Button>
        </RadixDialog.Close>
      )}
    </RadixDialog.Content>
  </RadixDialog.Portal>
);

export const DialogClose = RadixDialog.Close;
