import { FiSearch, FiSliders } from "react-icons/fi";

const PackagesSearchBar = ({
  value,
  onChange,
  onOpenFilters,
}: {
  value?: string;
  onChange?: (valor: string) => void;
  onOpenFilters?: () => void;
}) => {
  return (
    <div className="flex flex-col items-stretch gap-3 sm:flex-row sm:items-center">
      {/* Barra de búsqueda */}
      <div className="relative flex-1">
        <FiSearch className="pointer-events-none absolute top-1/2 left-4 h-5 w-5 -translate-y-1/2 text-muted" />
        <input
          type="text"
          value={value}
          onChange={(e) => onChange?.(e.target.value)}
          placeholder="Buscar destinos, ciudades..."
          className="w-full rounded-card border border-border-subtle bg-card py-3.5 pr-4 pl-12 text-sm text-fg transition-all outline-none placeholder:text-muted focus:border-accent focus:ring-2 focus:ring-accent/30"
          aria-label="Buscar paquetes por destino"
        />
      </div>

      {/* Botón de filtros */}
      <button
        onClick={onOpenFilters}
        className="flex touch-manipulation items-center justify-center gap-2 rounded-card bg-accent-bg px-5 py-3.5 text-sm font-semibold text-white transition-all hover:bg-accent-bg focus-visible:ring-2 focus-visible:ring-accent/30 focus-visible:ring-offset-2 focus-visible:outline-none sm:w-auto"
        type="button"
      >
        <FiSliders className="h-4 w-4" />
        <span>Filtros</span>
      </button>
    </div>
  );
};

export default PackagesSearchBar;
