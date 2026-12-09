import { FiXCircle } from "react-icons/fi";
import type { ReactNode } from "react";
import { cn } from "@/shared/utils/cn";
import type {
  EstadisticasDePaquetes,
  PaqueteDeAdmin,
} from "@/features/admin/adminTypes";

const Numero = ({
  cargando,
  ancho,
  children,
}: {
  cargando?: boolean;
  ancho?: string;
  children?: ReactNode;
}) =>
  cargando ? (
    <div
      className={cn("h-4 animate-pulse rounded-control bg-white/40", ancho)}
    />
  ) : (
    <span className="font-bold">{children}</span>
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
    <div className={cn("flex gap-3", className)}>
      <div className="flex items-center gap-2 rounded-card bg-accent-bg px-4 py-2.5 text-sm font-medium text-white">
        <div className="h-2 w-2 rounded-full bg-card"></div>
        <Numero cargando={cargando} ancho="w-6">
          {total}
        </Numero>
        <span>paquetes</span>
      </div>

      <div className="flex items-center gap-2 rounded-card bg-success-bg px-4 py-2.5 text-sm font-medium text-success-fg">
        <div className="h-2 w-2 animate-pulse rounded-full bg-card"></div>
        <Numero cargando={cargando} ancho="w-6">
          {stats?.activos ?? 0}
        </Numero>
        <span>activos</span>
      </div>

      <div className="flex items-center gap-2 rounded-card bg-destructive-bg px-4 py-2.5 text-sm font-medium text-white">
        <FiXCircle className="h-4 w-4" />
        <Numero cargando={cargando} ancho="w-8">
          {inactivos}
        </Numero>
        <span>inactivos</span>
      </div>
    </div>
  );
};

export default PackageStatsChips;
