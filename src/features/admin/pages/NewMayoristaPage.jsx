import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useMayoristas } from "../hooks/useMayoristas";
// import { useNotifications } from "../hooks/useNotifications";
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
import { ROUTES } from "../../../app/routes";

const NewMayoristaPage = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const isEditing = Boolean(id);
  const { createMayorista, updateMayorista, getMayoristaById } =
    useMayoristas();
  // const { notify } = useNotifications();

  const [formData, setFormData] = useState({
    nombre: "",
    tipo_producto: "",
  });

  const [errors, setErrors] = useState({});
  const [isLoading, setIsLoading] = useState(false);
  const [isLoadingData, setIsLoadingData] = useState(isEditing);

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

  useEffect(() => {
    if (isEditing && id) {
      const loadMayorista = async () => {
        try {
          setIsLoadingData(true);
          const mayorista = await getMayoristaById(id);
          setFormData({
            nombre: mayorista.nombre || "",
            tipo_producto: mayorista.tipo_producto || "",
          });
        } catch (error) {
          if (import.meta.env.DEV) {
            console.error("Error al cargar mayorista:", error);
          }
          // Notificaciones deshabilitadas en esta página
          navigate(ROUTES.adminWholesalers);
        } finally {
          setIsLoadingData(false);
        }
      };
      loadMayorista();
    }
  }, [isEditing, id, navigate]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    if (errors[name]) {
      setErrors((prev) => ({
        ...prev,
        [name]: "",
      }));
    }
  };

  const validateForm = () => {
    const newErrors = {};

    if (!formData.nombre.trim()) {
      newErrors.nombre = "El nombre es obligatorio";
    } else if (formData.nombre.trim().length < 2) {
      newErrors.nombre = "El nombre debe tener al menos 2 caracteres";
    }

    if (!formData.tipo_producto) {
      newErrors.tipo_producto = "El tipo de producto es obligatorio";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    setIsLoading(true);

    try {
      const mayoristData = {
        nombre: formData.nombre.trim(),
        tipo_producto: formData.tipo_producto,
      };

      let opPromise;
      if (isEditing) {
        opPromise = updateMayorista(id, mayoristData);
      } else {
        opPromise = createMayorista(mayoristData);
      }

      const { setOperation } = await import("../utils/operationBus");
      const opKey = `mayorista:${isEditing ? "update" : "create"}:${Date.now()}`;
      setOperation(opKey, opPromise);

      navigate(ROUTES.adminWholesalers, {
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
    } finally {
      setIsLoading(false);
    }
  };

  const handleCancel = () => {
    navigate(ROUTES.adminWholesalers);
  };

  if (isLoadingData) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-window p-4">
        <div className="h-16 w-16 animate-spin rounded-full border-4 border-accent border-t-transparent"></div>
        <p className="mt-4 text-lg font-medium text-muted">
          Cargando datos del mayorista...
        </p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-window p-2 sm:p-4 lg:p-6">
      <div className="mx-auto w-full max-w-4xl">
        {/* Header mejorado */}
        <div className="mb-4 rounded-2xl border border-accent/25 bg-gradient-to-br from-white via-purple-50 to-white p-4 shadow-xl sm:mb-6 sm:p-6">
          <div className="flex items-center gap-3 sm:gap-4">
            <button
              onClick={handleCancel}
              className="flex-shrink-0 rounded-lg p-2 transition-colors hover:bg-divider"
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
        <div className="overflow-hidden rounded-2xl border border-border-subtle bg-gradient-to-br from-white via-gray-50 to-white shadow-xl">
          <form onSubmit={handleSubmit} className="divide-y divide-divider">
            {/* Header del formulario con gradiente */}
            <div className="border-b border-border-subtle bg-accent/10 p-4 sm:p-6">
              <div className="flex items-center gap-3 sm:gap-4">
                <div className="rounded-xl border border-white/50 bg-white/80 p-2 shadow-md backdrop-blur-sm sm:p-3">
                  <FiType className="text-lg text-accent sm:text-xl" />
                </div>
                <div>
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
            <div className="p-6 sm:p-8 lg:p-10">
              <div className="space-y-6 sm:space-y-8">
                {/* Nombre del Mayorista */}
                <div className="space-y-3 lg:col-span-2">
                  <label
                    htmlFor="nombre"
                    className="mb-3 block text-sm font-bold text-fg"
                  >
                    <div className="flex items-center gap-3">
                      <div className="rounded-lg bg-accent/10 p-2">
                        <FiUsers className="h-4 w-4 text-accent" />
                      </div>
                      <span>Nombre del Mayorista</span>
                    </div>
                  </label>
                  <div className="group relative">
                    <input
                      type="text"
                      id="nombre"
                      name="nombre"
                      value={formData.nombre}
                      onChange={handleInputChange}
                      className={`focus:ring-accent/30/30 w-full rounded-2xl border-2 px-6 py-4 text-base font-medium placeholder-muted shadow-sm transition-all duration-300 hover:shadow-md focus:border-accent focus:ring-4 ${
                        errors.nombre
                          ? "focus:ring-destructive/30/30 border-destructive/25 bg-destructive/10 focus:border-destructive"
                          : formData.nombre.trim()
                            ? "focus:ring-success/30/30 border-success/25 bg-success/10 focus:border-success"
                            : "border-border-subtle bg-window hover:border-border-subtle hover:bg-white"
                      }`}
                      placeholder="Ej: Agencia de Viajes Central"
                    />
                    {formData.nombre.trim() && !errors.nombre && (
                      <div className="absolute top-1/2 right-4 -translate-y-1/2 transform">
                        <div className="rounded-full bg-success-bg p-1">
                          <FiCheckCircle className="h-4 w-4 text-white" />
                        </div>
                      </div>
                    )}
                    {errors.nombre && (
                      <div className="absolute top-1/2 right-4 -translate-y-1/2 transform">
                        <div className="rounded-full bg-destructive-bg p-1">
                          <FiX className="h-4 w-4 text-white" />
                        </div>
                      </div>
                    )}
                  </div>
                  {errors.nombre && (
                    <div className="mt-3 rounded-xl border-2 border-destructive/25 bg-destructive/10 p-4">
                      <p className="flex items-center gap-3 text-sm font-semibold text-destructive">
                        <FiAlertCircle className="h-5 w-5" />
                        {errors.nombre}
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
                      <div className="rounded-lg bg-success/10 p-2">
                        <FiTag className="h-4 w-4 text-success" />
                      </div>
                      <span>Tipo de Producto</span>
                    </div>
                  </label>
                  <div className="group relative">
                    <select
                      id="tipo_producto"
                      name="tipo_producto"
                      value={formData.tipo_producto}
                      onChange={handleInputChange}
                      className={`focus:ring-accent/30/30 w-full cursor-pointer appearance-none rounded-2xl border-2 px-6 py-4 text-base font-medium shadow-sm transition-all duration-300 hover:shadow-md focus:border-accent focus:ring-4 ${
                        errors.tipo_producto
                          ? "focus:ring-destructive/30/30 border-destructive/25 bg-destructive/10 focus:border-destructive"
                          : formData.tipo_producto
                            ? "focus:ring-success/30/30 border-success/25 bg-success/10 focus:border-success"
                            : "border-border-subtle bg-window hover:border-border-subtle hover:bg-white"
                      }`}
                    >
                      <option value="">Selecciona un tipo de producto</option>
                      {tiposProducto.map((tipo) => (
                        <option key={tipo} value={tipo}>
                          {tipo}
                        </option>
                      ))}
                    </select>
                    <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-6">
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
                    {formData.tipo_producto && !errors.tipo_producto && (
                      <div className="absolute top-1/2 right-12 -translate-y-1/2 transform">
                        <div className="rounded-full bg-success-bg p-1">
                          <FiCheckCircle className="h-4 w-4 text-white" />
                        </div>
                      </div>
                    )}
                  </div>
                  {errors.tipo_producto && (
                    <div className="mt-3 rounded-xl border-2 border-destructive/25 bg-destructive/10 p-4">
                      <p className="flex items-center gap-3 text-sm font-semibold text-destructive">
                        <FiAlertCircle className="h-5 w-5" />
                        {errors.tipo_producto}
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Botones de acción mejorados */}
            <div className="border-t border-border-subtle bg-window p-4 sm:p-6">
              <div className="flex flex-col justify-end gap-3 sm:flex-row sm:gap-4">
                <button
                  type="button"
                  onClick={handleCancel}
                  className="group flex transform items-center justify-center gap-2 rounded-xl border-2 border-border-subtle px-4 py-3 text-sm font-semibold text-fg shadow-md transition-all duration-300 hover:-translate-y-1 hover:border-border-subtle hover:bg-white hover:shadow-lg sm:gap-3 sm:rounded-2xl sm:px-6 sm:py-4 sm:text-base"
                  disabled={isLoading}
                >
                  <FiX className="h-4 w-4 transition-transform duration-300 group-hover:rotate-90 sm:h-5 sm:w-5" />
                  <span>Cancelar</span>
                </button>
                <button
                  type="submit"
                  disabled={isLoading}
                  className="group flex transform items-center justify-center gap-2 rounded-xl bg-accent-bg px-6 py-3 text-sm font-semibold text-white shadow-xl transition-all duration-300 hover:-translate-y-1 hover:from-purple-700 hover:to-indigo-800 hover:shadow-2xl disabled:cursor-not-allowed disabled:opacity-50 sm:gap-3 sm:rounded-2xl sm:px-8 sm:py-4 sm:text-base"
                >
                  {isLoading ? (
                    <>
                      <div className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent sm:h-5 sm:w-5"></div>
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
