import { useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  useMayorista,
  useMayoristas,
} from "@/features/admin/hooks/useMayoristas";
// import { useNotifications } from "@/features/admin/hooks/useNotifications";
import {
  FiSave,
  FiArrowLeft,
  FiUsers,
  FiType,
  FiTag,
  FiAlertCircle,
  FiCheckCircle,
  FiX,
} from "react-icons/fi";
import { ROUTES } from "@/app/routes";
import { cn } from "@/shared/utils/cn";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { MayoristaFormSchema } from "@/features/admin/schemas";
import type { MayoristaFormInput } from "@/features/admin/schemas";

const NewMayoristaPage = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const isEditing = Boolean(id);
  const { createMayorista, updateMayorista } = useMayoristas();
  const {
    mayorista: mayoristaActual,
    loading: isLoadingData,
    error: mayoristaError,
  } = useMayorista(isEditing ? id : undefined);

  const {
    register: campo,
    handleSubmit,
    reset,
    watch,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(MayoristaFormSchema),
    defaultValues: { nombre: "", tipo_producto: "" },
  });

  const nombreEscrito = watch("nombre").trim();
  const tipoElegido = watch("tipo_producto");

  const tiposProducto = [
    "Circuito",
    "Paquete",
    "Hotel",
    "Vuelo",
    "Traslado",
    "Excursión",
    "Combinado",
    "Crucero",
  ];

  // Los valores llegan despues del primer render, cuando responde la API.
  useEffect(() => {
    if (mayoristaActual) {
      reset({
        nombre: mayoristaActual.nombre || "",
        tipo_producto: mayoristaActual.tipo_producto || "",
      });
    }
  }, [mayoristaActual, reset]);

  useEffect(() => {
    if (isEditing && mayoristaError) {
      void navigate(ROUTES.adminWholesalers);
    }
  }, [isEditing, mayoristaError, navigate]);

  // Zod ya recorto el nombre, asi que los valores validados son el payload.
  const enviar = async (mayoristData: MayoristaFormInput) => {
    try {
      let opPromise;
      if (isEditing) {
        opPromise = updateMayorista(id!, mayoristData);
      } else {
        opPromise = createMayorista(mayoristData);
      }

      const { setOperation } =
        await import("@/features/admin/utils/operationBus");
      const opKey = `mayorista:${isEditing ? "update" : "create"}:${Date.now()}`;
      setOperation(opKey, opPromise);

      void navigate(ROUTES.adminWholesalers, {
        state: {
          pendingOperation: true,
          operationType: isEditing ? "update" : "create",
          mayoristaName: mayoristData.nombre,
          opKey,
        },
      });
    } catch (error) {
      if (import.meta.env.DEV) {
        console.error("❌ Error al guardar mayorista:", error);
      }
    }
  };

  const handleCancel = () => {
    void navigate(ROUTES.adminWholesalers);
  };

  if (isLoadingData) return null;

  return (
    <div className="min-h-full bg-window p-2 sm:p-4 lg:p-6">
      <div className="mx-auto w-full max-w-4xl">
        {/* Header mejorado */}
        <div className="mb-4 rounded-card border border-accent/25 bg-card p-4 sm:mb-6 sm:p-6">
          <div className="flex items-center gap-3 sm:gap-4">
            <button
              type="button"
              onClick={handleCancel}
              aria-label="Volver a mayoristas"
              className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-control transition-colors hover:bg-divider"
            >
              <FiArrowLeft className="h-4 w-4 text-muted sm:h-5 sm:w-5" />
            </button>

            <div className="min-w-0 flex-1">
              <h1 className="text-xl font-bold text-fg sm:text-2xl lg:text-3xl">
                {isEditing ? "Editar Mayorista" : "Nuevo Mayorista"}
              </h1>
              <p className="mt-1 text-sm leading-relaxed text-muted sm:mt-2 sm:text-base">
                {isEditing
                  ? "Modifica los datos del mayorista seleccionado"
                  : "Completa la información para registrar un nuevo mayorista en el sistema"}
              </p>
            </div>
          </div>
        </div>

        {/* Formulario mejorado */}
        <div className="overflow-hidden rounded-card border border-border-subtle bg-card">
          <form
            onSubmit={handleSubmit(enviar)}
            noValidate
            className="divide-y divide-divider"
          >
            {/* Header del formulario con gradiente */}
            <div className="border-b border-border-subtle bg-accent/10 p-4 sm:p-6">
              <div className="flex items-center gap-3 sm:gap-4">
                <div className="shrink-0 rounded-card border border-border-subtle bg-card p-2 sm:p-3">
                  <FiType className="text-lg text-accent sm:text-xl" />
                </div>
                <div className="min-w-0 flex-1">
                  <h3 className="text-lg font-bold text-fg sm:text-xl lg:text-2xl">
                    Información Básica
                  </h3>
                  <p className="mt-1 text-sm text-muted">
                    Datos principales del mayorista
                  </p>
                </div>
              </div>
            </div>

            {/* Campos del formulario en grid mejorado */}
            <div className="p-4 sm:p-6 lg:p-8">
              <div className="space-y-6 sm:space-y-8">
                {/* Nombre del Mayorista */}
                <div className="space-y-3 lg:col-span-2">
                  <label
                    htmlFor="nombre"
                    className="mb-3 block text-sm font-bold text-fg"
                  >
                    <div className="flex items-center gap-3">
                      <div className="shrink-0 rounded-control bg-accent/10 p-2">
                        <FiUsers className="h-4 w-4 text-accent" />
                      </div>
                      <span>Nombre del Mayorista</span>
                    </div>
                  </label>
                  <div className="group relative">
                    <input
                      type="text"
                      id="nombre"
                      {...campo("nombre")}
                      className={cn(
                        "w-full rounded-card border-2 py-3.5 pr-12 pl-4 text-base font-medium placeholder-muted transition-all duration-300 focus:border-accent focus:ring-4 focus:ring-accent/30 sm:py-4 sm:pl-5",
                        errors.nombre
                          ? "border-destructive/25 bg-destructive/10 focus:border-destructive focus:ring-destructive/30"
                          : nombreEscrito
                            ? "border-success/25 bg-success/10 focus:border-success focus:ring-success/30"
                            : "border-border-subtle bg-window hover:border-border-subtle hover:bg-card",
                      )}
                      placeholder="Ej: Agencia de Viajes Central"
                    />
                    {nombreEscrito && !errors.nombre && (
                      <div className="pointer-events-none absolute top-1/2 right-4 -translate-y-1/2 transform">
                        <div className="rounded-full bg-success-bg p-1">
                          <FiCheckCircle className="h-4 w-4 text-success-fg" />
                        </div>
                      </div>
                    )}
                    {errors.nombre && (
                      <div className="pointer-events-none absolute top-1/2 right-4 -translate-y-1/2 transform">
                        <div className="rounded-full bg-destructive-bg p-1">
                          <FiX className="h-4 w-4 text-white" />
                        </div>
                      </div>
                    )}
                  </div>
                  {errors.nombre && (
                    <div className="mt-3 rounded-card border-2 border-destructive/25 bg-destructive/10 p-4">
                      <p className="flex items-start gap-3 text-sm font-semibold break-words text-destructive">
                        <FiAlertCircle className="mt-0.5 h-5 w-5 shrink-0" />
                        <span>{errors.nombre.message}</span>
                      </p>
                    </div>
                  )}
                </div>

                {/* Tipo de Producto */}
                <div className="space-y-3 lg:col-span-2">
                  <label
                    htmlFor="tipo_producto"
                    className="mb-3 block text-sm font-bold text-fg"
                  >
                    <div className="flex items-center gap-3">
                      <div className="shrink-0 rounded-control bg-success/10 p-2">
                        <FiTag className="h-4 w-4 text-success" />
                      </div>
                      <span>Tipo de Producto</span>
                    </div>
                  </label>
                  <div className="group relative">
                    <select
                      id="tipo_producto"
                      {...campo("tipo_producto")}
                      className={cn(
                        "w-full cursor-pointer appearance-none rounded-card border-2 py-3.5 pl-4 text-base font-medium transition-all duration-300 focus:border-accent focus:ring-4 focus:ring-accent/30 sm:py-4 sm:pl-5",
                        tipoElegido && !errors.tipo_producto
                          ? "pr-20"
                          : "pr-12",
                        errors.tipo_producto
                          ? "border-destructive/25 bg-destructive/10 focus:border-destructive focus:ring-destructive/30"
                          : tipoElegido
                            ? "border-success/25 bg-success/10 focus:border-success focus:ring-success/30"
                            : "border-border-subtle bg-window hover:border-border-subtle hover:bg-card",
                      )}
                    >
                      <option value="">Selecciona un tipo de producto</option>
                      {tiposProducto.map((tipo) => (
                        <option key={tipo} value={tipo}>
                          {tipo}
                        </option>
                      ))}
                    </select>
                    <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-4 sm:pr-5">
                      <svg
                        className="h-6 w-6 text-muted"
                        viewBox="0 0 20 20"
                        fill="currentColor"
                      >
                        <path
                          fillRule="evenodd"
                          d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z"
                          clipRule="evenodd"
                        />
                      </svg>
                    </div>
                    {tipoElegido && !errors.tipo_producto && (
                      <div className="pointer-events-none absolute top-1/2 right-11 -translate-y-1/2 transform sm:right-12">
                        <div className="rounded-full bg-success-bg p-1">
                          <FiCheckCircle className="h-4 w-4 text-success-fg" />
                        </div>
                      </div>
                    )}
                  </div>
                  {errors.tipo_producto && (
                    <div className="mt-3 rounded-card border-2 border-destructive/25 bg-destructive/10 p-4">
                      <p className="flex items-start gap-3 text-sm font-semibold break-words text-destructive">
                        <FiAlertCircle className="mt-0.5 h-5 w-5 shrink-0" />
                        <span>{errors.tipo_producto.message}</span>
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Botones de acción mejorados */}
            <div className="border-t border-border-subtle bg-window p-4 sm:p-6">
              <div className="flex flex-col-reverse justify-end gap-3 sm:flex-row sm:gap-4">
                <button
                  type="button"
                  onClick={handleCancel}
                  className="group flex transform items-center justify-center gap-2 rounded-card border-2 border-border-subtle px-4 py-3 text-sm font-semibold text-fg transition-all duration-300 hover:-translate-y-1 hover:border-border-subtle hover:bg-card sm:gap-3 sm:rounded-card sm:px-6 sm:py-4 sm:text-base"
                  disabled={isSubmitting}
                >
                  <FiX className="h-4 w-4 transition-transform duration-300 group-hover:rotate-90 sm:h-5 sm:w-5" />
                  <span>Cancelar</span>
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="group flex transform items-center justify-center gap-2 rounded-card bg-accent-bg px-6 py-3 text-sm font-semibold text-white transition-all duration-300 hover:-translate-y-1 disabled:cursor-not-allowed disabled:opacity-50 sm:gap-3 sm:rounded-card sm:px-8 sm:py-4 sm:text-base"
                >
                  {isSubmitting ? (
                    <>
                      <span>
                        {isEditing ? "Actualizando..." : "Guardando..."}
                      </span>
                    </>
                  ) : (
                    <>
                      <FiSave className="h-4 w-4 transition-all duration-300 group-hover:scale-110 group-hover:rotate-12 sm:h-5 sm:w-5" />
                      <span>
                        {isEditing ? "Actualizar Mayorista" : "Crear Mayorista"}
                      </span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default NewMayoristaPage;
