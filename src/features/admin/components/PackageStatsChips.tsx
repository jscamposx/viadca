import { FiXCircle } from "react-icons/fi";
import type { ReactNode } from "react";
import { cn } from "@/shared/utils/cn";
import type {
  EstadisticasDePaquetes,
  PaqueteDeAdmin,
} from "@/features/admin/adminTypes";

const Numero = ({
  cargando,
  children,
}: {
  cargando?: boolean;
  children?: ReactNode;
}) => (
  <span className="inline-block min-w-[1.5rem] font-bold tabular-nums">
    {cargando ? "" : children}
  </span>
);

/**
 * Totales de la lista: paquetes, activos e inactivos.
 *
 * Estaba copiado tres veces en la misma página, una de ellas metida
 * dentro de una rejilla de dos columnas pensada para móvil, donde los
 * tres chips se apretaban en una celda.
 *
 * `inactivos` cae a contarlos en la página cargada si el backend no manda
 * el total, y entonces es un número parcial. Vale más que un hueco.
 */
const PackageStatsChips = ({
  stats,
  paquetes,
  cargando,
  className,
}: {
  stats?: EstadisticasDePaquetes | null;
  paquetes?: PaqueteDeAdmin[] | null;
  cargando?: boolean;
  className?: string;
}) => {
  const total = (stats?.total ?? stats?.paquetes) || 0;
  const inactivos =
    typeof stats?.inactivos === "number"
      ? stats.inactivos
      : Array.isArray(paquetes)
        ? paquetes.filter((p) => !p?.activo).length
        : 0;

  return (
    <div className={cn("flex flex-wrap gap-2 sm:gap-3", className)}>
      <div className="flex items-center gap-2 rounded-card bg-accent-bg px-4 py-2.5 text-sm font-medium whitespace-nowrap text-white">
        <div className="h-2 w-2 shrink-0 rounded-full bg-card"></div>
        <Numero cargando={cargando}>{total}</Numero>
        <span>paquetes</span>
      </div>

      <div className="flex items-center gap-2 rounded-card bg-success-bg px-4 py-2.5 text-sm font-medium whitespace-nowrap text-success-fg">
        <div className="h-2 w-2 shrink-0 animate-pulse rounded-full bg-card"></div>
        <Numero cargando={cargando}>{stats?.activos ?? 0}</Numero>
        <span>activos</span>
      </div>

      <div className="flex items-center gap-2 rounded-card bg-destructive-bg px-4 py-2.5 text-sm font-medium whitespace-nowrap text-white">
        <FiXCircle className="h-4 w-4 shrink-0" />
        <Numero cargando={cargando}>{inactivos}</Numero>
        <span>inactivos</span>
      </div>
    </div>
  );
};

export default PackageStatsChips;
