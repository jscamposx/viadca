import { useRef } from "react";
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
 *
 * **El movimiento de abrir y cerrar** viene del sistema portado de "Casa
 * Inteligente" (ver `animations.css`, "Ventanas que se abren"). Se engancha
 * por `data-state`, que es el atributo que Radix pone en `Content` y
 * `Overlay`, y **no hace falta nada más**: `@radix-ui/react-presence` mira
 * si el nodo tiene una animación CSS en curso y espera su `animationend`
 * antes de desmontar. Por eso el cierre se ve, que es justo la parte que
 * en el proyecto original hay que resolver a mano —ahí el `<dialog>`
 * nativo se cierra de golpe, y su `useAnimatedDialog` tiene que esperar a
 * `getAnimations()` con un `flushSync` y un plazo de respaldo—. Aquí esa
 * máquina ya está dentro de Radix.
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
  onOpenAutoFocus,
  onCloseAutoFocus,
  ...props
}: DialogContentProps) => {
  // Radix solo devuelve el foco a su propio `Trigger`, y aquí los diálogos se
  // abren por estado: sin esto, al cerrar el foco se pierde en `<body>`.
  const abridor = useRef<HTMLElement | null>(null);

  return (
    <RadixDialog.Portal>
      <RadixDialog.Overlay
        className={cn(
          "fixed inset-0 z-[2000] bg-black/50 backdrop-blur-sm",
          "data-[state=open]:animate-velo-entra",
          "data-[state=closed]:animate-velo-sale",
        )}
      />
      <RadixDialog.Content
        className={cn(
          "overflow-hidden rounded-card border-border-subtle bg-card shadow-dialog",
          "fixed top-1/2 left-1/2 z-[2001] max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-md",
          "-translate-x-1/2 -translate-y-1/2 border",
          "focus:outline-none",
          // El centrado y la escala no se pisan, y conviene saber por qué
          // en vez de confiar en que funciona. **Medido en el CSS del
          // build**: `-translate-x-1/2` de Tailwind 4 emite
          // `translate: var(--tw-translate-x) var(--tw-translate-y)` — la
          // propiedad `translate` suelta, no `transform`. Los keyframes de
          // ventana escriben `transform: scale(...)`, que es otra
          // propiedad, así que el navegador compone las dos: `translate`
          // centra y `transform` escala respecto al centro ya aplicado.
          // Si algún día el centrado pasara a `transform`, el keyframe lo
          // pisaría y el diálogo saltaría a la esquina al animar.
          "data-[state=open]:animate-ventana-entra",
          "data-[state=closed]:animate-ventana-sale",
          className,
        )}
        onOpenAutoFocus={(e) => {
          abridor.current =
            document.activeElement instanceof HTMLElement
              ? document.activeElement
              : null;
          onOpenAutoFocus?.(e);
        }}
        onCloseAutoFocus={(e) => {
          onCloseAutoFocus?.(e);
          if (e.defaultPrevented) return;
          e.preventDefault();
          abridor.current?.focus();
        }}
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
};

export const DialogClose = RadixDialog.Close;
