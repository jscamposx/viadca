import { useId } from "react";
import { FiChevronDown, FiSearch, FiSliders, FiX } from "react-icons/fi";
import Button from "@/shared/components/ui/Button";
import { cn } from "@/shared/utils/cn";
import { CATEGORIAS, ORDENES } from "../catalogoPaquetes";
import type { Categoria, Orden } from "../catalogoPaquetes";

/**
 * La barra de `/paquetes`: búsqueda, orden, botón de filtros y categorías.
 *
 * Va `sticky` justo debajo de la barra de navegación (57 px, medidos), así
 * que a mitad de un catálogo largo se puede seguir afinando sin volver
 * arriba. El fondo es `bg-window` opaco: es una superficie de ventana, no
 * una tarjeta, y por debajo pasan fotos.
 *
 * En un teléfono apaisado (`corto`) no se fija: con el nav se llevaría
 * casi la mitad de los 390 px.
 *
 * Las categorías llevan su cuenta, calculada sobre lo ya buscado y
 * filtrado, y las que darían cero se esconden (salvo "Todos" y la activa):
 * ofrecer "Ofertas" para llegar a una página vacía es un callejón.
 */
const CatalogToolbar = ({
  busqueda,
  onBusqueda,
  categoria,
  onCategoria,
  cuentas,
  orden,
  onOrden,
  numeroDeFiltros,
  onAbrirFiltros,
}: {
  busqueda: string;
  onBusqueda: (valor: string) => void;
  categoria: Categoria;
  onCategoria: (valor: Categoria) => void;
  cuentas: Record<Categoria, number>;
  orden: Orden;
  onOrden: (valor: Orden) => void;
  numeroDeFiltros: number;
  onAbrirFiltros: () => void;
}) => {
  const idOrden = useId();
  const visibles = CATEGORIAS.filter(
    (c) => c.value === "todos" || c.value === categoria || cuentas[c.value] > 0,
  );

  return (
    <div className="sticky top-[57px] z-30 border-b border-border-subtle bg-window/95 backdrop-blur-md corto:static">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-x-2 gap-y-3 px-4 py-3 sm:px-6 lg:px-8">
        <div className="relative min-w-0 flex-1 basis-[calc(100%-4rem)] sm:basis-0">
          <FiSearch
            className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-muted"
            aria-hidden="true"
          />
          <input
            type="search"
            value={busqueda}
            onChange={(e) => onBusqueda(e.target.value)}
            placeholder="Buscar destino, país o paquete…"
            aria-label="Buscar paquetes"
            enterKeyHint="search"
            className="h-10 w-full rounded-control border border-border-subtle bg-view pr-10 pl-10 text-sm text-fg outline-none placeholder:text-muted focus:border-accent focus:ring-2 focus:ring-accent/30 [&::-webkit-search-cancel-button]:hidden"
          />
          {busqueda && (
            <button
              type="button"
              onClick={() => onBusqueda("")}
              aria-label="Borrar búsqueda"
              className="absolute top-1/2 right-1.5 inline-flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-full text-muted hover:bg-divider hover:text-fg"
            >
              <FiX className="h-4 w-4" aria-hidden="true" />
            </button>
          )}
        </div>

        <Button
          variant={numeroDeFiltros > 0 ? "suggested" : "default"}
          onClick={onAbrirFiltros}
          aria-haspopup="dialog"
          className="shrink-0"
        >
          <FiSliders className="h-4 w-4" aria-hidden="true" />
          <span className="sr-only sm:not-sr-only">Filtros</span>
          {numeroDeFiltros > 0 && (
            <span className="rounded-full bg-accent-fg/20 px-1.5 text-xs font-bold tabular-nums">
              {numeroDeFiltros}
            </span>
          )}
        </Button>

        <div className="relative shrink-0">
          <label htmlFor={idOrden} className="sr-only">
            Ordenar por
          </label>
          <select
            id={idOrden}
            value={orden}
            onChange={(e) => onOrden(e.target.value as Orden)}
            className="h-8 w-36 appearance-none truncate rounded-full border border-border-subtle bg-view pr-9 pl-3 text-sm text-fg outline-none focus:border-accent focus:ring-2 focus:ring-accent/30 sm:h-10 sm:w-52 sm:rounded-control"
          >
            {ORDENES.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>
          <FiChevronDown
            className="pointer-events-none absolute top-1/2 right-3 h-4 w-4 -translate-y-1/2 text-muted"
            aria-hidden="true"
          />
        </div>

        <div
          className="scrollbar-hide -mr-4 flex min-w-0 flex-1 gap-2 overflow-x-auto pr-4 sm:mr-0 sm:basis-full sm:pr-0"
          role="group"
          aria-label="Categorías"
        >
          {visibles.map((c) => {
            const activa = c.value === categoria;
            return (
              <button
                key={c.value}
                type="button"
                aria-pressed={activa}
                onClick={() => onCategoria(c.value)}
                className={cn(
                  "inline-flex h-8 shrink-0 items-center gap-1.5 rounded-full border px-3.5 text-sm font-medium whitespace-nowrap transition-colors",
                  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent",
                  activa
                    ? "border-transparent bg-accent-bg text-accent-fg"
                    : "border-border-subtle bg-card text-fg hover:bg-divider",
                )}
              >
                {c.label}
                <span
                  className={cn(
                    "text-xs tabular-nums",
                    activa ? "text-accent-fg/80" : "text-muted",
                  )}
                >
                  {cuentas[c.value]}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default CatalogToolbar;
