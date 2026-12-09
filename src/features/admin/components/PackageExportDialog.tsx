import { FiDownload, FiFileText } from "react-icons/fi";

/**
 * Elegir formato al exportar un paquete: cotización en PDF o datos en Excel.
 *
 * Ojo: es un modal hecho a mano, sin trampa de foco ni cierre con Escape.
 * Los otros diálogos del panel ya van sobre Radix (`ConfirmDialog`); este
 * se quedó fuera y es deuda conocida, no una decisión.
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
}) => {
  if (!abierto) return null;

  return (
    <div className="animate-fadeIn fixed inset-0 z-50 flex items-center justify-center p-4">
      <button
        type="button"
        aria-label="Cerrar"
        onClick={onCerrar}
        className="absolute inset-0 bg-black/50 backdrop-blur-sm"
      />
      <div className="animate-scaleIn relative w-full max-w-md rounded-card bg-card shadow-dialog transition-all">
        <div className="rounded-t-card bg-accent-bg px-6 py-4">
          <h3 className="flex items-center gap-2 text-xl font-bold text-white">
            <FiDownload className="h-5 w-5" />
            Exportar Paquete
          </h3>
          {/* Va sobre la banda de acento: el azul de marca sobre azul de
              marca no se leía. */}
          {titulo && (
            <p className="mt-1 truncate text-sm text-white/80">{titulo}</p>
          )}
        </div>

        <div className="p-6">
          <p className="mb-6 text-center text-muted">
            Selecciona el formato de exportación
          </p>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <button
              type="button"
              onClick={() => onExportar("pdf")}
              className="group flex transform flex-col items-center justify-center gap-2 rounded-card bg-destructive-bg px-4 py-4 font-semibold text-white transition-all duration-300 hover:scale-105"
            >
              <FiFileText className="h-8 w-8 transition-transform group-hover:scale-110" />
              <span className="text-sm">Cotización PDF</span>
              <span className="text-xs opacity-90">Documento profesional</span>
            </button>

            <button
              type="button"
              onClick={() => onExportar("excel")}
              className="group flex transform flex-col items-center justify-center gap-2 rounded-card bg-success-bg px-4 py-4 font-semibold text-success-fg transition-all duration-300 hover:scale-105"
            >
              <FiDownload className="h-8 w-8 transition-all group-hover:translate-y-1 group-hover:scale-110" />
              <span className="text-sm">Datos Excel</span>
              <span className="text-xs opacity-90">Hoja de cálculo</span>
            </button>
          </div>

          <button
            type="button"
            onClick={onCerrar}
            className="mt-4 w-full rounded-card bg-divider px-4 py-3 font-medium text-fg transition-all duration-200 hover:bg-divider"
          >
            Cancelar
          </button>
        </div>
      </div>
    </div>
  );
};

export default PackageExportDialog;
