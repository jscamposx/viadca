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
            "flex items-center justify-center gap-2 rounded-control px-3 py-2.5 text-sm font-medium transition",
            activo
              ? "bg-accent/10 text-accent"
              : "border border-border-subtle bg-card text-fg hover:bg-divider",
          )}
        >
          <span>{etiqueta}</span>
          {activo &&
            (orden.sentido === "DESC" ? (
              <FiArrowDown className="h-3 w-3" />
            ) : (
              <FiArrowUp className="h-3 w-3" />
            ))}
        </button>
      );
    })}
  </div>
);

export default PackageSortMenu;
