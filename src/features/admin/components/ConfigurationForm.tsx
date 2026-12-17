import { useFormContext, useWatch } from "react-hook-form";
import { FiSettings, FiUsers, FiFileText } from "react-icons/fi";
import { formatPrecio, sanitizeMoneda } from "@/shared/utils/priceUtils";
import {
  aEnteroDeFormulario,
  aNumeroDeFormulario,
} from "@/features/admin/packageFormTypes";
import type { DatosDeFormularioDePaquete } from "@/features/admin/packageFormTypes";

/**
 * Las notas del paquete, y el resumen de lo que se va a guardar.
 *
 * El resumen lee seis campos de otras secciones, así que mira el
 * formulario entero con `useWatch` en vez de registrarse: no edita nada
 * de eso.
 */
const ConfigurationForm = () => {
  // Con el genérico: sin él `control` es de `FieldValues` y `useWatch`
  // devuelve `any`, que entraba directo a `parseInt` y `parseFloat`.
  const { register: campo, control } =
    useFormContext<DatosDeFormularioDePaquete>();
  const formData = useWatch<DatosDeFormularioDePaquete>({ control });

  // Moneda normalizada para el paquete
  const moneda = sanitizeMoneda(formData.moneda);
  const personasValue = aEnteroDeFormulario(formData.personas);
  const personasValidas =
    !isNaN(personasValue) && personasValue > 0 ? personasValue : null;
  const precioUnitario = personasValidas
    ? formatPrecio(
        aNumeroDeFormulario(formData.precio_total) / personasValidas,
        moneda,
      )
    : null;

  return (
    <div className="space-y-6 sm:space-y-8">
      {/* Header con icono animado */}
      <div className="text-center">
        <div className="group mb-3 inline-flex h-12 w-12 items-center justify-center rounded-card bg-fg sm:mb-4 sm:h-16 sm:w-16 sm:rounded-card">
          <FiSettings className="h-6 w-6 text-window transition-transform duration-300 group-hover:rotate-180 sm:h-8 sm:w-8" />
        </div>
        <h3 className="mb-2 text-xl font-bold text-fg sm:text-2xl">
          Notas Adicionales
        </h3>
        <p className="px-4 text-sm text-muted sm:text-base">
          Información adicional importante para el viajero
        </p>
      </div>

      {/* Notas adicionales */}
      <div className="rounded-card border border-border-subtle bg-card p-4 sm:rounded-card sm:p-6">
        <h4 className="mb-4 flex items-center gap-2 text-base font-semibold text-fg sm:mb-6 sm:gap-3 sm:text-lg">
          <div className="shrink-0 rounded-control bg-divider p-1.5 sm:p-2">
            <FiFileText className="h-4 w-4 text-muted sm:h-5 sm:w-5" />
          </div>
          <span className="min-w-0 flex-1">Notas para el Viajero</span>
        </h4>
        <textarea
          {...campo("notas")}
          rows={6}
          className="w-full resize-none rounded-control border border-border-subtle bg-card p-3 text-base transition-all duration-200 hover:border-border-subtle focus:border-transparent focus:ring-2 focus:ring-border-subtle sm:rounded-card sm:p-4"
          placeholder="Notas importantes para el viajero:&#10;&#10;• Condiciones especiales&#10;• Recomendaciones de equipaje&#10;• Documentos necesarios&#10;• Restricciones&#10;• Cualquier información adicional relevante..."
        />
        <p className="mt-2 text-xs text-muted">
          Estas notas aparecerán en la página de detalles del paquete para que
          los usuarios las lean antes de reservar
        </p>
      </div>

      {/* Resumen del paquete */}
      <div className="rounded-control border border-accent/25 bg-accent/10 p-4 sm:p-6">
        <h4 className="mb-3 text-sm font-medium text-accent sm:mb-4 sm:text-base">
          Resumen del Paquete
        </h4>
        <div className="grid grid-cols-1 gap-3 text-sm sm:grid-cols-2 sm:gap-4">
          <div className="min-w-0">
            <span className="font-medium text-accent">Título:</span>
            <p className="break-words text-accent">
              {formData.titulo || "Sin título"}
            </p>
          </div>
          <div className="min-w-0">
            <span className="font-medium text-accent">Precio:</span>
            <p className="break-words text-accent">
              {formatPrecio(formData?.precio_total, moneda) ||
                formatPrecio(0, moneda)}
              {formData?.descuento && (
                <span className="block text-success sm:ml-2 sm:inline">
                  (Descuento:{" "}
                  {formatPrecio(formData?.descuento, moneda) ||
                    formatPrecio(0, moneda)}
                  )
                </span>
              )}
            </p>
          </div>
          {personasValidas && (
            <div className="min-w-0">
              <span className="flex items-center gap-1 font-medium text-accent">
                <FiUsers className="h-4 w-4 shrink-0" /> Personas base
              </span>
              <p className="break-words text-accent">
                {personasValidas} viajero{personasValidas > 1 ? "s" : ""}
                {precioUnitario && (
                  <span className="block text-xs text-accent sm:ml-2 sm:inline">
                    ({precioUnitario} por persona)
                  </span>
                )}
              </p>
            </div>
          )}
          <div className="min-w-0">
            <span className="font-medium text-accent">Fechas:</span>
            <p className="break-words text-accent">
              {formData.fecha_inicio && formData.fecha_fin
                ? `${formData.fecha_inicio} al ${formData.fecha_fin}`
                : "Sin fechas definidas"}
            </p>
          </div>
          <div className="min-w-0">
            <span className="font-medium text-accent">Estado:</span>
            <p
              className={formData.activo ? "text-success" : "text-destructive"}
            >
              {formData.activo ? "Activo" : "Inactivo"}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ConfigurationForm;
