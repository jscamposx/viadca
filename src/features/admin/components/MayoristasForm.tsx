import { useId, useState, useEffect } from "react";
import { useFormContext, useWatch } from "react-hook-form";
import { FiUsers, FiTag, FiSearch, FiLoader } from "react-icons/fi";
import { useMayoristas } from "@/features/admin/hooks/useMayoristas";
import Pagination from "@/shared/components/ui/Pagination";
import type { MayoristaDeAdmin } from "@/features/admin/adminTypes";
import type { MayoristaDePaquete } from "@/features/package";

/**
 * El mayorista puede venir del catalogo (`MayoristaDeAdmin`, con `id`) o
 * de lo que ya tenia guardado el paquete (`MayoristaDePaquete`, todo
 * opcional). El interruptor acepta los dos.
 */
type MayoristaElegible = MayoristaDeAdmin | MayoristaDePaquete;
import type { DatosDeFormularioDePaquete } from "@/features/admin/packageFormTypes";

/**
 * Los mayoristas del paquete.
 *
 * Guarda dos campos a la vez: `mayoristas` con los objetos completos,
 * que es lo que esta pantalla enseña, y `mayoristasIds` que es lo que
 * quiere el backend. Antes esa derivación vivía en `handleFormChange`,
 * lejos del único sitio que sabe de dónde salen los ids.
 */
