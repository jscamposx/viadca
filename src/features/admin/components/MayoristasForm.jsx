import React, { useState, useEffect } from "react";
import { FiUsers, FiTag, FiSearch, FiLoader } from "react-icons/fi";
import { useMayoristas } from "../hooks/useMayoristas";
import Pagination from "../../../components/ui/Pagination";

const MayoristasForm = ({ formData, onFormChange }) => {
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
  const [selectedMayoristas, setSelectedMayoristas] = useState([]);
  const [searchInput, setSearchInput] = useState("");

  useEffect(() => {
    if (formData.mayoristas) {
      setSelectedMayoristas(formData.mayoristas);
    }
  }, [formData.mayoristas]);

  useEffect(() => {
    setSearchInput(search || "");
  }, [search]);

  useEffect(() => {
    const handler = setTimeout(() => {
      if (searchInput !== search) setSearch(searchInput.trim());
    }, 400);
    return () => clearTimeout(handler);
  }, [searchInput, search, setSearch]);

  const handleMayoristaToggle = (mayorista) => {
    const isSelected = selectedMayoristas.some((m) => m.id === mayorista.id);
    const newSelected = isSelected
      ? selectedMayoristas.filter((m) => m.id !== mayorista.id)
      : [...selectedMayoristas, mayorista];
    setSelectedMayoristas(newSelected);
    onFormChange({ target: { name: "mayoristas", value: newSelected } });
  };

  return (
    <div className="space-y-6">
      <div>
        <h3 className="mb-2 text-xl font-semibold text-slate-900">
          Mayoristas Incluidos
        </h3>
        <p className="text-slate-600">
          Selecciona los mayoristas que están incluidos en este paquete
          turístico
        </p>
      </div>

      {/* Controles superiores: búsqueda, límite y estado */}
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end">
        <div className="flex-1">
          <label className="mb-1 block text-sm font-medium text-slate-700">
            Buscar mayoristas
          </label>
          <div className="relative">
            <FiSearch className="absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Nombre, clave..."
              className="w-full rounded-lg border border-slate-300 py-2 pr-3 pl-9 text-sm focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500"
            />
            {loading && (
              <FiLoader className="absolute top-1/2 right-3 h-4 w-4 -translate-y-1/2 animate-spin text-indigo-500" />
            )}
          </div>
        </div>

        <div className="mt-6 text-xs whitespace-nowrap text-slate-500">
          {(totalItems || mayoristas.length) > 0 && (
            <span>
              {totalItems || mayoristas.length} resultado
              {(totalItems || mayoristas.length) !== 1 ? "s" : ""}
            </span>
          )}
        </div>
      </div>

      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 p-6 text-center">
          <p className="text-red-600">Error al cargar mayoristas: {error}</p>
        </div>
      )}

      {/* Grid de mayoristas */}
      <div className="grid min-h-[120px] grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
        {loading &&
          mayoristas.length === 0 &&
          [...Array(limit)].map((_, i) => (
            <div
              key={i}
              className="h-32 animate-pulse rounded-xl border-2 border-slate-200 bg-white p-5"
            >
              <div className="h-full w-full rounded-lg bg-slate-100" />
            </div>
          ))}
        {!loading && mayoristas.length === 0 && !error && (
          <div className="col-span-full py-10 text-center text-slate-500">
            No se encontraron mayoristas.
          </div>
        )}
        {mayoristas.map((mayorista) => {
          const isSelected = selectedMayoristas.some(
            (m) => m.id === mayorista.id,
          );
          return (
            <div
              key={mayorista.id}
              className={`relative cursor-pointer rounded-xl border-2 p-5 transition-all duration-200 ${
                isSelected
                  ? "scale-[1.02] transform border-indigo-200 bg-indigo-50 shadow-md"
                  : "border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50 hover:shadow-sm"
              }`}
              onClick={() => handleMayoristaToggle(mayorista)}
            >
              <div className="flex items-start gap-4">
                <div
                  className={`flex h-5 w-5 flex-shrink-0 items-center justify-center rounded-md border-2 transition-all ${
                    isSelected
                      ? "border-indigo-600 bg-indigo-600"
                      : "border-slate-300"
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
                      className={`h-4 w-4 ${isSelected ? "text-indigo-600" : "text-slate-500"}`}
                    />
                    <h4
                      className={`truncate font-semibold ${isSelected ? "text-indigo-900" : "text-slate-900"}`}
                    >
                      {mayorista.nombre}
                    </h4>
                  </div>
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 text-sm">
                      <FiTag
                        className={`h-3 w-3 ${isSelected ? "text-indigo-500" : "text-slate-400"}`}
                      />
                      <span
                        className={`rounded-md px-2 py-1 font-mono text-xs ${isSelected ? "bg-indigo-100 text-indigo-700" : "bg-slate-100 text-slate-600"}`}
                      >
                        {mayorista.clave}
                      </span>
                    </div>
                    {mayorista.tipo_producto && (
                      <div
                        className={`inline-block rounded-full px-2 py-1 text-xs ${isSelected ? "bg-indigo-100 text-indigo-700" : "bg-slate-100 text-slate-600"}`}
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
            </div>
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
        <div className="rounded-xl border border-indigo-200 bg-indigo-50 p-6">
          <h4 className="mb-4 flex items-center gap-2 text-lg font-semibold text-indigo-900">
            <FiUsers className="h-5 w-5 text-indigo-600" />
            Mayoristas Incluidos ({selectedMayoristas.length})
          </h4>
          <div className="flex flex-wrap gap-3">
            {selectedMayoristas.map((mayorista) => (
              <div
                key={mayorista.id}
                className="inline-flex items-center gap-2 rounded-full border border-indigo-200 bg-indigo-100 px-4 py-2 text-indigo-800"
              >
                <FiTag className="h-3 w-3" />
                <span className="font-medium">{mayorista.nombre}</span>
                <span className="rounded bg-indigo-200 px-2 py-0.5 font-mono text-xs text-indigo-700">
                  {mayorista.clave}
                </span>
                <button
                  type="button"
                  onClick={() => handleMayoristaToggle(mayorista)}
                  className="ml-1 text-indigo-600 transition-colors hover:text-indigo-800"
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
          <p className="mt-3 text-sm text-indigo-700">
            Estos mayoristas están incluidos como parte de este paquete
            turístico.
          </p>
        </div>
      )}
    </div>
  );
};

export default MayoristasForm;
