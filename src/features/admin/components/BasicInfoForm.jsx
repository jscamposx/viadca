import React from "react";

const BasicInfoForm = ({ formData, onFormChange, errors = {} }) => {
  return (
    <div className="space-y-4 sm:space-y-6">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-6">
        <div className="sm:col-span-2">
          <label className="mb-1 block text-sm font-medium text-fg sm:mb-2">
            Título del Paquete *
          </label>
          <input
            type="text"
            name="titulo"
            value={formData.titulo || ""}
            onChange={onFormChange}
            className={`w-full rounded-control border p-2.5 text-sm focus:ring-2 sm:rounded-control sm:p-3 sm:text-base ${
              errors.titulo
                ? "border-destructive focus:ring-destructive/30"
                : "border-border-subtle focus:ring-accent/30"
            }`}
            placeholder="Ej. Maravillas de Kioto, Japón"
            maxLength={200}
            required
          />
          <p className="mt-1 text-xs text-muted">Máximo 200 caracteres</p>
          {errors.titulo && (
            <p className="mt-1 text-xs text-destructive">{errors.titulo}</p>
          )}
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium text-fg sm:mb-2">
            Fecha de Inicio *
          </label>
          <input
            type="date"
            name="fecha_inicio"
            value={formData.fecha_inicio || ""}
            onChange={onFormChange}
            className={`w-full rounded-control border p-2.5 text-sm focus:ring-2 sm:rounded-control sm:p-3 sm:text-base ${
              errors.fecha_inicio
                ? "border-destructive focus:ring-destructive/30"
                : "border-border-subtle focus:ring-accent/30"
            }`}
            required
          />
          {errors.fecha_inicio && (
            <p className="mt-1 text-xs text-destructive">
              {errors.fecha_inicio}
            </p>
          )}
        </div>
        <div>
          <label className="mb-1 block text-sm font-medium text-fg sm:mb-2">
            Fecha de Fin *
          </label>
          <input
            type="date"
            name="fecha_fin"
            value={formData.fecha_fin || ""}
            onChange={onFormChange}
            className={`w-full rounded-control border p-2.5 text-sm focus:ring-2 sm:rounded-control sm:p-3 sm:text-base ${
              errors.fecha_fin
                ? "border-destructive focus:ring-destructive/30"
                : "border-border-subtle focus:ring-accent/30"
            }`}
            required
          />
          {errors.fecha_fin && (
            <p className="mt-1 text-xs text-destructive">{errors.fecha_fin}</p>
          )}
        </div>

        <div className="sm:col-span-2">
          <label className="mb-1 block text-sm font-medium text-fg sm:mb-2">
            ¿Qué Incluye?
          </label>
          <textarea
            name="incluye"
            value={formData.incluye || ""}
            onChange={onFormChange}
            rows="3"
            className="w-full resize-none rounded-control border border-border-subtle p-2.5 text-sm focus:ring-2 focus:ring-accent/30 sm:rounded-control sm:p-3 sm:text-base"
            placeholder="Detalla qué incluye el paquete: hospedaje, tours, comidas, etc..."
          ></textarea>
        </div>

        <div className="sm:col-span-2">
          <label className="mb-1 block text-sm font-medium text-fg sm:mb-2">
            ¿Qué NO Incluye?
          </label>
          <textarea
            name="no_incluye"
            value={formData.no_incluye || ""}
            onChange={onFormChange}
            rows="3"
            className="w-full resize-none rounded-control border border-border-subtle p-2.5 text-sm focus:ring-2 focus:ring-accent/30 sm:rounded-control sm:p-3 sm:text-base"
            placeholder="Detalla qué NO incluye el paquete: seguros, comidas no especificadas, etc..."
          ></textarea>
        </div>

        <div className="sm:col-span-2">
          <label className="mb-1 block text-sm font-medium text-fg sm:mb-2">
            Requisitos
          </label>
          <textarea
            name="requisitos"
            value={formData.requisitos || ""}
            onChange={onFormChange}
            rows="3"
            className="w-full resize-none rounded-control border border-border-subtle p-2.5 text-sm focus:ring-2 focus:ring-accent/30 sm:rounded-control sm:p-3 sm:text-base"
            placeholder="Pasaporte con vigencia mínima, visas requeridas, vacunas, etc..."
          ></textarea>
        </div>
      </div>
    </div>
  );
};

export default BasicInfoForm;
