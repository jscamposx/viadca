import { useLocation, useNavigate, useParams } from "react-router-dom";
import { useId, useState } from "react";
import { FormProvider } from "react-hook-form";
import {
  FiArrowLeft,
  FiCheckCircle,
  FiMapPin,
  FiImage,
  FiCalendar,
  FiInfo,
  FiFileText,
  FiDollarSign,
  FiUsers,
  FiSettings,
  FiCheck,
  FiChevronRight,
} from "react-icons/fi";
import { usePackage } from "@/features/package";
import { textoDeEstado } from "@/shared/utils/estadoDeRuta";
import { comportamientoDeScroll } from "@/shared/utils/viewTransition";
import type { FormEvent, ReactNode } from "react";
import type { ErrorDeValidacion } from "@/features/admin/hooks/usePackageSubmit";

/** Las nueve secciones del formulario, en el orden en que se recorren. */
type IdDeSeccion =
  | "basicos"
  | "precios"
  | "ubicaciones"
  | "imagenes"
  | "hotel"
  | "mayoristas"
  | "itinerario"
  | "usuarios"
  | "configuracion";
import { usePackageForm } from "@/features/admin/hooks/usePackageForm";
import BasicInfoForm from "@/features/admin/components/BasicInfoForm";
import PricingForm from "@/features/admin/components/PricingForm";
import LocationSelector from "@/features/admin/components/LocationSelector";
import DestinationImageManager from "@/features/admin/components/DestinationImageManager";
import HotelFinder from "@/features/admin/components/HotelFinder";
import MayoristasForm from "@/features/admin/components/MayoristasForm";
import ConfigurationForm from "@/features/admin/components/ConfigurationForm";
import UsuariosVisibilidadForm from "@/features/admin/components/UsuariosVisibilidadForm";
import ErrorState from "@/shared/components/ui/ErrorState";
import PatchPreview from "@/features/admin/components/PatchPreview";
import { setOperation } from "@/features/admin/utils/operationBus";
import BackLink from "@/app/layout/BackLink";
import { ROUTES } from "@/app/routes";

