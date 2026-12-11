import { cn } from "@/shared/utils/cn";
import { Link } from "react-router-dom";
import {
  FiTrash2,
  FiRotateCcw,
  FiCalendar,
  FiEye,
  FiPackage,
  FiUsers,
  FiMapPin,
  FiClock,
  FiAlertTriangle,
} from "react-icons/fi";
import OptimizedImage from "@/shared/components/ui/OptimizedImage";
import { getImageUrl } from "@/shared/utils/imageUtils";
import { formatPrecio, sanitizeMoneda } from "@/shared/utils/priceUtils";
import { toPackage } from "@/app/routes";
import type { ElementoDePapelera } from "@/features/admin/adminTypes";

const PapeleraItemCard = ({
  item,
  onRestore,
  onHardDelete,
  formatDate,
  getDaysUntilPermanentDelete,
}: {
  item: ElementoDePapelera;
  onRestore: (item: ElementoDePapelera) => void;
  onHardDelete: (item: ElementoDePapelera) => void;
  formatDate: (fecha?: string | null) => string;
  getDaysUntilPermanentDelete: (fecha?: string | null) => number | null;
}) => {
  const daysLeft = getDaysUntilPermanentDelete(item.eliminadoEn);
  const isUrgent = daysLeft !== null && daysLeft <= 3;
  const isCritical = daysLeft !== null && daysLeft <= 1;

  // Determinar colores según tipo de elemento
  const typeColors: Record<
    ElementoDePapelera["type"],
    { bg: string; text: string; border: string; badge: string }
  > = {
    paquete: {
      bg: "bg-accent/10",
      text: "text-accent",
      border: "border-accent/25",
      badge: "bg-accent-bg/90 text-accent-fg",
    },
    mayorista: {
      bg: "bg-success/10",
      text: "text-success",
      border: "border-success/25",
      badge: "bg-success-bg/90 text-success-fg",
    },
    usuario: {
      bg: "bg-warning/10",
      text: "text-warning",
      border: "border-warning/25",
      badge: "bg-warning-bg/90 text-warning-fg",
    },
  };
  const colors = typeColors[item.type] || typeColors.usuario;

  // Moneda normalizada para mostrar precios
  const moneda = sanitizeMoneda(item?.moneda);

  return (
    <div
      data-superficie
      className={`group flex h-auto flex-col overflow-hidden rounded-card border bg-card transition-all duration-300 ${
        isCritical
          ? "border-destructive/25 bg-destructive/10"
          : isUrgent
            ? "border-warning/25 bg-warning/10"
            : `border-border-subtle ${colors.bg}`
      } `}
    >
      {/* Encabezado con imagen y estado */}
      <div className="relative">
        {/* Badge de urgencia */}
        {isUrgent && (
          <div
            className={`absolute top-3 left-3 z-10 flex items-center gap-1 rounded-control px-3 py-1.5 text-xs font-bold ${isCritical ? "animate-pulse bg-destructive-bg text-destructive-fg" : "bg-warning-bg text-warning-fg"} `}
          >
            <FiAlertTriangle className="h-4 w-4" />
            <span>
              {daysLeft === 0
                ? "¡Eliminar hoy!"
                : `${daysLeft} ${daysLeft === 1 ? "día" : "días"}`}
            </span>
          </div>
        )}

        {/* Imagen */}
        <div className="relative h-28 overflow-hidden sm:h-36 md:h-40">
          {item.type === "paquete" && item.imagen_principal ? (
            <OptimizedImage
              src={getImageUrl(item.imagen_principal)}
              alt={item.name ?? "Imagen del paquete"}
              className="h-full w-full object-cover transition-all duration-500 group-hover:scale-105"
            />
          ) : (
            <div
              className={cn(
                "flex h-full w-full items-center justify-center",
                colors.bg,
              )}
            >
              {item.type === "paquete" ? (
                <FiPackage className="h-14 w-14 text-accent opacity-80" />
              ) : item.type === "mayorista" ? (
                <FiUsers className="h-14 w-14 text-success opacity-80" />
              ) : (
                <FiUsers className="h-14 w-14 text-warning opacity-80" />
              )}
            </div>
          )}

          {/* Badge de tipo */}
          <div className="absolute top-3 right-3">
            <span
              className={`rounded-control px-3 py-1.5 text-xs font-semibold ${colors.badge} `}
            >
              {item.type === "paquete"
                ? "Paquete"
                : item.type === "mayorista"
                  ? "Mayorista"
                  : "Usuario"}
            </span>
          </div>
        </div>
      </div>

      {/* Contenido principal */}
      <div className="flex h-full flex-col p-4 sm:p-5">
        <div className="flex-1">
          {/* Título */}
          <h3 className="mb-2 line-clamp-1 text-lg leading-tight font-bold text-fg sm:mb-3 sm:line-clamp-2 sm:text-xl">
            {item.name}
          </h3>

          {/* Información específica */}
          <div className="mb-3 space-y-2 sm:mb-4 sm:space-y-3">
            {item.type === "paquete" ? (
              <>
                {item.destinos && item.destinos.length > 0 && (
                  <div className="flex items-start text-muted">
                    <FiMapPin className="mt-0.5 mr-2 h-4 w-4 flex-shrink-0 text-accent" />
                    <span className="line-clamp-2 text-sm">
                      {item.destinos
                        .slice(0, 2)
                        .map((d) => d.nombre)
                        .join(", ")}
                      {item.destinos.length > 2 &&
                        ` +${item.destinos.length - 2} más`}
                    </span>
                  </div>
                )}
                {item.precio_base !== null &&
                  item.precio_base !== undefined &&
                  item.precio_base !== "" && (
                    <div className="text-lg font-bold text-accent sm:text-xl">
                      {formatPrecio(item.precio_base, moneda)}
                    </div>
                  )}
              </>
            ) : item.type === "mayorista" ? (
              <>
                {item.email && (
                  <div className="flex items-start text-muted">
                    <span className="min-w-[70px] text-sm font-medium">
                      Email:
                    </span>
                    <span className="ml-2 text-sm break-all">{item.email}</span>
                  </div>
                )}
                {item.telefono && (
                  <div className="flex items-start text-muted">
                    <span className="min-w-[70px] text-sm font-medium">
                      Teléfono:
                    </span>
                    <span className="ml-2 text-sm">{item.telefono}</span>
                  </div>
                )}
              </>
            ) : (
              <>
                {item.correo && (
                  <div className="flex items-start text-muted">
                    <span className="min-w-[70px] text-sm font-medium">
                      Email:
                    </span>
                    <span className="ml-2 text-sm break-all">
                      {item.correo}
                    </span>
                  </div>
                )}
                {item.rol && (
                  <div className="flex items-center">
                    <span className="min-w-[70px] text-sm font-medium">
                      Rol:
                    </span>
                    <span
                      className={`ml-2 rounded-control px-2.5 py-1 text-xs font-medium ${
                        item.rol === "admin"
                          ? "bg-destructive/10 text-destructive"
                          : item.rol === "pre-autorizado"
                            ? "bg-accent/10 text-accent"
                            : "bg-divider text-fg"
                      } `}
                    >
                      {item.rol === "admin"
                        ? "Administrador"
                        : item.rol === "pre-autorizado"
                          ? "Pre-autorizado"
                          : "Usuario"}
                    </span>
                  </div>
                )}
              </>
            )}
          </div>
        </div>

        {/* Información temporal */}
        <div className="mt-auto space-y-2 border-t border-border-subtle pt-3 sm:pt-4">
          <div className="flex items-center text-sm text-muted">
            <FiCalendar className="mr-2 h-4 w-4 flex-shrink-0 text-muted" />
            <span>
              Eliminado:{" "}
              <span className="font-medium">
                {formatDate(item.eliminadoEn)}
              </span>
            </span>
          </div>

          {daysLeft !== null && (
            <div
              className={`flex items-center rounded-control p-2.5 text-sm ${
                isCritical
                  ? "border border-destructive/25 bg-destructive/10 text-destructive"
                  : isUrgent
                    ? "border border-warning/25 bg-warning/10 text-warning"
                    : "border border-border-subtle bg-window text-muted"
              } `}
            >
              <FiClock className="mr-2 h-4 w-4 flex-shrink-0" />
              <span>
                {daysLeft === 0
                  ? "Se elimina hoy automáticamente"
                  : `Eliminación en ${daysLeft} ${daysLeft === 1 ? "día" : "días"}`}
              </span>
            </div>
          )}
        </div>

        {/* Botones de acción */}
        <div className="mt-4 space-y-2">
          {item.type === "paquete" && (item.codigoUrl || item.url) && (
            <Link
              to={toPackage(item.codigoUrl ?? item.url ?? "")}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-center gap-2 rounded-card border border-border-subtle bg-window px-4 py-2.5 text-sm font-medium text-fg transition-all hover:border-border-subtle hover:bg-divider focus-visible:ring-2 focus-visible:ring-border-subtle focus-visible:outline-none"
            >
              <FiEye className="h-4 w-4" />
              Vista previa
            </Link>
          )}

          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 sm:gap-3">
            <button
              type="button"
              aria-label={`Restaurar ${item.name}`}
              onClick={() => onRestore(item)}
              className="flex items-center justify-center gap-2 rounded-card bg-success-bg px-4 py-2.5 text-sm font-semibold text-success-fg transition-all hover:bg-success-bg focus-visible:ring-2 focus-visible:ring-success/30 focus-visible:outline-none sm:py-3"
            >
              <FiRotateCcw className="h-4 w-4" />
              Restaurar
            </button>

            <button
              type="button"
              aria-label={`Eliminar permanentemente ${item.name}`}
              onClick={() => onHardDelete(item)}
              className="flex items-center justify-center gap-2 rounded-card bg-destructive-bg px-4 py-2.5 text-sm font-semibold text-white transition-all hover:bg-destructive-bg focus-visible:ring-2 focus-visible:ring-destructive/30 focus-visible:outline-none sm:py-3"
            >
              <FiTrash2 className="h-4 w-4" />
              Eliminar
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PapeleraItemCard;
