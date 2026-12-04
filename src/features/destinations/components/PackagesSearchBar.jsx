import React from "react";
import { FiSearch, FiSliders } from "react-icons/fi";

const PackagesSearchBar = ({ value, onChange, onOpenFilters }) => {
  return (
    <div className="flex flex-col items-stretch gap-3 sm:flex-row sm:items-center">
      {/* Barra de búsqueda */}
      <div className="relative flex-1">
        <FiSearch className="pointer-events-none absolute top-1/2 left-4 h-5 w-5 -translate-y-1/2 text-slate-400" />
        <input
          type="text"
          value={value}
          onChange={(e) => onChange?.(e.target.value)}
          placeholder="Buscar destinos, ciudades..."
          className="w-full rounded-xl border border-slate-200 bg-white py-3.5 pr-4 pl-12 text-sm text-slate-700 transition-all outline-none placeholder:text-slate-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
          aria-label="Buscar paquetes por destino"
        />
      </div>

      {/* Botón de filtros */}
      <button
        onClick={onOpenFilters}
        className="flex touch-manipulation items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3.5 text-sm font-semibold text-white shadow-sm transition-all hover:bg-blue-700 hover:shadow-md focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 focus-visible:outline-none sm:w-auto"
        type="button"
      >
        <FiSliders className="h-4 w-4" />
        <span>Filtros</span>
      </button>
    </div>
  );
};

export default PackagesSearchBar;