// Página de creación y edición de paquetes
const NuevoPaquete = () => {
  const fieldId = useId();
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [activeSection, setActiveSection] = useState<IdDeSeccion>("basicos");
  // La lista que se enseña arriba. Los campos se marcan solos: cada
  // subformulario lee su error de React Hook Form.
  const [validationErrors, setValidationErrors] = useState<string[]>([]);

  const { paquete, loading, error } = usePackage(id, true);

  const {
    form,
    formData,
    selectionMode,
    searchValue,
    origin,
    destination,
    setSelectionMode,
    setSearchValue,
    handlePlaceSelected,
    onMapClick,
    handleHotelSelected,
    handleImagesChange,
    handleAddDestination,
    handleRemoveDestination,
    handleUpdateDestination,
    handleSubmit: formSubmitHandler,
    currentPatchPayload,
  } = usePackageForm(paquete);

  const cambiarSeccion = (seccion: IdDeSeccion) => {
    setActiveSection(seccion);
    window.scrollTo({ top: 0, behavior: comportamientoDeScroll() });
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsSubmitting(true);
    setValidationErrors([]);

    try {
      const result = await formSubmitHandler(
        e,
        () => {}, // sin notificaciones aquí (mostramos nuestro banner)
        true, // backgroundMode = true
      );

      if (result && "operation" in result) {
        const opKey = `package:${result.isEdit ? "update" : "create"}:${Date.now()}`;
        setOperation(opKey, result.operation);

        void navigate(
          {
            pathname: ROUTES.adminPackages,
            search: textoDeEstado(location.state, "busqueda"),
          },
          {
            state: {
              pendingOperation: true,
              operationType: result.isEdit ? "update" : "create",
              packageTitle: result.packageTitle,
              opKey,
            },
          },
        );

        // Continuar la operación en segundo plano (sin notificar aquí)
        result.operation.catch((err) => {
          if (import.meta.env.DEV)
            console.error("Error en operación paquete:", err);
        });
      }
    } catch (err) {
      console.error("Error inesperado en el envío del paquete:", err);
      // Mostrar banner compacto de validación si aplica
      const validacion = err as ErrorDeValidacion | null;
      if (
        validacion?.isValidationError &&
        Array.isArray(validacion.validationErrors)
      ) {
        cambiarSeccion("basicos");
        setValidationErrors(validacion.validationErrors);
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const sectionIcons: Record<IdDeSeccion, ReactNode> = {
    basicos: <FiInfo className="h-5 w-5" />,
    precios: <FiDollarSign className="h-5 w-5" />,
    ubicaciones: <FiMapPin className="h-5 w-5" />,
    imagenes: <FiImage className="h-5 w-5" />,
    hotel: <FiCalendar className="h-5 w-5" />,
    mayoristas: <FiUsers className="h-5 w-5" />,
    itinerario: <FiFileText className="h-5 w-5" />,
    usuarios: <FiUsers className="h-5 w-5" />,
    configuracion: <FiSettings className="h-5 w-5" />,
  };

  const sections: { id: IdDeSeccion; label: string; description: string }[] = [
    {
      id: "basicos",
      label: "Básicos",
      description: "Título y fechas",
    },
    {
      id: "precios",
      label: "Precios",
      description: "Costos y descuentos",
    },
    {
      id: "ubicaciones",
      label: "Ubicaciones",
      description: "Origen y destinos",
    },
    {
      id: "imagenes",
      label: "Imágenes",
      description: "Fotos del destino",
    },
    {
      id: "hotel",
      label: "Hotel",
      description: "Hospedaje incluido",
    },
    {
      id: "mayoristas",
      label: "Mayoristas",
      description: "Socios distribuidores",
    },
    {
      id: "itinerario",
      label: "Itinerario",
      description: "Plan de viaje",
    },
    {
      id: "usuarios",
      label: "Usuarios",
      description: "Visibilidad y acceso",
    },
    {
      id: "configuracion",
      label: "Notas",
      description: "Información adicional",
    },
  ];

  const getCurrentSectionIndex = () => {
    return sections.findIndex((s) => s.id === activeSection);
  };

  const navigateToSection = (direction: "next" | "prev") => {
    const currentIndex = getCurrentSectionIndex();
    const newIndex = direction === "next" ? currentIndex + 1 : currentIndex - 1;

    const siguiente = sections[newIndex];
    if (siguiente) {
      cambiarSeccion(siguiente.id);
    }
  };

  if (id && loading) return null;
  if (id && error) {
    return (
      <div className="space-y-6 p-4 sm:p-6">
        <BackLink respaldo={ROUTES.adminPackages} />
        <ErrorState message={error} />
      </div>
    );
  }

  const currentSection = sections.find((s) => s.id === activeSection);
  const progress = ((getCurrentSectionIndex() + 1) / sections.length) * 100;

  const showPatchPreview = id && paquete;

  return (
    <>
      <div className="min-h-full bg-window">
        <div className="sticky top-0 z-30 border-b border-border-subtle/60 bg-view">
          <div className="mx-auto max-w-7xl px-3 sm:px-4 lg:px-6 xl:px-8">
            <div className="flex h-14 items-center justify-between gap-2 sm:h-16 lg:grid lg:h-20 lg:grid-cols-3 lg:gap-4">
              {/* Sección izquierda - Botón atrás y título */}
              <div className="flex min-w-0 flex-1 items-center gap-2 sm:gap-4 lg:flex-initial">
                <BackLink
                  respaldo={ROUTES.adminPackages}
                  className="h-10 w-10 shrink-0 justify-center rounded-control text-muted hover:bg-divider"
                  textoClassName="sr-only"
                />
                <div className="min-w-0 flex-1">
                  <h1 className="truncate text-lg font-bold text-fg sm:text-xl lg:text-2xl">
                    {id ? "Editar Paquete" : "Nuevo Paquete"}
                  </h1>
                  <p className="hidden truncate text-xs text-muted sm:text-sm md:block">
                    {currentSection?.description}
                  </p>
                </div>
              </div>

              {/* Sección central - Indicador de cambios pendientes */}
              <div className="hidden justify-center lg:flex">
                {id &&
                  paquete &&
                  currentPatchPayload &&
                  (() => {
                    // Replicar la lógica de PatchPreview: filtrar campos sin valor significativo
                    const isMeaningfulPrice = (value: unknown) => {
                      if (value === null || value === undefined || value === "")
                        return false;
                      if (typeof value === "number" && isNaN(value))
                        return false;
                      return true;
                    };
                    const isSkippable = (field: string, value: unknown) => {
                      // Campos de precio / monetarios vacíos
                      if (
                        (field.includes("precio") ||
                          ["anticipo", "descuento"].includes(field)) &&
                        !isMeaningfulPrice(value)
                      )
                        return true;
                      // Null / undefined genéricos
                      if (value === null || value === undefined) return true;
                      // Strings vacíos o whitespace
                      if (typeof value === "string" && value.trim() === "")
                        return true;
                      return false;
                    };
                    const meaningfulEntries = Object.entries(
                      currentPatchPayload,
                    ).filter(([field, value]) => !isSkippable(field, value));
                    const meaningfulCount = meaningfulEntries.length;
                    if (meaningfulCount === 0) return null;
                    return (
                      <div className="hidden items-center gap-2 rounded-control border border-warning/25 bg-warning/10 px-3 py-2 lg:flex">
                        <div className="h-2 w-2 animate-pulse rounded-full bg-warning-bg" />
                        <span className="text-sm font-medium whitespace-nowrap text-warning">
                          {meaningfulCount} cambio
                          {meaningfulCount !== 1 ? "s" : ""} pendiente
                          {meaningfulCount !== 1 ? "s" : ""}
                        </span>
                      </div>
                    );
                  })()}
              </div>

              {/* Sección derecha - Progreso y contador */}
              <div className="flex shrink-0 items-center justify-end gap-2 sm:gap-3">
                <div className="hidden text-xs whitespace-nowrap text-muted sm:text-sm lg:flex">
                  {getCurrentSectionIndex() + 1} de {sections.length}
                </div>
                <div className="h-1.5 w-16 overflow-hidden rounded-full bg-divider sm:h-2 sm:w-20 lg:w-24">
                  <div
                    className="h-full bg-accent-bg"
                    style={{ width: `${progress}%` }}
                  />
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="mx-auto max-w-7xl px-3 py-4 sm:px-4 sm:py-6 lg:px-6 lg:py-8 xl:px-8">
          {validationErrors.length > 0 && (
            <div className="mb-4 rounded-card border border-destructive/25 bg-destructive/10 p-4 sm:mb-6">
              <div className="flex items-start gap-3">
                <div className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-control bg-destructive/10">
                  <svg
                    className="h-5 w-5 text-destructive"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M12 9v2m0 4h.01M4.93 4.93l14.14 14.14M12 2a10 10 0 100 20 10 10 0 000-20z"
                    />
                  </svg>
                </div>
                <div className="min-w-0 flex-1">
                  <h4 className="text-sm font-semibold text-destructive sm:text-base">
                    Por favor corrige los siguientes campos:
                  </h4>
                  <ul className="mt-2 list-disc space-y-1 pl-5 text-sm break-words text-destructive">
                    {validationErrors.map((err, idx) => (
                      <li key={idx}>{err}</li>
                    ))}
                  </ul>
                </div>
                <div className="hidden sm:block">
                  <button
                    type="button"
                    onClick={() => cambiarSeccion("basicos")}
                    className="rounded-control border border-destructive/25 bg-card px-3 py-1.5 text-sm text-destructive hover:bg-destructive/10"
                  >
                    Ir a Básicos
                  </button>
                </div>
              </div>
            </div>
          )}
          <div className="grid grid-cols-1 gap-4 sm:gap-6 lg:gap-8 xl:grid-cols-12">
            {/* Sidebar para desktop */}
            <div className="hidden xl:col-span-3 xl:block">
              <div className="sticky top-24 max-h-[calc(100dvh-7rem)] scrollbar-thin overflow-y-auto">
                <div className="rounded-card border border-border-subtle bg-card p-4">
                  <h3 className="mb-4 font-semibold text-fg">Secciones</h3>
                  <div className="space-y-2">
                    {sections.map((section, index) => {
                      const isCompleted = index < getCurrentSectionIndex();
                      const isActive = activeSection === section.id;

                      return (
                        <button
                          key={section.id}
                          type="button"
                          onClick={() => cambiarSeccion(section.id)}
                          className={`flex w-full items-center gap-3 rounded-card border p-3 text-left transition-all ${
                            isActive
                              ? "border-accent/25 bg-accent/10 text-accent"
                              : isCompleted
                                ? "border-success/25 bg-success/10 text-success hover:bg-success/10"
                                : "border-transparent text-muted hover:bg-window"
                          }`}
                        >
                          <div
                            className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-control ${
                              isActive
                                ? "bg-accent/10"
                                : isCompleted
                                  ? "bg-success/10"
                                  : "bg-divider"
                            }`}
                          >
                            {isCompleted ? (
                              <FiCheck className="h-4 w-4 text-success" />
                            ) : (
                              <span
                                className={
                                  isActive ? "text-accent" : "text-muted"
                                }
                              >
                                {sectionIcons[section.id]}
                              </span>
                            )}
                          </div>
                          <div className="min-w-0 flex-1">
                            <p className="truncate font-medium">
                              {section.label}
                            </p>
                            <p className="truncate text-xs opacity-75">
                              {section.description}
                            </p>
                          </div>
                          {isActive && (
                            <FiChevronRight className="h-4 w-4 shrink-0" />
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>

            {/* Navegación horizontal para móviles y tablets */}
            <div className="mb-4 xl:hidden">
              <div className="rounded-card border border-border-subtle bg-card p-3 sm:p-4">
                <div className="mb-3 flex items-center justify-between gap-2">
                  <h3 className="min-w-0 truncate text-sm font-semibold text-fg sm:text-base">
                    {currentSection?.label}
                  </h3>
                  <span className="shrink-0 text-xs text-muted sm:text-sm">
                    {getCurrentSectionIndex() + 1} de {sections.length}
                  </span>
                </div>

                {/* Progreso con puntos - Con scroll mejorado */}
                <div className="relative -mx-3 sm:-mx-4">
                  <div className="flex scrollbar-thin items-center gap-1.5 overflow-x-auto px-3 py-2 sm:gap-2 sm:px-4">
                    {sections.map((section, index) => {
                      const isCompleted = index < getCurrentSectionIndex();
                      const isActive = activeSection === section.id;

                      return (
                        <button
                          key={section.id}
                          type="button"
                          onClick={() => cambiarSeccion(section.id)}
                          className={`flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-control text-xs font-medium transition-all sm:text-sm ${
                            isActive
                              ? "border-2 border-accent/25 bg-accent/10 text-accent"
                              : isCompleted
                                ? "border border-success/25 bg-success/10 text-success"
                                : "border border-transparent bg-divider text-muted hover:bg-divider"
                          }`}
                          aria-label={`${section.label} - Paso ${index + 1}`}
                        >
                          {isCompleted ? (
                            <FiCheck className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                          ) : (
                            <span className="font-semibold">{index + 1}</span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>

            <div className="min-w-0 xl:col-span-9">
              <FormProvider {...form}>
                <form
                  onSubmit={handleSubmit}
                  noValidate
                  className="space-y-4 sm:space-y-6"
                >
                  <div className="rounded-card border border-border-subtle bg-card px-4 pt-4 pb-10 sm:rounded-card sm:px-6 sm:pt-6 lg:px-8 lg:pt-8">
                    <div className="mb-4 flex items-center gap-3 sm:mb-6 sm:gap-4">
                      <div className="flex-shrink-0 rounded-control bg-accent/10 p-2 sm:rounded-card sm:p-3">
                        <span className="text-accent">
                          {sectionIcons[activeSection]}
                        </span>
                      </div>
                      <div className="min-w-0 flex-1">
                        <h2 className="text-lg font-bold text-fg sm:text-xl lg:text-2xl">
                          {currentSection?.label}
                        </h2>
                        <p className="mt-1 hidden text-sm text-muted sm:block sm:text-base">
                          {currentSection?.description}
                        </p>
                      </div>
                    </div>

                    <div>
                      {activeSection === "basicos" && <BasicInfoForm />}

                      {activeSection === "precios" && <PricingForm />}

                      {activeSection === "ubicaciones" && (
                        <LocationSelector
                          onMapClick={onMapClick}
                          origin={origin}
                          destination={destination}
                          onPlaceSelected={handlePlaceSelected}
                          searchValue={searchValue}
                          onSearchValueChange={setSearchValue}
                          selectionMode={selectionMode}
                          setSelectionMode={setSelectionMode}
                          additionalDestinations={
                            formData.additionalDestinations
                          }
                          onAddDestination={handleAddDestination}
                          onRemoveDestination={handleRemoveDestination}
                          onUpdateDestination={handleUpdateDestination}
                        />
                      )}

                      {activeSection === "imagenes" && (
                        <DestinationImageManager
                          destination={destination}
                          onImagesChange={handleImagesChange}
                          initialImages={formData.imagenes}
                          isEdit={!!id} // Nuevo prop para mostrar mensaje en edición
                        />
                      )}

                      {activeSection === "hotel" && (
                        <HotelFinder
                          destination={destination}
                          onHotelSelect={handleHotelSelected}
                          selectedHotel={formData.hotel}
                        />
                      )}

                      {activeSection === "mayoristas" && <MayoristasForm />}

                      {activeSection === "itinerario" && (
                        <div className="space-y-6 sm:space-y-8">
                          {/* Header con icono */}
                          <div className="text-center">
                            <div className="group mb-3 inline-flex h-12 w-12 items-center justify-center rounded-card bg-destructive-bg sm:mb-4 sm:h-16 sm:w-16 sm:rounded-card">
                              <FiFileText className="h-6 w-6 text-white transition-transform duration-300 group-hover:scale-110 sm:h-8 sm:w-8" />
                            </div>
                            <h3 className="mb-2 text-xl font-bold text-fg sm:text-2xl">
                              Itinerario del Viaje
                            </h3>
                            <p className="px-4 text-sm text-muted sm:text-base">
                              Describe el plan día por día con todos los
                              detalles
                            </p>
                          </div>

                          <div className="rounded-card border border-border-subtle bg-card p-4 sm:rounded-card sm:p-6">
                            <label
                              htmlFor={`${fieldId}-itinerario_texto`}
                              className="mb-3 block text-sm font-medium text-fg"
                            >
                              Descripción del itinerario
                            </label>
                            <textarea
                              id={`${fieldId}-itinerario_texto`}
                              {...form.register("itinerario_texto")}
                              rows={8}
                              className="w-full resize-none rounded-control border border-border-subtle px-3 py-2 text-base focus:border-transparent focus:ring-2 focus:ring-destructive/30 sm:rounded-card sm:px-4 sm:py-3"
                              placeholder="DÍA 1: Salida de CDMX...&#10;DÍA 2: Llegada a Madrid...&#10;&#10;Describe el plan día por día con todos los detalles importantes."
                            />
                          </div>
                        </div>
                      )}

                      {activeSection === "usuarios" && (
                        <UsuariosVisibilidadForm />
                      )}

                      {activeSection === "configuracion" && (
                        <ConfigurationForm />
                      )}
                    </div>
                  </div>

                  <div
                    data-barra-inferior
                    className="sticky bottom-4 z-20 rounded-card border border-border-subtle bg-view p-3 sm:bottom-6 sm:rounded-card sm:p-4"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => navigateToSection("prev")}
                        disabled={getCurrentSectionIndex() === 0}
                        className={`flex shrink-0 items-center gap-1 rounded-control px-3 py-2 text-sm font-medium whitespace-nowrap transition-all sm:gap-2 sm:rounded-card sm:px-4 sm:py-2.5 sm:text-base ${
                          getCurrentSectionIndex() === 0
                            ? "cursor-not-allowed text-muted"
                            : "text-muted hover:bg-divider"
                        }`}
                      >
                        <FiArrowLeft className="h-4 w-4 shrink-0" />
                        <span className="hidden sm:inline">Anterior</span>
                      </button>

                      <span className="text-xs font-medium text-muted min-[380px]:hidden">
                        {getCurrentSectionIndex() + 1}/{sections.length}
                      </span>

                      <div className="hidden items-center gap-1 min-[380px]:flex sm:gap-2">
                        {sections.map((_, index) => (
                          <div
                            key={index}
                            className={`h-1.5 w-1.5 rounded-full transition-all sm:h-2 sm:w-2 ${
                              index === getCurrentSectionIndex()
                                ? "w-4 bg-accent-bg sm:w-6"
                                : index < getCurrentSectionIndex()
                                  ? "bg-success/10"
                                  : "bg-divider"
                            }`}
                          />
                        ))}
                      </div>

                      <div className="flex shrink-0 items-center gap-2 sm:gap-3">
                        {getCurrentSectionIndex() < sections.length - 1 && (
                          <button
                            type="button"
                            onClick={() => navigateToSection("next")}
                            className="flex shrink-0 items-center gap-1 rounded-control bg-accent-bg px-3 py-2 text-sm font-medium whitespace-nowrap text-white transition-all hover:bg-accent-bg sm:gap-2 sm:rounded-card sm:px-4 sm:py-2.5 sm:text-base"
                          >
                            <span className="hidden sm:inline">Siguiente</span>
                            <span className="sm:hidden">Sig.</span>
                            <FiChevronRight className="h-4 w-4 shrink-0" />
                          </button>
                        )}

                        {getCurrentSectionIndex() === sections.length - 1 && (
                          <button
                            type="submit"
                            disabled={isSubmitting}
                            className={`relative flex shrink-0 items-center gap-2 rounded-control bg-accent-bg px-3 py-2 text-sm font-semibold whitespace-nowrap text-white transition-all hover:bg-accent-bg disabled:cursor-not-allowed disabled:opacity-50 sm:gap-3 sm:px-8 sm:py-3 sm:text-base`}
                          >
                            {isSubmitting ? (
                              <>
                                <div className="h-4 w-4 shrink-0 rounded-full border-2 border-white/30 border-t-white sm:h-5 sm:w-5" />
                                <span className="hidden sm:inline">
                                  {id ? "Actualizando..." : "Creando..."}
                                </span>
                                <span className="sm:hidden">
                                  {id ? "Guardando..." : "Creando..."}
                                </span>
                              </>
                            ) : (
                              <>
                                <FiCheckCircle className="h-4 w-4 shrink-0 sm:h-5 sm:w-5" />
                                <span className="hidden sm:inline">
                                  {id ? "Actualizar Paquete" : "Crear Paquete"}
                                </span>
                                <span className="sm:hidden">
                                  {id ? "Actualizar" : "Crear"}
                                </span>
                              </>
                            )}
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                </form>
              </FormProvider>
            </div>
          </div>
        </div>
      </div>

      {showPatchPreview && <PatchPreview patchPayload={currentPatchPayload} />}
    </>
  );
};

export default NuevoPaquete;
