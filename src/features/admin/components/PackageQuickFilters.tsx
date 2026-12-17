import { FiArrowUp, FiSearch, FiStar, FiUsers, FiX } from "react-icons/fi";
import PackageSortMenu from "@/features/admin/components/PackageSortMenu";
import type { MayoristaDeAdmin } from "@/features/admin/adminTypes";
import type {
  CampoOrdenable,
  Orden,
} from "@/features/admin/hooks/usePackageFilters";

/**
 * La seccion de filtros rapidos: ordenar, los cuatro estados de un
 * vistazo (todos / activos / inactivos / favoritos) y un chip por
 * mayorista.
 *
 * El id del mayorista puede venir como numero del backend y de la URL
 * siempre llega como cadena, asi que la comparacion va por `String(...)`
 * a los dos lados o el chip nunca se ve seleccionado.
 */
const PackageQuickFilters = ({
  orden,
  onAlternarOrden,
  busqueda,
  estado,
  onEstado,
  mayorista,
  onMayorista,
  mayoristas,
  tipoProducto,
  onTipoProducto,
  soloFavoritos,
  onSoloFavoritos,
  precioMin,
  precioMax,
  onLimpiar,
  onAbrirPanel,
}: {
  orden: Orden;
  onAlternarOrden: (campo: CampoOrdenable) => void;
  busqueda?: string;
  estado?: string;
  onEstado: (valor: string) => void;
  mayorista?: string;
  onMayorista: (valor: string) => void;
  mayoristas?: MayoristaDeAdmin[] | null;
  tipoProducto?: string;
  onTipoProducto: (valor: string) => void;
  soloFavoritos?: boolean;
  onSoloFavoritos: (valor: boolean) => void;
  precioMin?: string | number;
  precioMax?: string | number;
  onLimpiar: () => void;
  onAbrirPanel: () => void;
}) => (
  <section
    className="mb-4 rounded-card border border-border-subtle bg-card p-3 sm:mb-6 sm:rounded-card sm:p-4 lg:p-5"
    aria-labelledby="filtros-rapidos-paquetes"
  >
    <div className="space-y-3 sm:space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 sm:gap-3">
        <div className="flex items-center gap-2 sm:gap-3">
          <div className="h-4 w-1 rounded-full bg-accent-bg sm:h-6"></div>
          <h2
            id="filtros-rapidos-paquetes"
            className="text-xs font-semibold text-fg sm:text-sm"
          >
            Filtros Rápidos
          </h2>
        </div>
      </div>

      <div className="border-t border-border-subtle pt-3">
        <div className="mb-2 flex items-center gap-2">
          <FiArrowUp className="h-4 w-4 text-muted" />
          <span className="text-xs font-semibold text-muted">Ordenar por:</span>
        </div>
        <PackageSortMenu orden={orden} onAlternar={onAlternarOrden} />
      </div>

      {/* Grupo principal: Todos / Activos / Inactivos */}
      <div
        className="flex flex-wrap gap-2 sm:gap-3"
        role="group"
        aria-labelledby="filtros-rapidos-paquetes"
      >
        <button
          onClick={() => {
            onMayorista("");
            onTipoProducto("");
            onEstado("");
            onSoloFavoritos(false);
          }}
          aria-pressed={
            !mayorista && !tipoProducto && !estado && !soloFavoritos
          }
          aria-label="Mostrar todos los paquetes"
          className={`rounded-control px-3 py-2 text-xs font-medium transition-all duration-200 sm:rounded-card sm:px-4 sm:py-2.5 sm:text-sm ${
            !mayorista && !tipoProducto && !estado && !soloFavoritos
              ? "bg-accent-bg text-white"
              : "border border-border-subtle bg-card text-muted hover:border-accent/25 hover:bg-accent/10 hover:text-accent"
          }`}
        >
          <div className="flex items-center justify-center gap-2">
            <FiSearch className="h-3 w-3 sm:h-4 sm:w-4" />
            <span className="hidden sm:inline">Todos los Paquetes</span>
            <span className="sm:hidden">Todos</span>
          </div>
        </button>

        <button
          onClick={() => {
            onEstado("activo");
            onSoloFavoritos(false);
          }}
          aria-pressed={estado === "activo"}
          aria-label="Paquetes activos"
          className={`rounded-control px-3 py-2 text-xs font-medium transition-all duration-200 sm:rounded-card sm:px-4 sm:py-2.5 sm:text-sm ${
            estado === "activo"
              ? "bg-success-bg text-success-fg"
              : "border border-border-subtle bg-card text-muted hover:border-success/25 hover:bg-success/10 hover:text-success"
          }`}
        >
          <div className="flex items-center justify-center gap-2">
            <div
              className={`h-2 w-2 rounded-full ${estado === "activo" ? "bg-card" : "bg-success-bg"}`}
            ></div>
            <span className="hidden sm:inline">Paquetes Activos</span>
            <span className="sm:hidden">Activos</span>
          </div>
        </button>

        <button
          onClick={() => {
            onEstado("inactivo");
            onSoloFavoritos(false);
          }}
          aria-pressed={estado === "inactivo"}
          aria-label="Paquetes inactivos"
          className={`rounded-control px-3 py-2 text-xs font-medium transition-all duration-200 sm:rounded-card sm:px-4 sm:py-2.5 sm:text-sm ${
            estado === "inactivo"
              ? "bg-destructive-bg text-white"
              : "border border-border-subtle bg-card text-muted hover:border-destructive/25 hover:bg-destructive/10 hover:text-destructive"
          }`}
        >
          <div className="flex items-center justify-center gap-2">
            <div
              className={`h-2 w-2 rounded-full ${estado === "inactivo" ? "bg-card" : "bg-destructive-bg"}`}
            ></div>
            <span className="hidden sm:inline">Paquetes Inactivos</span>
            <span className="sm:hidden">Inactivos</span>
          </div>
        </button>

        {/* Nuevo: botón de Favoritos */}
        <button
          onClick={() => {
            onSoloFavoritos(!soloFavoritos);
          }}
          aria-pressed={soloFavoritos}
          aria-label="Paquetes favoritos"
          className={`rounded-control px-3 py-2 text-xs font-medium transition-all duration-200 sm:rounded-card sm:px-4 sm:py-2.5 sm:text-sm ${
            soloFavoritos
              ? "bg-warning/10 text-warning"
              : "border border-border-subtle bg-card text-muted hover:border-warning/25 hover:bg-warning/10 hover:text-warning"
          }`}
        >
          <div className="flex items-center justify-center gap-1.5">
            <FiStar
              className={`h-3.5 w-3.5 ${soloFavoritos ? "fill-current" : ""}`}
            />
            <span className="hidden sm:inline">Favoritos</span>
            <span className="sm:hidden">Favs</span>
          </div>
        </button>
      </div>

      {/* Chips por Mayorista */}
      {Array.isArray(mayoristas) && mayoristas.length > 0 && (
        <div className="space-y-2 sm:space-y-3">
          <div className="flex items-center gap-2">
            <FiUsers className="h-3 w-3 text-accent sm:h-4 sm:w-4" />
            <span className="text-xs font-medium text-fg sm:text-sm">
              Filtrar por Mayorista:
            </span>
          </div>

          {/* Móvil: primeros 4 o todos si caben */}
          <div className="grid grid-cols-2 gap-2 lg:hidden">
            {mayoristas.slice(0, 4).map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => {
                  onMayorista(String(m.id));
                }}
                title={m.nombre}
                className={`min-w-0 truncate rounded-control px-2.5 py-2 text-xs font-medium transition-all duration-200 ${
                  mayorista === String(m.id)
                    ? "bg-accent-bg text-white"
                    : "border border-border-subtle bg-card text-muted hover:border-accent/25 hover:bg-accent/10 hover:text-accent"
                }`}
              >
                {m.nombre}
              </button>
            ))}
            {mayoristas.length > 4 && (
              <button
                type="button"
                onClick={() => onAbrirPanel()}
                className="col-span-2 rounded-control border border-border-subtle bg-window px-2.5 py-2 text-xs font-medium text-fg transition-all duration-200"
              >
                +{mayoristas.length - 4} más
              </button>
            )}
          </div>

          {/* Desktop: todos */}
          <div className="hidden lg:grid lg:grid-cols-3 lg:gap-3 xl:grid-cols-4">
            {mayoristas.map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => {
                  onMayorista(String(m.id));
                }}
                title={`${m.nombre} - ${m.clave}`}
                className={`flex min-w-0 items-center gap-2 rounded-card px-4 py-3 text-sm font-medium transition-all duration-200 ${
                  mayorista === String(m.id)
                    ? "bg-accent-bg text-white"
                    : "border border-border-subtle bg-card text-muted hover:border-accent/25 hover:bg-accent/10 hover:text-accent"
                }`}
              >
                <div
                  className={`h-2 w-2 shrink-0 rounded-full ${mayorista === String(m.id) ? "bg-card" : "bg-accent-bg"}`}
                ></div>
                <span className="truncate">{m.nombre}</span>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Limpiar filtros si hay alguno aplicado */}
      {(busqueda ||
        precioMin ||
        precioMax ||
        mayorista ||
        estado ||
        tipoProducto ||
        soloFavoritos) && (
        <div className="border-t border-border-subtle pt-2 sm:pt-2">
          <button
            onClick={onLimpiar}
            aria-label="Limpiar todos los filtros aplicados"
            className="flex w-full items-center justify-center gap-2 rounded-control border border-destructive/25 bg-destructive/10 px-3 py-2 text-xs font-medium text-destructive transition-all duration-200 hover:border-destructive/25 sm:rounded-card sm:px-4 sm:py-2.5 sm:text-sm"
          >
            <FiX className="h-3 w-3 sm:h-4 sm:w-4" />
            <span className="hidden sm:inline">Limpiar filtros</span>
            <span className="sm:hidden">Limpiar</span>
          </button>
        </div>
      )}
    </div>
  </section>
);

export default PackageQuickFilters;
