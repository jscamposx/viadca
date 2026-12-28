import { Link } from "react-router-dom";
import { FiPackage, FiPlus, FiStar, FiX } from "react-icons/fi";
import { ROUTES } from "@/app/routes";
import type { MayoristaDeAdmin } from "@/features/admin/adminTypes";

/**
 * Lo que se ve cuando la busqueda no devuelve nada: dice *por que* esta
 * vacio repitiendo los filtros puestos, que es la diferencia entre "no
 * hay paquetes" y "no hay paquetes con estos filtros".
 */
const PackageEmptyState = ({
  busqueda,
  mayorista,
  mayoristas,
  estado,
  tipoProducto,
  precioMin,
  precioMax,
  soloFavoritos,
  hayMasPaginas,
  onLimpiar,
}: {
  busqueda?: string;
  mayorista?: string;
  mayoristas?: MayoristaDeAdmin[] | null;
  estado?: string;
  tipoProducto?: string;
  precioMin?: string | number;
  precioMax?: string | number;
  soloFavoritos?: boolean;
  /** El precio filtra solo la página cargada: puede haberlos en otra. */
  hayMasPaginas: boolean;
  onLimpiar: () => void;
}) => (
  <div className="rounded-card border border-border-subtle bg-card p-4 text-center sm:rounded-card sm:p-8 lg:p-12">
    <div className="mx-auto max-w-lg">
      <div className="relative mb-4 inline-flex h-20 w-20 items-center justify-center rounded-full bg-accent/10 text-accent sm:mb-6 sm:h-24 sm:w-24">
        <FiPackage className="h-10 w-10 sm:h-12 sm:w-12" />
        <div className="absolute inset-0 animate-ping rounded-full bg-accent-bg"></div>
      </div>

      <h3 className="mb-3 text-xl font-bold text-accent sm:mb-4 sm:text-2xl lg:text-3xl">
        No se encontraron paquetes
      </h3>

      <p className="mb-6 text-sm leading-relaxed break-words text-muted sm:mb-8 sm:text-base">
        {busqueda
          ? `No hay resultados para "${busqueda}".`
          : mayorista
            ? `No hay paquetes del mayorista seleccionado.`
            : estado
              ? `No hay paquetes ${estado === "activo" ? "activos" : "inactivos"}.`
              : precioMin || precioMax
                ? `No hay paquetes en ese rango de precio${hayMasPaginas ? " en esta página" : ""}.`
                : "Parece que no hay paquetes disponibles."}{" "}
        Intenta ajustar los filtros o crear un nuevo paquete.
      </p>

      {/* Filtros aplicados - Simplificado para móvil */}
      {(busqueda ||
        precioMin ||
        precioMax ||
        mayorista ||
        estado ||
        tipoProducto ||
        soloFavoritos) && (
        <div className="mb-6 rounded-card border border-border-subtle bg-window p-4 sm:mb-8 sm:rounded-card sm:p-6">
          <p className="mb-2 text-xs font-semibold text-fg sm:mb-3 sm:text-sm">
            FILTROS APLICADOS
          </p>
          <div className="flex flex-wrap justify-center gap-1.5 sm:gap-2">
            {busqueda && (
              <span className="max-w-full rounded-control bg-accent-bg px-2 py-1 text-xs font-medium break-words text-white sm:rounded-card sm:px-3 sm:py-2">
                <span className="hidden sm:inline">Búsqueda: "</span>
                {busqueda}
                <span className="hidden sm:inline">"</span>
              </span>
            )}
            {mayorista && (
              <span className="max-w-full rounded-control bg-accent-bg px-2 py-1 text-xs font-medium break-words text-white sm:rounded-card sm:px-3 sm:py-2">
                <span className="hidden sm:inline">Mayorista: </span>
                {mayoristas?.find((m) => m.id === mayorista)?.nombre}
              </span>
            )}
            {estado && (
              <span className="max-w-full rounded-control bg-success-bg px-2 py-1 text-xs font-medium break-words text-success-fg sm:rounded-card sm:px-3 sm:py-2">
                <span className="hidden sm:inline">Estado: </span>
                {estado === "activo" ? "Activos" : "Inactivos"}
              </span>
            )}
            {tipoProducto && (
              <span className="max-w-full rounded-control bg-success-bg px-2 py-1 text-xs font-medium break-words text-success-fg sm:rounded-card sm:px-3 sm:py-2">
                <span className="hidden sm:inline">Tipo: </span>
                {tipoProducto}
              </span>
            )}
            {(precioMin || precioMax) && (
              <span className="max-w-full rounded-control bg-warning-bg px-2 py-1 text-xs font-medium break-words text-warning-fg sm:rounded-card sm:px-3 sm:py-2">
                <span className="hidden sm:inline">Precio: </span>$
                {precioMin || "0"} - ${precioMax || "∞"}
              </span>
            )}
            {soloFavoritos && (
              <span className="flex items-center gap-1 rounded-control bg-warning-bg px-2 py-1 text-xs font-medium text-warning-fg sm:rounded-card sm:px-3 sm:py-2">
                <FiStar className="h-3 w-3 shrink-0" /> Favoritos
              </span>
            )}
          </div>
        </div>
      )}

      {/* Botones de acción - Responsivos */}
      <div className="flex flex-col flex-wrap justify-center gap-3 sm:flex-row sm:gap-4">
        <button
          type="button"
          onClick={onLimpiar}
          className="group transform rounded-card border border-border-subtle bg-window px-4 py-2.5 text-sm font-semibold whitespace-nowrap text-fg transition-all duration-300 hover:-translate-y-1 sm:rounded-card sm:px-6 sm:py-3 sm:text-base"
        >
          <span className="flex items-center justify-center gap-2">
            <FiX className="h-4 w-4 shrink-0 transition-transform duration-200 group-hover:rotate-90" />
            <span className="hidden sm:inline">Limpiar filtros</span>
            <span className="sm:hidden">Limpiar</span>
          </span>
        </button>

        <Link
          to={ROUTES.adminPackageNew}
          className="group transform rounded-card bg-accent-bg px-4 py-2.5 text-sm font-semibold whitespace-nowrap text-white transition-all duration-300 hover:-translate-y-1 sm:rounded-card sm:px-6 sm:py-3 sm:text-base"
        >
          <span className="flex items-center justify-center gap-2">
            <FiPlus className="h-4 w-4 shrink-0 transition-transform duration-200 group-hover:rotate-90" />
            <span className="hidden sm:inline">Crear nuevo paquete</span>
            <span className="sm:hidden">Crear paquete</span>
          </span>
        </Link>
      </div>
    </div>
  </div>
);

export default PackageEmptyState;
