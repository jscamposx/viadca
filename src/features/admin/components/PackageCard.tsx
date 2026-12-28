import { Link, useLocation } from "react-router-dom";
import {
  FiCalendar,
  FiDollarSign,
  FiDownload,
  FiEdit2,
  FiEye,
  FiMapPin,
  FiStar,
  FiTrash2,
  FiUsers,
} from "react-icons/fi";
import OptimizedImage from "@/shared/components/ui/OptimizedImage";
import { formatPrecio, sanitizeMoneda } from "@/shared/utils/priceUtils";
import { toAdminPackageEdit, toPackage } from "@/app/routes";
import type { MayoristaDePaquete } from "@/features/package";
import type { PaqueteDeAdmin } from "@/features/admin/adminTypes";

/**
 * Una tarjeta de paquete en la rejilla de `/admin/paquetes`.
 *
 * Grande a proposito: es una sola cosa --la ficha de un paquete-- con
 * seis zonas que cambian juntas (imagen, favorito, precio, estado,
 * datos, acciones). Partirla en seis daria seis componentes que solo se
 * usan aqui y una interfaz de doce props.
 */
const PackageCard = ({
  paquete,
  favoritoCargando,
  onAlternarFavorito,
  onExportar,
  onEliminar,
}: {
  paquete: PaqueteDeAdmin;
  favoritoCargando?: boolean;
  onAlternarFavorito: (paquete: PaqueteDeAdmin) => void;
  onExportar: (id: PaqueteDeAdmin["id"]) => void;
  onEliminar: (id: PaqueteDeAdmin["id"], titulo?: string | null) => void;
}) => {
  const { search } = useLocation();
  const moneda = sanitizeMoneda(paquete?.moneda);
  const precioTotalFormatted = formatPrecio(paquete?.precio_total, moneda);

  return (
    <div
      data-superficie
      className="group flex h-full transform flex-col overflow-hidden rounded-card border border-border-subtle bg-card transition-all duration-300 hover:-translate-y-1 sm:rounded-card"
    >
      {/* Imagen del paquete */}
      <div className="relative h-48 overflow-hidden sm:h-52">
        {paquete.primera_imagen ? (
          <OptimizedImage
            src={paquete.primera_imagen}
            alt={paquete.titulo ?? "Imagen del paquete"}
            width={600}
            height={400}
            quality="auto"
            format="webp"
            crop="fill"
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
            lazy={true}
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center bg-accent/10 p-4 text-muted sm:p-6">
            <div className="mb-3 flex h-16 w-16 items-center justify-center rounded-card border-2 border-dashed border-border-subtle bg-card sm:mb-4 sm:h-20 sm:w-20 sm:rounded-card">
              <FiMapPin className="h-8 w-8 text-muted sm:h-10 sm:w-10" />
            </div>
            <span className="text-center text-xs font-medium text-muted sm:text-sm">
              Sin imagen disponible
            </span>
          </div>
        )}

        {/* Overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/20 via-transparent to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100"></div>

        {/* Botón favorito (separado del precio) */}
        <div className="absolute top-2 right-2 z-20 sm:top-3 sm:right-3">
          <button
            type="button"
            onClick={() => onAlternarFavorito(paquete)}
            disabled={!!favoritoCargando}
            className={`group/fav relative flex items-center justify-center rounded-card border p-2 text-xs font-semibold transition-all duration-300 focus:ring-2 focus:ring-warning/30 focus:ring-offset-2 focus:outline-none ${
              paquete.favorito
                ? "border-warning/25 bg-warning/10 text-warning hover:bg-warning/10"
                : "border-border-subtle bg-card text-muted hover:bg-warning/10 hover:text-warning"
            } ${favoritoCargando ? "cursor-not-allowed opacity-50" : "cursor-pointer hover:scale-105 active:scale-95"}`}
            title={
              paquete.favorito ? "Quitar de favoritos" : "Marcar como favorito"
            }
            aria-pressed={paquete.favorito}
            aria-label={
              paquete.favorito
                ? `Quitar ${paquete.titulo} de favoritos`
                : `Marcar ${paquete.titulo} como favorito`
            }
          >
            <FiStar
              className={`h-4 w-4 transition-colors duration-300 ${
                paquete.favorito ? "fill-current" : "group-hover/fav:scale-110"
              }`}
            />
            <span className="sr-only">Toggle favorito</span>
            <span
              className={`absolute inset-0 animate-ping rounded-card ring-2 ring-warning/30 ${
                paquete.favorito
                  ? "opacity-70"
                  : "opacity-0 group-hover/fav:opacity-40"
              }`}
            />
            <span className="pointer-events-none absolute top-full right-0 mt-1 rounded-control bg-fg px-2 py-1 text-[10px] font-medium whitespace-nowrap text-window opacity-0 transition-opacity group-hover/fav:opacity-100">
              {paquete.favorito ? "Favorito" : "Marcar favorito"}
            </span>
          </button>
        </div>

        {/* Badge de precio reposicionado (esquina inferior derecha) */}
        <div
          className="absolute right-2 bottom-2 z-20 sm:right-3 sm:bottom-3"
          title={`Moneda: ${moneda}`}
        >
          <div className="flex items-center gap-1.5 rounded-card border border-border-subtle/70 bg-card px-2.5 py-1.5 sm:gap-2 sm:px-4 sm:py-2">
            <span className="text-[11px] font-bold tracking-tight text-accent sm:text-sm">
              {precioTotalFormatted}
            </span>
            <span className="rounded-control bg-accent-bg/10 px-1.5 py-0.5 text-[9px] leading-none font-semibold tracking-wide text-accent uppercase sm:text-[10px]">
              {moneda}
            </span>
          </div>
        </div>

        {/* Badge de estado */}
        <div className="absolute top-2 left-2 z-10 sm:top-3 sm:left-3">
          <div
            className={`rounded-control border px-2 py-1 text-xs font-semibold backdrop-blur-sm sm:rounded-card sm:px-3 sm:py-1.5 ${
              paquete.activo
                ? "border-success bg-success-bg text-success-fg"
                : "border-destructive bg-destructive-bg text-white"
            }`}
          >
            <div className="flex items-center gap-1 sm:gap-2">
              <div className="h-1.5 w-1.5 shrink-0 animate-pulse rounded-full bg-card sm:h-2 sm:w-2"></div>
              <span className="hidden sm:inline">
                {paquete.activo ? "ACTIVO" : "INACTIVO"}
              </span>
              <span className="sm:hidden">
                {paquete.activo ? "ACTIVO" : "INACTIVO"}
              </span>
            </div>
          </div>
        </div>

        {/* Clave mayorista */}
        {paquete.clave_mayorista && (
          <div className="absolute bottom-2 left-2 z-10 max-w-[calc(100%-9.5rem)] sm:bottom-3 sm:left-3">
            <div
              className="truncate rounded-control border border-border-subtle bg-card px-2 py-1 text-xs font-semibold text-fg sm:rounded-card sm:px-3 sm:py-1.5"
              title={paquete.clave_mayorista}
            >
              {paquete.clave_mayorista}
            </div>
          </div>
        )}
      </div>

      {/* Contenido de la tarjeta */}
      <div className="flex flex-1 flex-col p-4 sm:p-5">
        {/* Título */}
        <h2 className="mb-3 line-clamp-2 text-lg font-bold break-words text-fg transition-colors duration-200 group-hover:text-accent sm:mb-4 sm:text-xl">
          {paquete.titulo}
        </h2>

        {/* Contenido variable que puede crecer */}
        <div className="flex-1">
          {/* Información en cards pequeñas */}
          <div className="mb-3 grid grid-cols-[repeat(auto-fit,minmax(min(100%,76px),1fr))] gap-1.5 sm:mb-4 sm:gap-2">
            {paquete.fecha_inicio && (
              <div className="min-w-0 cursor-pointer overflow-hidden rounded-control bg-accent/10 p-2 text-center transition-all duration-200 hover:scale-[1.02] hover:bg-accent/10 sm:rounded-card sm:p-2.5">
                <FiCalendar className="mx-auto mb-1 h-3 w-3 text-accent transition-transform duration-200 sm:h-4 sm:w-4" />
                <div className="truncate text-xs font-medium text-accent">
                  {new Date(paquete.fecha_inicio).toLocaleDateString("es-MX", {
                    month: "short",
                    day: "numeric",
                  })}
                </div>
              </div>
            )}

            {paquete.mayoristas && paquete.mayoristas.length > 0 && (
              <div className="min-w-0 cursor-pointer overflow-hidden rounded-control bg-accent/10 p-2 text-center transition-all duration-200 hover:scale-[1.02] hover:bg-accent/10 sm:rounded-card sm:p-2.5">
                <FiUsers className="mx-auto mb-1 h-3 w-3 text-accent transition-transform duration-200 sm:h-4 sm:w-4" />
                <div className="truncate text-xs font-medium text-accent">
                  {paquete.mayoristas.length}{" "}
                  <span className="hidden sm:inline">mayor.</span>
                </div>
              </div>
            )}

            {paquete.destinos && paquete.destinos.length > 0 && (
              <div className="min-w-0 cursor-pointer overflow-hidden rounded-control bg-success/10 p-2 text-center transition-all duration-200 hover:scale-[1.02] hover:bg-success/10 sm:rounded-card sm:p-2.5">
                <FiMapPin className="mx-auto mb-1 h-3 w-3 text-success transition-transform duration-200 sm:h-4 sm:w-4" />
                <div className="truncate text-xs font-medium text-success">
                  {paquete.destinos.length}{" "}
                  <span className="hidden sm:inline">dest.</span>
                </div>
              </div>
            )}

            {/* Moneda */}
            <div
              className="min-w-0 cursor-pointer overflow-hidden rounded-control bg-warning/10 p-2 text-center transition-all duration-200 hover:scale-[1.02] hover:bg-warning/10 sm:rounded-card sm:p-2.5"
              title={`Moneda: ${sanitizeMoneda(paquete?.moneda)}`}
            >
              <FiDollarSign className="mx-auto mb-1 h-3 w-3 text-warning transition-transform duration-200 sm:h-4 sm:w-4" />
              <div className="truncate text-xs font-medium tracking-wide text-warning uppercase">
                {sanitizeMoneda(paquete?.moneda)}
              </div>
            </div>
            {paquete.favorito && (
              <div className="relative col-span-1 min-w-0 cursor-pointer overflow-hidden rounded-control bg-warning/10 p-2 text-center ring-1 ring-warning/30 transition-all duration-200 hover:scale-[1.02] hover:bg-warning/10 sm:rounded-card sm:p-2.5">
                <FiStar className="mx-auto mb-1 h-3 w-3 text-warning sm:h-4 sm:w-4" />
                <div className="truncate text-[10px] font-medium tracking-wide text-warning uppercase">
                  Fav
                </div>
                <span className="absolute inset-0 bg-gradient-to-br from-warning/10 via-transparent to-transparent" />
              </div>
            )}
          </div>

          {/* Mayoristas - Completo para desktop, simplificado para móvil */}
          {paquete.mayoristas && paquete.mayoristas.length > 0 && (
            <div className="mb-3 sm:mb-4">
              <p className="mb-1 text-xs font-medium text-muted sm:mb-2">
                MAYORISTAS
              </p>
              <div className="flex flex-wrap gap-1 lg:gap-2">
                {/* Versión móvil - limitada a 2 */}
                <div className="flex flex-wrap gap-1 lg:hidden">
                  {paquete.mayoristas
                    .slice(0, 2)
                    .map((mayorista: MayoristaDePaquete, idx: number) => {
                      const clave =
                        (typeof mayorista === "string"
                          ? mayorista
                          : (mayorista?.clave ?? mayorista?.nombre)) ??
                        "Mayorista";
                      const displayClave =
                        typeof clave === "string"
                          ? clave.length > 8
                            ? `${clave.substring(0, 8)}...`
                            : clave
                          : "Mayorista";
                      const key = mayorista?.id ?? clave ?? idx;
                      return (
                        <span
                          key={key}
                          className="inline-block rounded-control bg-window px-2 py-1 text-xs font-medium text-fg"
                          title={String(clave)}
                        >
                          {displayClave}
                        </span>
                      );
                    })}
                  {paquete.mayoristas.length > 2 && (
                    <span className="inline-block rounded-control bg-accent/10 px-2 py-1 text-xs font-medium text-accent">
                      +{paquete.mayoristas.length - 2}
                    </span>
                  )}
                </div>

                {/* Versión desktop - completa */}
                <div className="hidden lg:flex lg:flex-wrap lg:gap-2">
                  {paquete.mayoristas.map(
                    (mayorista: MayoristaDePaquete, idx: number) => {
                      const clave =
                        (typeof mayorista === "string"
                          ? mayorista
                          : (mayorista?.clave ?? mayorista?.nombre)) ??
                        "Mayorista";
                      const nombre =
                        typeof mayorista === "object"
                          ? mayorista?.nombre
                          : undefined;
                      const key = mayorista?.id ?? clave ?? idx;
                      const title = `${nombre ?? clave}${
                        nombre && clave ? ` - ${clave}` : ""
                      }`;
                      return (
                        <span
                          key={key}
                          className="inline-block max-w-full truncate rounded-card border border-border-subtle bg-window px-3 py-1.5 text-sm font-medium text-fg transition-all duration-200 hover:text-accent"
                          title={title}
                        >
                          {clave}
                        </span>
                      );
                    },
                  )}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Botones de acción - Rediseñados para móvil y siempre en la parte inferior */}
        <div className="space-y-2 sm:space-y-3">
          {/* Fila principal */}
          <div className="grid grid-cols-2 gap-2 sm:gap-3">
            {/* Vista Previa */}
            <Link
              to={toPackage(paquete.codigoUrl ?? paquete.url ?? "")}
              target="_blank"
              rel="noopener noreferrer"
              className="group/vista-previa flex transform items-center justify-center gap-1.5 rounded-control border border-border-subtle bg-window px-2.5 py-2.5 text-xs font-semibold whitespace-nowrap text-fg transition-all duration-300 hover:-translate-y-0.5 hover:scale-[1.02] hover:text-accent sm:gap-2 sm:rounded-card sm:px-3 sm:py-3 sm:text-sm"
              title="Vista previa del paquete"
            >
              <FiEye className="h-3.5 w-3.5 shrink-0 transition-all duration-300 group-hover/vista-previa:scale-110 group-hover/vista-previa:text-accent sm:h-4 sm:w-4" />
              <span className="hidden sm:inline">Vista previa</span>
              <span className="sm:hidden">Ver</span>
            </Link>

            {/* Editar */}
            <Link
              to={toAdminPackageEdit(paquete.id ?? "")}
              // Al guardar se vuelve a la lista con estos filtros y esta página.
              state={{ busqueda: search }}
              className="group/editar flex transform items-center justify-center gap-1.5 rounded-control bg-accent-bg px-2.5 py-2.5 text-xs font-semibold whitespace-nowrap text-white transition-all duration-300 hover:-translate-y-0.5 hover:scale-[1.02] sm:gap-2 sm:rounded-card sm:px-3 sm:py-3 sm:text-sm"
              title="Editar paquete"
            >
              <FiEdit2 className="h-3.5 w-3.5 shrink-0 transition-all duration-300 group-hover/editar:scale-110 group-hover/editar:rotate-45 group-hover/editar:text-warning sm:h-4 sm:w-4" />
              <span>Editar</span>
            </Link>
          </div>

          {/* Fila secundaria */}
          <div className="grid grid-cols-2 gap-2 sm:gap-3">
            {/* Exportar */}
            <button
              type="button"
              onClick={() => onExportar(paquete.id)}
              className="group/exportar flex transform items-center justify-center gap-1.5 rounded-control bg-success-bg px-2.5 py-2.5 text-xs font-semibold whitespace-nowrap text-success-fg transition-all duration-300 hover:-translate-y-0.5 hover:scale-[1.02] sm:gap-2 sm:rounded-card sm:px-3 sm:py-3 sm:text-sm"
              title="Exportar a Excel"
            >
              <FiDownload className="h-3.5 w-3.5 shrink-0 transition-all duration-300 group-hover/exportar:translate-y-0.5 group-hover/exportar:scale-110 sm:h-4 sm:w-4" />
              <span className="hidden sm:inline">Exportar</span>
              <span className="sm:hidden">Excel</span>
            </button>

            {/* Mover a papelera */}
            <button
              type="button"
              onClick={() => onEliminar(paquete.id, paquete.titulo)}
              className="group/eliminar flex transform items-center justify-center gap-1.5 rounded-control bg-warning-bg px-2.5 py-2.5 text-xs font-semibold whitespace-nowrap text-warning-fg transition-all duration-300 hover:-translate-y-0.5 hover:scale-[1.02] sm:gap-2 sm:rounded-card sm:px-3 sm:py-3 sm:text-sm"
              title="Mover a papelera"
            >
              <FiTrash2 className="h-3.5 w-3.5 shrink-0 transition-all duration-300 group-hover/eliminar:scale-110 group-hover/eliminar:-rotate-12 sm:h-4 sm:w-4" />
              <span>Eliminar</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PackageCard;
