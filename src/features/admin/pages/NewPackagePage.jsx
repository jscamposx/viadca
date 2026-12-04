import { useParams, useNavigate } from "react-router-dom";
import { useState, useEffect } from "react";
import {
  FiArrowLeft,
  FiCheckCircle,
  FiMapPin,
  FiImage,
  FiCalendar,
  FiInfo,
  FiFileText,
  FiTag,
  FiDollarSign,
  FiUsers,
  FiSettings,
  FiCheck,
  FiChevronRight,
} from "react-icons/fi";
import { usePackage } from "../../package/hooks/usePackage";
import { usePackageForm } from "../hooks/usePackageForm";
import BasicInfoForm from "../components/BasicInfoForm";
import PricingForm from "../components/PricingForm";
import LocationSelector from "../components/LocationSelector";
import DestinationImageManager from "../components/DestinationImageManager";
import HotelFinder from "../components/HotelFinder.jsx";
import MayoristasForm from "../components/MayoristasForm";
import ConfigurationForm from "../components/ConfigurationForm";
import UsuariosVisibilidadForm from "../components/UsuariosVisibilidadForm";
import Loading from "../../package/components/Loading";
import Error from "../../package/components/Error";
import PatchPreview from "../components/PatchPreview";
import { setOperation } from "../utils/operationBus";
import { ROUTES } from "../../../app/routes";

