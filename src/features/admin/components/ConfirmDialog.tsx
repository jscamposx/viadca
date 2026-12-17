import { FiAlertTriangle, FiCheck, FiTrash2 } from "react-icons/fi";
import { Button } from "@/shared/components/ui";
import {
  Dialog,
  DialogClose,
  DialogContent,
} from "@/shared/components/ui/Dialog";
import { cn } from "@/shared/utils/cn";
import type { ComponentProps } from "react";

/** Los cuatro tonos que puede tener el dialogo. */
type TonoDeDialogo = "danger" | "warning" | "info" | "success";

const ESTILOS: Record<
  TonoDeDialogo,
  {
    Icon: typeof FiTrash2;
    tono: string;
    fondo: string;
    borde: string;
    variante: ComponentProps<typeof Button>["variant"];
  }
> = {
  danger: {
    Icon: FiTrash2,
    tono: "text-destructive",
    fondo: "bg-destructive/10",
    borde: "border-destructive/25",
    variante: "destructive",
  },
  warning: {
    Icon: FiAlertTriangle,
    tono: "text-warning",
    fondo: "bg-warning/10",
    borde: "border-warning/25",
    variante: "suggested",
  },
  info: {
    Icon: FiCheck,
    tono: "text-accent",
    fondo: "bg-accent/10",
    borde: "border-accent/25",
    variante: "suggested",
  },
  success: {
    Icon: FiCheck,
    tono: "text-success",
    fondo: "bg-success/10",
    borde: "border-success/25",
    variante: "suggested",
  },
};

/**
 * Diálogo de confirmación. Sobre Radix: antes el fondo era un <div onClick>
 * que cerraba al pulsar fuera, sin atrapar el foco ni responder a Escape, y
 * el contenido tenía otro <div onClick> solo para frenar la propagación.
 */
const ConfirmDialog = ({
  isOpen,
  onClose,
  onConfirm,
  title = "Confirmar eliminación",
  message = "¿Estás seguro de que quieres eliminar este elemento?",
  confirmText = "Eliminar",
  cancelText = "Cancelar",
  type = "danger",
  itemName = "",
}: {
  isOpen?: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title?: string;
  message?: string;
  confirmText?: string;
  cancelText?: string;
  type?: TonoDeDialogo;
  itemName?: string;
}) => {
  const estilo = ESTILOS[type] ?? ESTILOS.danger;

  const confirmar = () => {
    onConfirm();
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={(abierto) => !abierto && onClose()}>
      <DialogContent
        title={title}
        description={message}
        showClose={false}
        className={cn(
          "flex max-h-[calc(100dvh-2rem)] flex-col overflow-hidden p-0",
          estilo.borde,
        )}
      >
        <div className="flex items-center gap-3 border-b border-border-subtle p-4 sm:gap-4 sm:p-6">
          <span
            className={cn("shrink-0 rounded-full p-2.5 sm:p-3", estilo.fondo)}
            aria-hidden="true"
          >
            <estilo.Icon className={cn("h-5 w-5 sm:h-6 sm:w-6", estilo.tono)} />
          </span>
          <h2 className="min-w-0 text-base font-semibold break-words text-fg sm:text-lg">
            {title}
          </h2>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto p-4 sm:p-6">
          <p className="leading-relaxed break-words text-muted">
            {message}
            {itemName && (
              <span className="mt-2 block font-medium break-words text-fg">
                «{itemName}»
              </span>
            )}
          </p>
          <p className="mt-3 text-sm text-muted">
            Esta acción no se puede deshacer.
          </p>
        </div>

        <div className="flex flex-col-reverse gap-2 border-t border-border-subtle bg-window p-4 sm:flex-row sm:items-center sm:justify-end sm:gap-3 sm:p-6">
          <DialogClose asChild>
            <Button className="w-full sm:w-auto">{cancelText}</Button>
          </DialogClose>
          <Button
            variant={estilo.variante}
            onClick={confirmar}
            className="w-full sm:w-auto"
          >
            {confirmText}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default ConfirmDialog;
