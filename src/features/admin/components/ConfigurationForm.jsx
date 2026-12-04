import React from "react";
import {
  FiSettings,
  FiCheck,
  FiX,
  FiPackage,
  FiUsers,
  FiLock,
  FiGlobe,
  FiFileText,
} from "react-icons/fi";
import { formatPrecio, sanitizeMoneda } from "../../../utils/priceUtils";

const ConfigurationForm = ({ formData, onFormChange, isEdit = false }) => {
  // Moneda normalizada para el paquete
  const moneda = sanitizeMoneda(formData?.moneda);
  const personasValue = parseInt(formData?.personas, 10);
  const personasValidas =
    !isNaN(personasValue) && personasValue > 0 ? personasValue : null;
  const precioUnitario = personasValidas
    ? formatPrecio(
        (parseFloat(formData?.precio_total) || 0) / personasValidas,
        moneda,
      )
    : null;

  return (
    <div className="space-y-6 sm:space-y-8">
      {/* Header con icono animado */}
      <div className="text-center">
        <div className="group mb-3 inline-flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-slate-600 via-gray-600 to-slate-700 shadow-lg sm:mb-4 sm:h-16 sm:w-16 sm:rounded-2xl">
          <FiSettings className="h-6 w-6 text-white transition-transform duration-300 group-hover:rotate-180 sm:h-8 sm:w-8" />
        </div>
        <h3 className="mb-2 text-xl font-bold text-slate-900 sm:text-2xl">
          Notas Adicionales
        </h3>
        <p className="px-4 text-sm text-slate-600 sm:text-base">
          Información adicional importante para el viajero
        </p>
      </div>

      {/* Notas adicionales */}
      <div className="rounded-xl border border-slate-200 bg-gradient-to-br from-slate-50 to-white p-4 shadow-sm sm:rounded-2xl sm:p-6">
        <h4 className="mb-4 flex items-center gap-2 text-base font-semibold text-slate-900 sm:mb-6 sm:gap-3 sm:text-lg">
          <div className="rounded-lg bg-slate-100 p-1.5 sm:p-2">
            <FiFileText className="h-4 w-4 text-slate-600 sm:h-5 sm:w-5" />
          </div>
          <span className="flex-1">Notas para el Viajero</span>
        </h4>
        <textarea
          name="notas"
          value={formData.notas || ""}
          onChange={onFormChange}
          rows="6"
          className="w-full resize-none rounded-lg border border-slate-300 bg-white p-3 text-sm transition-all duration-200 hover:border-slate-400 focus:border-transparent focus:ring-2 focus:ring-slate-500 sm:rounded-xl sm:p-4 sm:text-base"
          placeholder="Notas importantes para el viajero:&#10;&#10;• Condiciones especiales&#10;• Recomendaciones de equipaje&#10;• Documentos necesarios&#10;• Restricciones&#10;• Cualquier información adicional relevante..."
        />
        <p className="mt-2 text-xs text-slate-500">
          Estas notas aparecerán en la página de detalles del paquete para que
          los usuarios las lean antes de reservar
        </p>
      </div>

      {/* Resumen del paquete */}
      <div className="rounded-lg border border-blue-200 bg-blue-50 p-4 sm:p-6">
        <h4 className="mb-3 text-sm font-medium text-blue-900 sm:mb-4 sm:text-base">
          Resumen del Paquete
        </h4>
        <div className="grid grid-cols-1 gap-3 text-sm sm:grid-cols-2 sm:gap-4">
          <div>
            <span className="font-medium text-blue-700">Título:</span>
            <p className="break-words text-blue-600">
              {formData.titulo || "Sin título"}
            </p>
          </div>
          <div>
            <span className="font-medium text-blue-700">Precio:</span>
            <p className="text-blue-600">
              {formatPrecio(formData?.precio_total, moneda) ||
                formatPrecio(0, moneda)}
              {formData?.descuento && (
                <span className="block text-green-600 sm:ml-2 sm:inline">
                  (Descuento:{" "}
                  {formatPrecio(formData?.descuento, moneda) ||
                    formatPrecio(0, moneda)}
                  )
                </span>
              )}
            </p>
          </div>
          {personasValidas && (
            <div>
              <span className="flex items-center gap-1 font-medium text-blue-700">
                <FiUsers className="h-4 w-4" /> Personas base
              </span>
              <p className="text-blue-600">
                {personasValidas} viajero{personasValidas > 1 ? "s" : ""}
                {precioUnitario && (
                  <span className="block text-xs text-blue-500 sm:ml-2 sm:inline">
                    ({precioUnitario} por persona)
                  </span>
                )}
              </p>
            </div>
          )}
          <div>
            <span className="font-medium text-blue-700">Fechas:</span>
            <p className="break-words text-blue-600">
              {formData.fecha_inicio && formData.fecha_fin
                ? `${formData.fecha_inicio} al ${formData.fecha_fin}`
                : "Sin fechas definidas"}
            </p>
          </div>
          <div>
            <span className="font-medium text-blue-700">Estado:</span>
            <p className={formData.activo ? "text-green-600" : "text-red-600"}>
              {formData.activo ? "Activo" : "Inactivo"}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ConfigurationForm;
