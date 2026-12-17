import { FiDownload, FiFileText } from "react-icons/fi";
import { Button } from "@/shared/components/ui";
import {
  Dialog,
  DialogClose,
  DialogContent,
} from "@/shared/components/ui/Dialog";

/**
 * Diálogo para elegir el formato al exportar un paquete: cotización en PDF o
 * datos en Excel. Construido sobre la primitiva Radix (`Dialog`) con la misma
 * estructura visual que `ConfirmDialog`.
 */
const PackageExportDialog = ({
  abierto,
  titulo,
  onCerrar,
  onExportar,
}: {
  abierto?: boolean;
  titulo?: string | null;
  onCerrar: () => void;
  onExportar: (formato: "pdf" | "excel") => void;
}) => (
  <Dialog open={abierto} onOpenChange={(open) => !open && onCerrar()}>
    <DialogContent
      title="Exportar paquete"
      description="Selecciona el formato de exportación"
      showClose={false}
      className="flex max-h-[calc(100dvh-2rem)] flex-col overflow-hidden border-accent/25 p-0"
    >
      <div className="flex items-center gap-3 border-b border-border-subtle p-4 sm:gap-4 sm:p-6">
        <span
          className="shrink-0 rounded-full bg-accent/10 p-2.5 sm:p-3"
          aria-hidden="true"
        >
          <FiDownload className="h-5 w-5 text-accent sm:h-6 sm:w-6" />
        </span>
        <div className="min-w-0">
          <h2 className="text-base font-semibold text-fg sm:text-lg">
            Exportar paquete
          </h2>
          {titulo && (
            <p className="truncate text-sm text-muted" title={titulo}>
              {titulo}
            </p>
          )}
        </div>
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto p-4 sm:p-6">
        <p className="mb-4 leading-relaxed text-muted sm:mb-5">
          Selecciona el formato de exportación:
        </p>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <button
            type="button"
            onClick={() => onExportar("pdf")}
            className="group flex flex-col items-center justify-center gap-2 rounded-control bg-destructive-bg px-4 py-4 font-semibold text-destructive-fg transition-all duration-200 hover:-translate-y-0.5 hover:brightness-110 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            <FiFileText
              className="h-7 w-7 shrink-0 transition-transform duration-200 group-hover:scale-110"
              aria-hidden="true"
            />
            <span className="text-sm">Cotización PDF</span>
            <span className="text-xs opacity-90">Documento profesional</span>
          </button>

          <button
            type="button"
            onClick={() => onExportar("excel")}
            className="group flex flex-col items-center justify-center gap-2 rounded-control bg-success-bg px-4 py-4 font-semibold text-success-fg transition-all duration-200 hover:-translate-y-0.5 hover:brightness-105 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            <FiDownload
              className="h-7 w-7 shrink-0 transition-transform duration-200 group-hover:translate-y-0.5 group-hover:scale-110"
              aria-hidden="true"
            />
            <span className="text-sm">Datos Excel</span>
            <span className="text-xs opacity-90">Hoja de cálculo</span>
          </button>
        </div>
      </div>

      <div className="flex items-center justify-end gap-3 border-t border-border-subtle bg-window p-4 sm:p-6">
        <DialogClose asChild>
          <Button className="w-full sm:w-auto">Cancelar</Button>
        </DialogClose>
      </div>
    </DialogContent>
  </Dialog>
);

export default PackageExportDialog;
