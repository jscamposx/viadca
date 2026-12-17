import { useState } from "react";
import { aTexto } from "@/shared/utils/aTexto";
import {
  FiInfo,
  FiX,
  FiEye,
  FiDollarSign,
  FiImage,
  FiFileText,
  FiDatabase,
  FiUsers,
} from "react-icons/fi";
import { formatPrecio, sanitizeMoneda } from "@/shared/utils/priceUtils";
import type { AnyRecord } from "@/shared/utils/patchHelper";

// `onToggle` era una prop declarada y nunca usada, y `NewPackagePage`
// —el unico sitio que monta esto— no la pasaba: se quito.
const PatchPreview = ({
  patchPayload,
}: {
  patchPayload?: AnyRecord | null;
}) => {
  const [isVisible, setIsVisible] = useState(false);

  // Pre-procesar entradas para filtrar campos sin valor significativo
  const rawEntries = Object.entries(patchPayload || {});

  // Determinar moneda primero (antes de formatear precios) para consistencia
  const monedaPatch = sanitizeMoneda(
    aTexto(patchPayload?.moneda) || aTexto(patchPayload?.currency) || "MXN",
  );

  const isMeaningfulPrice = (value: unknown) => {
    if (value === null || value === undefined || value === "") return false;
    // Permitir 0 explícito si el usuario lo incluyó (ej: descuento = 0 para limpiar)
    if (typeof value === "number" && isNaN(value)) return false;
    return true;
  };

  // Determinar moneda a usar: si el patch incluye cambio de moneda, usarlo; si no, intentar mantener la actual
  // Reutilizamos monedaPatch declarado arriba

  const getFieldLabel = (fieldName: string) => {
    const labels: Record<string, string> = {
      titulo: "Título",
      fecha_inicio: "Fecha de inicio",
      fecha_fin: "Fecha de fin",
      precio_total: "Precio total",
      precio_original: "Precio original",
      precio_vuelo: "Precio vuelo",
      precio_hospedaje: "Precio hospedaje",
      descuento: "Descuento",
      anticipo: "Anticipo",
      personas: "Personas base",
      incluye: "Incluye",
      no_incluye: "No incluye",
      requisitos: "Requisitos",
      notas: "Notas",
      activo: "Estado del paquete",
      itinerario_texto: "Itinerario",
      origen: "Origen",
      destino: "Destino",
      destinos: "Destinos",
      mayoristasIds: "Mayoristas",
      imagenes: "Imágenes",
      hotel: "Hotel",
      moneda: "Moneda",
    };

    return labels[fieldName] || fieldName;
  };

  const getFieldValue = (fieldName: string, value: unknown) => {
    if (fieldName === "activo") {
      return value ? "Activo" : "Inactivo";
    }

    if (fieldName === "imagenes" && value === "PROCESS_IMAGES") {
      return "Modificadas";
    }

    if (fieldName === "imagenes" && value === "PROCESS_IMAGES_ORDER_ONLY") {
      return "Solo orden modificado";
    }

    if (fieldName === "hotel" && value === "PROCESS_HOTEL") {
      return "Modificado";
    }

    if (fieldName === "destinos" && Array.isArray(value)) {
      return `${value.length} destino${value.length !== 1 ? "s" : ""}`;
    }

    if (fieldName === "mayoristasIds" && Array.isArray(value)) {
      return `${value.length} mayorista${value.length !== 1 ? "s" : ""}`;
    }

    if (fieldName === "moneda") {
      return sanitizeMoneda(value as string | null | undefined);
    }

    if (fieldName === "personas") {
      if (value === null || value === undefined || value === "")
        return "Sin especificar";
      const val = parseInt(aTexto(value), 10);
      if (Number.isNaN(val) || val <= 0) return "Sin especificar";
      return `${val} viajero${val !== 1 ? "s" : ""}`;
    }

    if (
      fieldName.includes("precio") ||
      fieldName === "anticipo" ||
      fieldName === "descuento"
    ) {
      if (!isMeaningfulPrice(value)) return "Sin especificar";
      const formatted = formatPrecio(
        value as string | number | null | undefined,
        monedaPatch,
      );
      return formatted || "Sin especificar";
    }

    if (typeof value === "string" && value.length > 50) {
      return value.substring(0, 50) + "...";
    }

    if (value === null || value === undefined) return "Sin especificar";

    return aTexto(value, "Sin especificar");
  };

  // Construir lista procesada con metadata
  const processed = rawEntries
    .map(([fieldName, value]) => {
      const displayValue = getFieldValue(fieldName, value);
      return { fieldName, value, displayValue };
    })
    // Filtrar valores cuyo display es 'Sin especificar' para no mostrar ruido
    .filter((item) => item.displayValue !== "Sin especificar");

  const changeCount = processed.length;

  if (changeCount === 0) return null;

  const categoryMeta = (fieldName: string) => {
    if (
      fieldName.includes("precio") ||
      ["anticipo", "descuento"].includes(fieldName)
    ) {
      return {
        label: "Precio",
        color: "bg-success/10 text-success border-success/25",
        icon: FiDollarSign,
      };
    }
    if (fieldName === "personas") {
      return {
        label: "Capacidad",
        color: "bg-accent/10 text-accent border-accent/25",
        icon: FiUsers,
      };
    }
    if (
      ["imagenes", "hotel", "destinos", "mayoristasIds"].includes(fieldName)
    ) {
      return {
        label: "Contenido",
        color: "bg-accent/10 text-accent border-accent/25",
        icon: FiImage,
      };
    }
    if (
      [
        "incluye",
        "no_incluye",
        "requisitos",
        "notas",
        "itinerario_texto",
      ].includes(fieldName)
    ) {
      return {
        label: "Texto",
        color: "bg-accent/10 text-accent border-accent/25",
        icon: FiFileText,
      };
    }
    if (fieldName === "activo") {
      return {
        label: "Estado",
        color: "bg-warning/10 text-warning border-warning/25",
        icon: FiInfo,
      };
    }
    if (fieldName === "moneda") {
      return {
        label: "Moneda",
        color: "bg-accent/10 text-accent border-accent/25",
        icon: FiDatabase,
      };
    }
    return {
      label: "Cambio",
      color: "bg-divider text-fg border-border-subtle",
      icon: FiInfo,
    };
  };

  return (
    <div className="fixed top-16 right-3 z-30 sm:top-20 sm:right-6 lg:top-24 lg:right-8">
      <div className="relative">
        <button
          type="button"
          onClick={() => setIsVisible(!isVisible)}
          className={`flex items-center gap-2 rounded-card border-2 px-3 py-2.5 text-sm font-medium transition-all duration-300 sm:px-4 sm:py-3 sm:text-base ${
            changeCount > 0
              ? "animate-pulse border-warning bg-warning-bg text-warning-fg hover:bg-warning-bg"
              : "border-border-subtle bg-card text-muted hover:bg-window"
          }`}
        >
          <FiEye className="h-3.5 w-3.5 shrink-0 sm:h-4 sm:w-4" />
          <span className="hidden sm:inline">
            {changeCount} cambio{changeCount !== 1 ? "s" : ""}
          </span>
          <span className="sm:hidden">{changeCount}</span>
          {changeCount > 0 && (
            <div className="absolute -top-2 -right-2 h-3 w-3 animate-ping rounded-full bg-destructive-bg sm:h-4 sm:w-4"></div>
          )}
        </button>

        {isVisible && (
          <div className="absolute top-full right-0 mt-3 max-h-[calc(100dvh-9rem)] w-80 max-w-[calc(100vw-1.5rem)] overflow-y-auto rounded-card border border-border-subtle bg-card shadow-popover sm:max-h-[min(32rem,calc(100dvh-10rem))] sm:w-96">
            <div className="flex items-center justify-between gap-2 border-b border-border-subtle p-3 sm:p-4">
              <div className="flex min-w-0 items-center gap-2">
                <FiInfo className="h-4 w-4 shrink-0 text-warning sm:h-5 sm:w-5" />
                <h3 className="truncate text-sm font-semibold text-fg sm:text-base">
                  Campos a actualizar
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setIsVisible(false)}
                aria-label="Cerrar vista previa de cambios"
                className="shrink-0 rounded-control p-2 transition-colors hover:bg-divider"
              >
                <FiX className="h-4 w-4 text-muted" />
              </button>
            </div>

            <div className="space-y-3 p-3 sm:p-4">
              {processed.map(({ fieldName, displayValue }) => {
                const meta = categoryMeta(fieldName);
                return (
                  <div
                    key={fieldName}
                    className="group flex flex-col gap-1 rounded-control border border-border-subtle bg-card p-2 transition-all duration-300"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="flex min-w-0 flex-1 flex-wrap items-center gap-1 text-[11px] font-semibold tracking-wide text-fg sm:text-xs">
                        {getFieldLabel(fieldName)}
                        <span
                          className={`inline-flex items-center gap-1 rounded-full border px-2 py-[2px] text-[10px] font-medium whitespace-nowrap ${meta.color}`}
                        >
                          <meta.icon className="h-3 w-3 shrink-0" />
                          {meta.label}
                        </span>
                      </span>
                      <span className="h-2 w-2 shrink-0 rounded-full bg-warning/10 transition-transform group-hover:scale-125"></span>
                    </div>
                    <div className="rounded-control border border-border-subtle bg-window/70 px-2 py-1.5 text-[11px] font-medium break-words text-muted group-hover:border-warning/25 group-hover:bg-warning/10 sm:text-xs">
                      {displayValue}
                    </div>
                  </div>
                );
              })}
            </div>

            {changeCount > 0 && (
              <div className="border-t border-warning/25 bg-warning/10 p-3 sm:p-3">
                <p className="flex items-start gap-1.5 text-[11px] font-medium text-warning sm:text-xs">
                  <FiInfo className="mt-0.5 h-3 w-3 shrink-0" />
                  <span>
                    {changeCount} campo{changeCount !== 1 ? "s" : ""} con
                    cambios reales listo{changeCount !== 1 ? "s" : ""} para
                    enviar
                  </span>
                </p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default PatchPreview;