const MayoristasForm = () => {
  const fieldId = useId();
  const {
    mayoristas,
    loading,
    error,
    page,
    limit,
    totalPages,
    totalItems,
    goToPage,
    search,
    setSearch,
  } = useMayoristas();
  const { control, setValue } = useFormContext<DatosDeFormularioDePaquete>();
  const selectedMayoristas = useWatch({ control, name: "mayoristas" }) || [];
  const [searchInput, setSearchInput] = useState("");

  useEffect(() => {
    setSearchInput(search || "");
  }, [search]);

  useEffect(() => {
    const handler = setTimeout(() => {
      if (searchInput !== search) setSearch(searchInput.trim());
    }, 400);
    return () => clearTimeout(handler);
  }, [searchInput, search, setSearch]);

  const handleMayoristaToggle = (mayorista: MayoristaElegible) => {
    const isSelected = selectedMayoristas.some((m) => m.id === mayorista.id);
    const newSelected = isSelected
      ? selectedMayoristas.filter((m) => m.id !== mayorista.id)
      : [...selectedMayoristas, mayorista];
    setValue("mayoristas", newSelected);
    setValue(
      "mayoristasIds",
      // Un mayorista guardado puede no traer `id`: se queda en la lista
      // visible, pero no puede viajar como id al backend.
      newSelected
        .map((m) => m.id)
        .filter((id): id is string | number => id != null),
    );
  };

  return (
    <div className="space-y-6">
      <div>
        <h3 className="mb-2 text-xl font-semibold text-fg">
          Mayoristas Incluidos
        </h3>
        <p className="text-muted">
          Selecciona los mayoristas que están incluidos en este paquete
          turístico
        </p>
      </div>

      {/* Controles superiores: búsqueda, límite y estado */}
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end">
        <div className="flex-1">
          <label
            htmlFor={`${fieldId}-campo1`}
            className="mb-1 block text-sm font-medium text-fg"
          >
            Buscar mayoristas
          </label>
          <div className="relative">
            <FiSearch className="absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-muted" />
            <input
              id={`${fieldId}-campo1`}
              type="text"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Nombre, clave..."
              className="w-full rounded-control border border-border-subtle py-2 pr-3 pl-9 text-sm focus:border-accent focus:ring-2 focus:ring-accent/30"
            />
            {loading && (
              <FiLoader className="absolute top-1/2 right-3 h-4 w-4 -translate-y-1/2 animate-spin text-accent" />
            )}
          </div>
        </div>

        <div className="mt-6 text-xs whitespace-nowrap text-muted">
          {(totalItems || mayoristas.length) > 0 && (
            <span>
              {totalItems || mayoristas.length} resultado
              {(totalItems || mayoristas.length) !== 1 ? "s" : ""}
            </span>
          )}
        </div>
      </div>

      {error && (
        <div className="rounded-control border border-destructive/25 bg-destructive/10 p-6 text-center">
          <p className="text-destructive">
            Error al cargar mayoristas: {error}
          </p>
        </div>
      )}

      {/* Grid de mayoristas */}
      <div className="grid min-h-[120px] grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
        {loading &&
          mayoristas.length === 0 &&
          Array.from({ length: limit }, (_, i) => (
            <div
              key={i}
              className="h-32 animate-pulse rounded-card border-2 border-border-subtle bg-card p-5"
            >
              <div className="h-full w-full rounded-control bg-divider" />
            </div>
          ))}
        {!loading && mayoristas.length === 0 && !error && (
          <div className="col-span-full py-10 text-center text-muted">
            No se encontraron mayoristas.
          </div>
        )}
        {mayoristas.map((mayorista) => {
          const isSelected = selectedMayoristas.some(
            (m) => m.id === mayorista.id,
          );
          return (
            <button
              type="button"
              key={mayorista.id}
              aria-pressed={isSelected}
              onClick={() => handleMayoristaToggle(mayorista)}
              className={`relative w-full cursor-pointer rounded-card border-2 p-5 text-left transition-all duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${
                isSelected
                  ? "border-accent/25 bg-accent/10"
                  : "border-border-subtle bg-card hover:bg-window"
              }`}
            >
              <div className="flex items-start gap-4">
                <div
                  className={`flex h-5 w-5 flex-shrink-0 items-center justify-center rounded-control border-2 transition-all ${
                    isSelected
                      ? "border-accent bg-accent-bg"
                      : "border-border-subtle"
                  }`}
                >
                  {isSelected && (
                    <svg
                      className="h-3 w-3 text-white"
                      fill="currentColor"
                      viewBox="0 0 20 20"
                    >
                      <path
                        fillRule="evenodd"
                        d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                        clipRule="evenodd"
                      />
                    </svg>
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="mb-2 flex items-center gap-2">
                    <FiUsers
                      className={`h-4 w-4 ${isSelected ? "text-accent" : "text-muted"}`}
                    />
                    <h4
                      className={`truncate font-semibold ${isSelected ? "text-accent" : "text-fg"}`}
                    >
                      {mayorista.nombre}
                    </h4>
                  </div>
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 text-sm">
                      <FiTag
                        className={`h-3 w-3 ${isSelected ? "text-accent" : "text-muted"}`}
                      />
                      <span
                        className={`rounded-control px-2 py-1 font-mono text-xs ${isSelected ? "bg-accent/10 text-accent" : "bg-divider text-muted"}`}
                      >
                        {mayorista.clave}
                      </span>
                    </div>
                    {mayorista.tipo_producto && (
                      <div
                        className={`inline-block rounded-full px-2 py-1 text-xs ${isSelected ? "bg-accent/10 text-accent" : "bg-divider text-muted"}`}
                      >
                        {mayorista.tipo_producto}
                      </div>
                    )}
                  </div>
                </div>
              </div>
              <input
                className="sr-only"
                aria-label={`Seleccionar mayorista ${mayorista.nombre}`}
                type="checkbox"
                checked={isSelected}
                onChange={() => handleMayoristaToggle(mayorista)}
              />
            </button>
          );
        })}
      </div>

      {/* Paginación */}
      <Pagination
        currentPage={page}
        totalPages={totalPages}
        totalItems={totalItems}
        itemsPerPage={limit}
        onPageChange={goToPage}
      />

      {/* Sección de confirmación - Mayoristas seleccionados */}
      {selectedMayoristas.length > 0 && (
        <div className="rounded-card border border-accent/25 bg-accent/10 p-6">
          <h4 className="mb-4 flex items-center gap-2 text-lg font-semibold text-accent">
            <FiUsers className="h-5 w-5 text-accent" />
            Mayoristas Incluidos ({selectedMayoristas.length})
          </h4>
          <div className="flex flex-wrap gap-3">
            {selectedMayoristas.map((mayorista) => (
              <div
                key={mayorista.id}
                className="inline-flex items-center gap-2 rounded-full border border-accent/25 bg-accent/10 px-4 py-2 text-accent"
              >
                <FiTag className="h-3 w-3" />
                <span className="font-medium">{mayorista.nombre}</span>
                <span className="rounded-control bg-accent/10 px-2 py-0.5 font-mono text-xs text-accent">
                  {mayorista.clave}
                </span>
                <button
                  type="button"
                  onClick={() => handleMayoristaToggle(mayorista)}
                  className="ml-1 text-accent transition-colors hover:text-accent"
                  aria-label={`Quitar ${mayorista.nombre}`}
                >
                  <svg
                    className="h-4 w-4"
                    fill="currentColor"
                    viewBox="0 0 20 20"
                  >
                    <path
                      fillRule="evenodd"
                      d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z"
                      clipRule="evenodd"
                    />
                  </svg>
                </button>
              </div>
            ))}
          </div>
          <p className="mt-3 text-sm text-accent">
            Estos mayoristas están incluidos como parte de este paquete
            turístico.
          </p>
        </div>
      )}
    </div>
  );
};

export default MayoristasForm;
