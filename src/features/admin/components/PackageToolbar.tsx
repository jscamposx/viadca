import {
  FiArrowDown,
  FiArrowUp,
  FiCheckCircle,
  FiFilter,
  FiPackage,
  FiSearch,
} from "react-icons/fi";
import { cn } from "@/shared/utils/cn";
import PackageStatsChips from "@/features/admin/components/PackageStatsChips";
import type { ComponentType, ReactNode } from "react";
import type {
  EstadisticasDePaquetes,
  PaqueteDeAdmin,
} from "@/features/admin/adminTypes";

const TarjetaMovil = ({
  etiqueta,
  icono: Icono,
  fondo,
  valor,
  cargando,
}: {
  etiqueta: string;
  icono: ComponentType<{ className?: string }>;
  /** Par fondo/texto, p. ej. `bg-success-bg text-success-fg`. */
  fondo: string;
  valor: ReactNode;
  cargando?: boolean;
}) => (
  <div className={cn("rounded-card p-3", fondo)} aria-label={etiqueta}>
    <div className="flex items-center gap-2">
      <Icono className="h-4 w-4 opacity-95" />
      <span className="text-xs font-medium">{etiqueta}</span>
    </div>
    <div className="mt-1 min-h-6 text-2xl leading-none font-extrabold">
      {cargando ? "" : valor}
    </div>
  </div>
);

const botonDeControl = (activo: boolean) =>
  cn(
    "flex items-center justify-center gap-2 rounded-card px-4 py-3 text-sm font-medium whitespace-nowrap transition",
    activo
      ? "border border-accent/25 bg-accent/10 text-accent"
      : "bg-divider text-fg hover:bg-divider",
  );

/**
 * Barra de búsqueda, interruptores de filtros y orden, y los totales.
 *
 * Los totales se pintan dos veces a propósito, con cortes distintos:
 * dos tarjetas grandes en móvil y la tira de tres chips desde `md`. Lo
 * que no era a propósito es que la tira estaba *dentro* de la rejilla de
 * dos columnas del móvil, así que en tablet los tres chips se apretaban
 * en media pantalla. Ahora es hermana, no hija.
 */
const PackageToolbar = ({
  busqueda,
  onBusqueda,
  panelAbierto,
  onAlternarPanel,
  menuOrdenAbierto,
  onAlternarMenuOrden,
  ordenDescendente,
  cargando,
  cargandoTotales,
  stats,
  paquetes,
  children,
}: {
  busqueda: string;
  onBusqueda: (valor: string) => void;
  panelAbierto?: boolean;
  onAlternarPanel: () => void;
  menuOrdenAbierto?: boolean;
  onAlternarMenuOrden: () => void;
  ordenDescendente?: boolean;
  cargando?: boolean;
  cargandoTotales?: boolean;
  stats?: EstadisticasDePaquetes | null;
  paquetes?: PaqueteDeAdmin[] | null;
  children?: ReactNode;
}) => (
  <div className="mb-4 rounded-card border border-border-subtle bg-card p-3 sm:mb-6 sm:rounded-card sm:p-4 lg:p-6">
    <div className="space-y-3 sm:space-y-4">
      <div className="relative">
        <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3 sm:pl-4">
          <FiSearch className="text-base text-accent sm:text-lg" />
        </div>
        <input
          type="search"
          aria-label="Buscar paquetes"
          placeholder="Buscar por título, precio o destino..."
          className="w-full rounded-control border border-accent/25 bg-accent/10 py-3 pr-3 pl-10 text-base font-medium transition-all duration-200 focus:border-accent focus:ring-2 focus:ring-accent/30 sm:rounded-card sm:py-4 sm:pr-4 sm:pl-12 sm:text-sm"
          value={busqueda}
          onChange={(e) => onBusqueda(e.target.value)}
        />
      </div>

      <div className="flex flex-col gap-3 sm:gap-4">
        <div className="grid grid-cols-1 gap-2 lg:hidden">
          <button
            type="button"
            onClick={onAlternarPanel}
            className={cn(
              "flex items-center justify-center gap-2 rounded-control px-3 py-3 text-xs font-medium transition",
              panelAbierto
                ? "border border-accent/25 bg-accent/10 text-accent"
                : "bg-divider text-fg hover:bg-divider",
            )}
            disabled={cargando}
          >
            <FiFilter className="h-4 w-4" />
            <span>Filtros</span>
          </button>
        </div>

        <div className="grid grid-cols-2 gap-3 md:hidden">
          <TarjetaMovil
            etiqueta="Paquetes"
            icono={FiPackage}
            fondo="bg-accent-bg text-accent-fg"
            cargando={cargandoTotales}
            valor={(stats?.total ?? stats?.paquetes) || 0}
          />
          <TarjetaMovil
            etiqueta="Activos"
            icono={FiCheckCircle}
            fondo="bg-success-bg text-success-fg"
            cargando={cargandoTotales}
            valor={stats?.activos ?? 0}
          />
        </div>

        <PackageStatsChips
          stats={stats}
          paquetes={paquetes}
          cargando={cargandoTotales}
          className="hidden md:flex lg:hidden"
        />

        <div className="hidden lg:flex lg:flex-wrap lg:items-center lg:justify-between lg:gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={onAlternarPanel}
              className={botonDeControl(!!panelAbierto)}
              disabled={cargando}
            >
              <FiFilter className="h-4 w-4 shrink-0" />
              <span>Filtros avanzados</span>
            </button>

            <button
              type="button"
              onClick={onAlternarMenuOrden}
              className={botonDeControl(!!menuOrdenAbierto)}
              disabled={cargando}
            >
              {ordenDescendente ? (
                <FiArrowDown className="h-4 w-4 shrink-0" />
              ) : (
                <FiArrowUp className="h-4 w-4 shrink-0" />
              )}
              <span>Ordenar</span>
            </button>
          </div>

          <PackageStatsChips
            stats={stats}
            paquetes={paquetes}
            cargando={cargandoTotales}
          />
        </div>
      </div>
    </div>

    {children}
  </div>
);

export default PackageToolbar;
