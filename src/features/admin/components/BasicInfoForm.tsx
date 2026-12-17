import { useId } from "react";
import { useFormContext } from "react-hook-form";
import FieldError from "./FieldError";
import { bordeDeCampo } from "@/features/admin/utils/fieldStyles";
import { cn } from "@/shared/utils/cn";
import type { DatosDeFormularioDePaquete } from "@/features/admin/packageFormTypes";

const CAMPO =
  "w-full min-w-0 max-w-full rounded-control border p-2.5 text-base focus:ring-2 sm:rounded-control sm:p-3";
const AREA =
  "w-full min-w-0 resize-none rounded-control border border-border-subtle p-2.5 text-base focus:ring-2 focus:ring-accent/30 sm:rounded-control sm:p-3";

const BasicInfoForm = () => {
  const fieldId = useId();
  const {
    register: campo,
    formState: { errors },
  } = useFormContext<DatosDeFormularioDePaquete>();

  return (
    <div className="space-y-4 sm:space-y-6">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-6">
        <div className="sm:col-span-2">
          <label
            htmlFor={`${fieldId}-titulo`}
            className="mb-1 block text-sm font-medium text-fg sm:mb-2"
          >
            Título del Paquete *
          </label>
          <input
            id={`${fieldId}-titulo`}
            type="text"
            {...campo("titulo")}
            className={cn(CAMPO, bordeDeCampo(errors.titulo))}
            aria-invalid={Boolean(errors.titulo)}
            required
            placeholder="Ej. Maravillas de Kioto, Japón"
            maxLength={200}
          />
          <p className="mt-1 text-xs text-muted">Máximo 200 caracteres</p>
          <FieldError error={errors.titulo} />
        </div>

        <div className="min-w-0">
          <label
            htmlFor={`${fieldId}-fecha_inicio`}
            className="mb-1 block text-sm font-medium text-fg sm:mb-2"
          >
            Fecha de Inicio *
          </label>
          <input
            id={`${fieldId}-fecha_inicio`}
            type="date"
            {...campo("fecha_inicio")}
            className={cn(
              CAMPO,
              "appearance-none",
              bordeDeCampo(errors.fecha_inicio),
            )}
            aria-invalid={Boolean(errors.fecha_inicio)}
            required
          />
          <FieldError error={errors.fecha_inicio} />
        </div>
        <div className="min-w-0">
          <label
            htmlFor={`${fieldId}-fecha_fin`}
            className="mb-1 block text-sm font-medium text-fg sm:mb-2"
          >
            Fecha de Fin *
          </label>
          <input
            id={`${fieldId}-fecha_fin`}
            type="date"
            {...campo("fecha_fin")}
            className={cn(
              CAMPO,
              "appearance-none",
              bordeDeCampo(errors.fecha_fin),
            )}
            aria-invalid={Boolean(errors.fecha_fin)}
            required
          />
          <FieldError error={errors.fecha_fin} />
        </div>

        <div className="sm:col-span-2">
          <label
            htmlFor={`${fieldId}-incluye`}
            className="mb-1 block text-sm font-medium text-fg sm:mb-2"
          >
            ¿Qué Incluye?
          </label>
          <textarea
            id={`${fieldId}-incluye`}
            {...campo("incluye")}
            rows={3}
            className={AREA}
            placeholder="Detalla qué incluye el paquete: hospedaje, tours, comidas, etc..."
          />
        </div>

        <div className="sm:col-span-2">
          <label
            htmlFor={`${fieldId}-no_incluye`}
            className="mb-1 block text-sm font-medium text-fg sm:mb-2"
          >
            ¿Qué NO Incluye?
          </label>
          <textarea
            id={`${fieldId}-no_incluye`}
            {...campo("no_incluye")}
            rows={3}
            className={AREA}
            placeholder="Detalla qué NO incluye el paquete: seguros, comidas no especificadas, etc..."
          />
        </div>

        <div className="sm:col-span-2">
          <label
            htmlFor={`${fieldId}-requisitos`}
            className="mb-1 block text-sm font-medium text-fg sm:mb-2"
          >
            Requisitos
          </label>
          <textarea
            id={`${fieldId}-requisitos`}
            {...campo("requisitos")}
            rows={3}
            className={AREA}
            placeholder="Pasaporte con vigencia mínima, visas requeridas, vacunas, etc..."
          />
        </div>
      </div>
    </div>
  );
};

export default BasicInfoForm;
