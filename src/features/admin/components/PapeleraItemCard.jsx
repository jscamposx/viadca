import React from "react";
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
import OptimizedImage from "../../../components/ui/OptimizedImage";
import { getImageUrl } from "../../../utils/imageUtils";
import { formatPrecio, sanitizeMoneda } from "../../../utils/priceUtils";
import { toPackage } from "../../../app/routes";

const PapeleraItemCard = ({
  item,
  onRestore,
  onHardDelete,
  formatDate,
  getDaysUntilPermanentDelete,
}) => {
  const daysLeft = getDaysUntilPermanentDelete(item.eliminadoEn);
  const isUrgent = daysLeft !== null && daysLeft <= 3;
  const isCritical = daysLeft !== null && daysLeft <= 1;

  // Determinar colores según tipo de elemento
  const typeColors = {
    paquete: {
      bg: "from-blue-50 to-blue-100",
      text: "text-blue-600",
      border: "border-blue-200",
      badge: "bg-blue-500/90",
    },
    mayorista: {
      bg: "from-green-50 to-green-100",
      text: "text-green-600",
      border: "border-green-200",
      badge: "bg-green-500/90",
    },
    usuario: {
      bg: "from-amber-50 to-amber-100",
      text: "text-amber-600",
      border: "border-amber-200",
      badge: "bg-amber-500/90",
    },
  };
  const colors = typeColors[item.type] || typeColors.usuario;

  // Moneda normalizada para mostrar precios
  const moneda = sanitizeMoneda(item?.moneda);

  return (
    <div
      className={`group flex h-auto flex-col overflow-hidden rounded-2xl border bg-white shadow-lg transition-all duration-300 hover:shadow-xl ${
        isCritical
          ? "border-red-300 bg-red-50/80"
          : isUrgent
            ? "border-orange-300 bg-orange-50/80"
            : `border-gray-100 ${colors.bg}`
      } `}
    >
      {/* Encabezado con imagen y estado */}
      <div className="relative">
        {/* Badge de urgencia */}
        {isUrgent && (
          <div
            className={`absolute top-3 left-3 z-10 flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-bold text-white shadow-md ${isCritical ? "animate-pulse bg-red-500" : "bg-orange-500"} `}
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
              alt={item.name}
              className="h-full w-full object-cover transition-all duration-500 group-hover:scale-105"
              fallback={
                <div
                  className={`h-full w-full bg-gradient-to-br ${colors.bg} flex items-center justify-center`}
                >
                  <FiPackage className="h-14 w-14 text-blue-400 opacity-80" />
                </div>
              }
            />
          ) : (
            <div
              className={`flex h-full w-full items-center justify-center bg-gradient-to-br ${colors.bg}`}
            >
              {item.type === "paquete" ? (
                <FiPackage className="h-14 w-14 text-blue-400 opacity-80" />
              ) : item.type === "mayorista" ? (
                <FiUsers className="h-14 w-14 text-green-400 opacity-80" />
              ) : (
                <FiUsers className="h-14 w-14 text-amber-400 opacity-80" />
              )}
            </div>
          )}

          {/* Badge de tipo */}
          <div className="absolute top-3 right-3">
            <span
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold text-white shadow-md ${colors.badge} `}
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
          <h3 className="mb-2 line-clamp-1 text-lg leading-tight font-bold text-gray-800 sm:mb-3 sm:line-clamp-2 sm:text-xl">
            {item.name}
          </h3>

          {/* Información específica */}
          <div className="mb-3 space-y-2 sm:mb-4 sm:space-y-3">
            {item.type === "paquete" ? (
              <>
                {item.destinos && item.destinos.length > 0 && (
                  <div className="flex items-start text-gray-600">
                    <FiMapPin className="mt-0.5 mr-2 h-4 w-4 flex-shrink-0 text-blue-500" />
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
                    <div className="text-lg font-bold text-blue-600 sm:text-xl">
                      {formatPrecio(item.precio_base, moneda)}
                    </div>
                  )}
              </>
            ) : item.type === "mayorista" ? (
              <>
                {item.email && (
                  <div className="flex items-start text-gray-600">
                    <span className="min-w-[70px] text-sm font-medium">
                      Email:
                    </span>
                    <span className="ml-2 text-sm break-all">{item.email}</span>
                  </div>
                )}
                {item.telefono && (
                  <div className="flex items-start text-gray-600">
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
                  <div className="flex items-start text-gray-600">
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
                      className={`ml-2 rounded-lg px-2.5 py-1 text-xs font-medium ${
                        item.rol === "admin"
                          ? "bg-red-100 text-red-800"
                          : item.rol === "pre-autorizado"
                            ? "bg-blue-100 text-blue-800"
                            : "bg-gray-100 text-gray-800"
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
        <div className="mt-auto space-y-2 border-t border-gray-100 pt-3 sm:pt-4">
          <div className="flex items-center text-sm text-gray-500">
            <FiCalendar className="mr-2 h-4 w-4 flex-shrink-0 text-gray-400" />
            <span>
              Eliminado:{" "}
              <span className="font-medium">
                {formatDate(item.eliminadoEn)}
              </span>
            </span>
          </div>

          {daysLeft !== null && (
            <div
              className={`flex items-center rounded-lg p-2.5 text-sm ${
                isCritical
                  ? "border border-red-200 bg-red-50 text-red-700"
                  : isUrgent
                    ? "border border-orange-200 bg-orange-50 text-orange-700"
                    : "border border-gray-200 bg-gray-50 text-gray-600"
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
          {item.type === "paquete" && item.url && (
            <Link
              to={toPackage(item.url)}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-center gap-2 rounded-xl border border-gray-200 bg-gray-50 px-4 py-2.5 text-sm font-medium text-gray-700 transition-all hover:border-gray-300 hover:bg-gray-100 focus-visible:ring-2 focus-visible:ring-gray-300 focus-visible:outline-none"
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
              className="flex items-center justify-center gap-2 rounded-xl bg-emerald-500 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-all hover:bg-emerald-600 hover:shadow-md focus-visible:ring-2 focus-visible:ring-emerald-300 focus-visible:outline-none sm:py-3"
            >
              <FiRotateCcw className="h-4 w-4" />
              Restaurar
            </button>

            <button
              type="button"
              aria-label={`Eliminar permanentemente ${item.name}`}
              onClick={() => onHardDelete(item)}
              className="flex items-center justify-center gap-2 rounded-xl bg-red-500 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-all hover:bg-red-600 hover:shadow-md focus-visible:ring-2 focus-visible:ring-red-300 focus-visible:outline-none sm:py-3"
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
