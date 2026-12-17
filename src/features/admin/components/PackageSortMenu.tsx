import { FiArrowDown, FiArrowUp } from "react-icons/fi";
import { cn } from "@/shared/utils/cn";
import type {
  CampoOrdenable,
  Orden,
} from "@/features/admin/hooks/usePackageFilters";

const CAMPOS: { campo: CampoOrdenable; etiqueta: string }[] = [
  { campo: "titulo", etiqueta: "Título" },
  { campo: "precio_total", etiqueta: "Precio" },
  { campo: "fecha_inicio", etiqueta: "Fecha inicio" },
  { campo: "activo", etiqueta: "Estado" },
];

/**
 * Los cuatro botones de ordenamiento.
 *
 * Había dos copias de esto en la página, cada una escribiendo una forma
 * distinta del mismo estado, así que usar una apagaba la otra. Ahora las
 * dos rinden este componente y comparten `orden`.
 */
const PackageSortMenu = ({
  orden,
  onAlternar,
  className,
}: {
  orden: Orden;
  onAlternar: (campo: CampoOrdenable) => void;
  className?: string;
}) => (
  <div className={cn("grid grid-cols-2 gap-2 sm:grid-cols-4", className)}>
    {CAMPOS.map(({ campo, etiqueta }) => {
      const activo = orden.campo === campo;
      return (
        <button
          key={campo}
          type="button"
          onClick={() => onAlternar(campo)}
          aria-pressed={activo}
          className={cn(
            "flex min-w-0 items-center justify-center gap-1.5 rounded-control px-2.5 py-2.5 text-xs font-medium whitespace-nowrap transition sm:gap-2 sm:px-3 sm:text-sm",
            activo
              ? "bg-accent/10 text-accent"
              : "border border-border-subtle bg-card text-fg hover:bg-divider",
          )}
        >
          <span className="truncate">{etiqueta}</span>
          {activo &&
            (orden.sentido === "DESC" ? (
              <FiArrowDown className="h-3 w-3 shrink-0" />
            ) : (
              <FiArrowUp className="h-3 w-3 shrink-0" />
            ))}
        </button>
      );
    })}
  </div>
);

export default PackageSortMenu;