// Página de creación y edición de paquetes
const NuevoPaquete = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [activeSection, setActiveSection] = useState("basicos");
  const [validationErrors, setValidationErrors] = useState([]);
  const [validationMap, setValidationMap] = useState({});

  const { paquete, loading, error } = usePackage(id, true);

  const {
    formData,
    setFormData,
    selectionMode,
    searchValue,
    origin,
    destination,
    setSelectionMode,
    setSearchValue,
    handlePlaceSelected,
    onMapClick,
    handleFormChange,
    handleHotelSelected,
    handleImagesChange,
    handleAddDestination,
    handleRemoveDestination,
    handleUpdateDestination,
    handleSubmit: formSubmitHandler,
    currentPatchPayload,
  } = usePackageForm(paquete);

  const handleHotelSelectedWrapper = async (hotel) => {
    try {
      await handleHotelSelected(hotel);
    } catch (error) {
      console.error("Error seleccionando hotel:", error);
      // Notificaciones deshabilitadas en esta página
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    setValidationErrors([]);
    setValidationMap({});

    try {
      const result = await formSubmitHandler(
        e,
        () => {}, // sin notificaciones aquí (mostramos nuestro banner)
        true, // backgroundMode = true
      );

      if (result && result.operation) {
        const opKey = `package:${result.isEdit ? "update" : "create"}:${Date.now()}`;
        setOperation(opKey, result.operation);

        navigate(ROUTES.adminPackages, {
          state: {
            pendingOperation: true,
            operationType: result.isEdit ? "update" : "create",
            packageTitle: result.packageTitle,
            opKey,
          },
        });

        // Continuar la operación en segundo plano (sin notificar aquí)
        result.operation.catch((err) => {
          if (import.meta.env.DEV)
            console.error("Error en operación paquete:", err);
        });
      }
    } catch (err) {
      console.error("Error inesperado en el envío del paquete:", err);
      // Mostrar banner compacto de validación si aplica
      if (err?.isValidationError && Array.isArray(err.validationErrors)) {
        setActiveSection("basicos");
        setValidationErrors(err.validationErrors);
        setValidationMap(err.validationMap || {});
        window.scrollTo({ top: 0, behavior: "smooth" });
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const sectionIcons = {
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

  const sections = [
    {
      id: "basicos",
      label: "Básicos",
      description: "Título y fechas",
      color: "blue",
    },
    {
      id: "precios",
      label: "Precios",
      description: "Costos y descuentos",
      color: "emerald",
    },
    {
      id: "ubicaciones",
      label: "Ubicaciones",
      description: "Origen y destinos",
      color: "purple",
    },
    {
      id: "imagenes",
      label: "Imágenes",
      description: "Fotos del destino",
      color: "orange",
    },
    {
      id: "hotel",
      label: "Hotel",
      description: "Hospedaje incluido",
      color: "teal",
    },
    {
      id: "mayoristas",
      label: "Mayoristas",
      description: "Socios distribuidores",
      color: "indigo",
    },
    {
      id: "itinerario",
      label: "Itinerario",
      description: "Plan de viaje",
      color: "rose",
    },
    {
      id: "usuarios",
      label: "Usuarios",
      description: "Visibilidad y acceso",
      color: "purple",
    },
    {
      id: "configuracion",
      label: "Notas",
      description: "Información adicional",
      color: "gray",
    },
  ];

  const getCurrentSectionIndex = () => {
    return sections.findIndex((s) => s.id === activeSection);
  };

  const navigateToSection = (direction) => {
    const currentIndex = getCurrentSectionIndex();
    const newIndex = direction === "next" ? currentIndex + 1 : currentIndex - 1;

    if (newIndex >= 0 && newIndex < sections.length) {
      setActiveSection(sections[newIndex].id);
    }
  };

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [activeSection]);

  if (id && loading) return <Loading />;
  if (id && error) return <Error message={error} />;

  const currentSection = sections.find((s) => s.id === activeSection);
  const progress = ((getCurrentSectionIndex() + 1) / sections.length) * 100;

  const showPatchPreview = id && paquete;

  return (
    <>
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-slate-50">
        <div className="sticky top-0 z-50 border-b border-slate-200/60 bg-white/80 backdrop-blur-xl">
          <div className="mx-auto max-w-7xl px-3 sm:px-4 lg:px-6 xl:px-8">
            <div className="grid h-14 grid-cols-3 items-center sm:h-16 lg:h-20">
              {/* Sección izquierda - Botón atrás y título */}
              <div className="flex min-w-0 items-center gap-2 sm:gap-4">
                <button
                  type="button"
                  onClick={() => navigate(ROUTES.adminPackages)}
                  className="flex-shrink-0 rounded-lg p-1.5 hover:bg-slate-100 sm:p-2"
                >
                  <FiArrowLeft className="h-4 w-4 text-slate-600 sm:h-5 sm:w-5" />
                </button>
                <div className="min-w-0 flex-1">
                  <h1 className="truncate text-lg font-bold text-slate-900 sm:text-xl lg:text-2xl">
                    {id ? "Editar Paquete" : "Nuevo Paquete"}
                  </h1>
                  <p className="hidden truncate text-xs text-slate-500 sm:text-sm md:block">
                    {currentSection?.description}
                  </p>
                </div>
              </div>

              {/* Sección central - Indicador de cambios pendientes */}
              <div className="flex justify-center">
                {id &&
                  paquete &&
                  currentPatchPayload &&
                  (() => {
                    // Replicar la lógica de PatchPreview: filtrar campos sin valor significativo
                    const monedaTmp =
                      currentPatchPayload?.moneda ||
                      currentPatchPayload?.currency ||
                      "MXN";
                    const isMeaningfulPrice = (value) => {
                      if (value === null || value === undefined || value === "")
                        return false;
                      if (typeof value === "number" && isNaN(value))
                        return false;
                      return true;
                    };
                    const isSkippable = (field, value) => {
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
                      <div className="hidden items-center gap-2 rounded-lg border border-orange-200 bg-orange-50 px-3 py-2 lg:flex">
                        <div className="h-2 w-2 animate-pulse rounded-full bg-orange-500" />
                        <span className="text-sm font-medium whitespace-nowrap text-orange-700">
                          {meaningfulCount} cambio
                          {meaningfulCount !== 1 ? "s" : ""} pendiente
                          {meaningfulCount !== 1 ? "s" : ""}
                        </span>
                      </div>
                    );
                  })()}
              </div>

              {/* Sección derecha - Progreso y contador */}
              <div className="flex items-center justify-end gap-2 sm:gap-3">
                <div className="hidden text-xs whitespace-nowrap text-slate-500 sm:text-sm lg:flex">
                  {getCurrentSectionIndex() + 1} de {sections.length}
                </div>
                <div className="h-1.5 w-16 overflow-hidden rounded-full bg-slate-200 sm:h-2 sm:w-20 lg:w-24">
                  <div
                    className="h-full bg-gradient-to-r from-blue-500 to-purple-500"
                    style={{ width: `${progress}%` }}
                  />
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="mx-auto max-w-7xl px-3 py-4 sm:px-4 sm:py-6 lg:px-6 lg:py-8 xl:px-8">
          {validationErrors.length > 0 && (
            <div className="mb-4 rounded-xl border border-red-200 bg-red-50 p-4 sm:mb-6">
              <div className="flex items-start gap-3">
                <div className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-lg bg-red-100">
                  <svg
                    className="h-5 w-5 text-red-600"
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
                <div className="flex-1">
                  <h4 className="text-sm font-semibold text-red-800 sm:text-base">
                    Por favor corrige los siguientes campos:
                  </h4>
                  <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-red-700">
                    {validationErrors.map((err, idx) => (
                      <li key={idx}>{err}</li>
                    ))}
                  </ul>
                </div>
                <div className="hidden sm:block">
                  <button
                    type="button"
                    onClick={() => setActiveSection("basicos")}
                    className="rounded-md border border-red-200 bg-white px-3 py-1.5 text-sm text-red-700 hover:bg-red-100"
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
              <div className="sticky top-28">
                <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
                  <h3 className="mb-4 font-semibold text-slate-900">
                    Secciones
                  </h3>
                  <div className="space-y-2">
                    {sections.map((section, index) => {
                      const isCompleted = index < getCurrentSectionIndex();
                      const isActive = activeSection === section.id;

                      return (
                        <button
                          key={section.id}
                          type="button"
                          onClick={() => setActiveSection(section.id)}
                          className={`flex w-full items-center gap-3 rounded-xl border p-3 text-left transition-all ${
                            isActive
                              ? "border-purple-200 bg-purple-50 text-purple-700 shadow-sm"
                              : isCompleted
                                ? "border-green-100 bg-green-50 text-green-700 hover:bg-green-100"
                                : "border-transparent text-slate-600 hover:bg-slate-50"
                          }`}
                        >
                          <div
                            className={`flex h-8 w-8 items-center justify-center rounded-lg ${
                              isActive
                                ? "bg-purple-100"
                                : isCompleted
                                  ? "bg-green-100"
                                  : "bg-slate-100"
                            }`}
                          >
                            {isCompleted ? (
                              <FiCheck className="h-4 w-4 text-green-600" />
                            ) : (
                              <span
                                className={
                                  isActive
                                    ? "text-purple-600"
                                    : "text-slate-500"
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
                          {isActive && <FiChevronRight className="h-4 w-4" />}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>

            {/* Navegación horizontal para móviles y tablets */}
            <div className="mb-4 xl:hidden">
              <div className="rounded-2xl border border-slate-200 bg-white p-3 shadow-sm sm:p-4">
                <div className="mb-3 flex items-center justify-between">
                  <h3 className="text-sm font-semibold text-slate-900 sm:text-base">
                    {currentSection?.label}
                  </h3>
                  <span className="text-xs text-slate-500 sm:text-sm">
                    {getCurrentSectionIndex() + 1} de {sections.length}
                  </span>
                </div>

                {/* Progreso con puntos - Con scroll mejorado */}
                <div className="relative -mx-3 sm:-mx-4">
                  <div className="scrollbar-hide flex items-center gap-1.5 overflow-x-auto px-3 py-2 sm:gap-2 sm:px-4">
                    {sections.map((section, index) => {
                      const isCompleted = index < getCurrentSectionIndex();
                      const isActive = activeSection === section.id;

                      return (
                        <button
                          key={section.id}
                          type="button"
                          onClick={() => setActiveSection(section.id)}
                          className={`flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-lg text-xs font-medium transition-all sm:h-9 sm:w-9 sm:text-sm ${
                            isActive
                              ? "border-2 border-purple-300 bg-purple-100 text-purple-700 shadow-sm"
                              : isCompleted
                                ? "border border-green-200 bg-green-100 text-green-700"
                                : "border border-transparent bg-slate-100 text-slate-500 hover:bg-slate-200"
                          }`}
                          aria-label={`${section.label} - Paso ${index + 1}`}
                        >
                          {isCompleted ? (
                            <FiCheck className="h-3 w-3 sm:h-4 sm:w-4" />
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

            <div className="xl:col-span-9">
              <form onSubmit={handleSubmit} className="space-y-4 sm:space-y-6">
                <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:rounded-2xl sm:p-6 lg:p-8">
                  <div className="mb-4 flex items-center gap-3 sm:mb-6 sm:gap-4">
                    <div className="flex-shrink-0 rounded-lg bg-purple-50 p-2 sm:rounded-xl sm:p-3">
                      <span className="text-purple-600">
                        {sectionIcons[activeSection]}
                      </span>
                    </div>
                    <div className="min-w-0 flex-1">
                      <h2 className="text-lg font-bold text-slate-900 sm:text-xl lg:text-2xl">
                        {currentSection?.label}
                      </h2>
                      <p className="mt-1 hidden text-sm text-slate-600 sm:block sm:text-base">
                        {currentSection?.description}
                      </p>
                    </div>
                  </div>

                  <div>
                    {activeSection === "basicos" && (
                      <BasicInfoForm
                        formData={formData}
                        onFormChange={handleFormChange}
                        errors={validationMap}
                      />
                    )}

                    {activeSection === "precios" && (
                      <PricingForm
                        formData={formData}
                        onFormChange={handleFormChange}
                        errors={validationMap}
                      />
                    )}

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
                        additionalDestinations={formData.additionalDestinations}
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
                        onHotelSelect={handleHotelSelectedWrapper}
                        selectedHotel={formData.hotel}
                      />
                    )}

                    {activeSection === "mayoristas" && (
                      <MayoristasForm
                        formData={formData}
                        onFormChange={handleFormChange}
                      />
                    )}

                    {activeSection === "itinerario" && (
                      <div className="space-y-6 sm:space-y-8">
                        {/* Header con icono */}
                        <div className="text-center">
                          <div className="group mb-3 inline-flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-rose-600 via-pink-600 to-red-700 shadow-lg sm:mb-4 sm:h-16 sm:w-16 sm:rounded-2xl">
                            <FiFileText className="h-6 w-6 text-white transition-transform duration-300 group-hover:scale-110 sm:h-8 sm:w-8" />
                          </div>
                          <h3 className="mb-2 text-xl font-bold text-slate-900 sm:text-2xl">
                            Itinerario del Viaje
                          </h3>
                          <p className="px-4 text-sm text-slate-600 sm:text-base">
                            Describe el plan día por día con todos los detalles
                          </p>
                        </div>

                        <div className="rounded-xl border border-slate-200 bg-gradient-to-br from-slate-50 to-white p-4 shadow-sm sm:rounded-2xl sm:p-6">
                          <label className="mb-3 block text-sm font-medium text-slate-700">
                            Descripción del itinerario
                          </label>
                          <textarea
                            name="itinerario_texto"
                            value={formData.itinerario_texto || ""}
                            onChange={handleFormChange}
                            rows="8"
                            className="w-full resize-none rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-transparent focus:ring-2 focus:ring-rose-500 sm:rounded-xl sm:px-4 sm:py-3 sm:text-base"
                            placeholder="DÍA 1: Salida de CDMX...&#10;DÍA 2: Llegada a Madrid...&#10;&#10;Describe el plan día por día con todos los detalles importantes."
                          />
                        </div>
                      </div>
                    )}

                    {activeSection === "usuarios" && (
                      <UsuariosVisibilidadForm
                        formData={formData}
                        onFormChange={handleFormChange}
                      />
                    )}

                    {activeSection === "configuracion" && (
                      <ConfigurationForm
                        formData={formData}
                        onFormChange={handleFormChange}
                      />
                    )}
                  </div>
                </div>

                <div className="sticky bottom-4 z-[500] rounded-xl border border-slate-200 bg-white p-3 shadow-lg sm:bottom-6 sm:rounded-2xl sm:p-4">
                  <div className="flex items-center justify-between">
                    <button
                      type="button"
                      onClick={() => navigateToSection("prev")}
                      disabled={getCurrentSectionIndex() === 0}
                      className={`flex items-center gap-1 rounded-lg px-3 py-2 text-sm font-medium transition-all sm:gap-2 sm:rounded-xl sm:px-4 sm:py-2.5 sm:text-base ${
                        getCurrentSectionIndex() === 0
                          ? "cursor-not-allowed text-slate-400"
                          : "text-slate-600 hover:bg-slate-100"
                      }`}
                    >
                      <FiArrowLeft className="h-4 w-4" />
                      <span className="hidden sm:inline">Anterior</span>
                    </button>

                    <div className="flex items-center gap-1 sm:gap-2">
                      {sections.map((_, index) => (
                        <div
                          key={index}
                          className={`h-1.5 w-1.5 rounded-full transition-all sm:h-2 sm:w-2 ${
                            index === getCurrentSectionIndex()
                              ? "w-4 bg-blue-500 sm:w-6"
                              : index < getCurrentSectionIndex()
                                ? "bg-green-400"
                                : "bg-slate-300"
                          }`}
                        />
                      ))}
                    </div>

                    <div className="flex items-center gap-2 sm:gap-3">
                      {getCurrentSectionIndex() < sections.length - 1 && (
                        <button
                          type="button"
                          onClick={() => navigateToSection("next")}
                          className="flex items-center gap-1 rounded-lg bg-blue-600 px-3 py-2 text-sm font-medium text-white transition-all hover:bg-blue-700 sm:gap-2 sm:rounded-xl sm:px-4 sm:py-2.5 sm:text-base"
                        >
                          <span className="hidden sm:inline">Siguiente</span>
                          <span className="sm:hidden">Sig.</span>
                          <FiChevronRight className="h-4 w-4" />
                        </button>
                      )}

                      {getCurrentSectionIndex() === sections.length - 1 && (
                        <button
                          type="submit"
                          disabled={isSubmitting}
                          className={`relative flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white shadow-md transition-all hover:bg-blue-700 hover:shadow-lg disabled:cursor-not-allowed disabled:opacity-50 sm:gap-3 sm:px-8 sm:py-3 sm:text-base`}
                        >
                          {isSubmitting ? (
                            <>
                              <div className="h-4 w-4 rounded-full border-2 border-white/30 border-t-white sm:h-5 sm:w-5" />
                              <span className="hidden sm:inline">
                                {id ? "Actualizando..." : "Creando..."}
                              </span>
                              <span className="sm:hidden">
                                {id ? "Actualizando..." : "Creando..."}
                              </span>
                            </>
                          ) : (
                            <>
                              <FiCheckCircle className="h-4 w-4 sm:h-5 sm:w-5" />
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
            </div>
          </div>
        </div>
      </div>

      {showPatchPreview && <PatchPreview patchPayload={currentPatchPayload} />}
    </>
  );
};

export default NuevoPaquete;
