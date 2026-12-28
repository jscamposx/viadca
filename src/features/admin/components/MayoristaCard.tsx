import { memo } from "react";
import { Link, useLocation } from "react-router-dom";
import { FiUsers, FiTag, FiCalendar, FiEdit2, FiTrash2 } from "react-icons/fi";
import { toAdminWholesalerEdit } from "@/app/routes";
import type { MayoristaDeAdmin } from "@/features/admin/adminTypes";

const MayoristaCard = ({
  mayorista,
  onDelete,
}: {
  mayorista?: MayoristaDeAdmin | null;
  onDelete?: (id: MayoristaDeAdmin["id"], nombre: string) => void;
}) => {
  const { search } = useLocation();
  if (!mayorista) return null;

  return (
    <div className="group flex h-full transform flex-col overflow-hidden rounded-card border border-border-subtle bg-card transition-all duration-300 hover:-translate-y-1 sm:rounded-card">
      {/* Header de la tarjeta */}
      <div className="relative bg-accent/10 p-4 sm:p-5 lg:p-6">
        <div className="flex items-center gap-3 sm:gap-4">
          <div className="shrink-0 rounded-card bg-accent-bg p-3 transition-all duration-300 group-hover:scale-110 group-hover:rotate-3">
            <FiUsers className="text-xl text-white" />
          </div>
          <div className="min-w-0 flex-1">
            <h3 className="truncate text-lg font-bold text-fg transition-colors duration-200 group-hover:text-accent sm:text-xl">
              {mayorista.nombre}
            </h3>
            <div className="mt-1 flex min-w-0 items-center gap-2">
              <span
                className="inline-flex max-w-full items-center truncate rounded-control bg-card px-2.5 py-1 text-xs font-medium text-accent"
                title={mayorista.clave ?? "Sin clave"}
              >
                {mayorista.clave}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Contenido de la tarjeta */}
      <div className="flex flex-1 flex-col p-4 sm:p-5 lg:p-6">
        {/* Información en cards pequeñas */}
        <div className="mb-4 grid grid-cols-2 gap-2">
          <div className="cursor-pointer rounded-control bg-success/10 p-3 text-center transition-all duration-200 hover:scale-105 hover:bg-success/10">
            <FiTag className="mx-auto mb-1 h-4 w-4 text-success transition-transform duration-200" />
            <div
              className="truncate text-xs font-medium text-success"
              title={mayorista.tipo_producto ?? undefined}
            >
              {mayorista.tipo_producto || "Sin tipo"}
            </div>
          </div>

          <div className="cursor-pointer rounded-control bg-accent/10 p-3 text-center transition-all duration-200 hover:scale-105 hover:bg-accent/10">
            <FiCalendar className="mx-auto mb-1 h-4 w-4 text-accent transition-transform duration-200" />
            <div className="text-xs font-medium text-accent">
              {mayorista.creadoEn
                ? new Date(mayorista.creadoEn).toLocaleDateString("es-MX", {
                    month: "short",
                    day: "numeric",
                  })
                : "N/A"}
            </div>
          </div>
        </div>

        {/* Información adicional */}
        <div className="flex-1">
          <div className="mb-4">
            <p className="mb-2 text-xs font-medium text-muted">INFORMACIÓN</p>
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="shrink-0 text-sm text-muted">Tipo:</span>
                <span className="min-w-0 truncate text-right text-sm font-medium text-fg">
                  {mayorista.tipo_producto || "No especificado"}
                </span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="shrink-0 text-sm text-muted">Creado:</span>
                <span className="text-sm font-medium whitespace-nowrap text-fg">
                  {mayorista.creadoEn || mayorista.created_at
                    ? new Date(
                        (mayorista.creadoEn || mayorista.created_at) as string,
                      ).toLocaleDateString("es-MX")
                    : "N/A"}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Botones de acción - Siempre en la parte inferior */}
        <div className="space-y-2">
          {/* Fila principal */}
          <div className="grid grid-cols-2 gap-2">
            {/* Editar */}
            <Link
              to={toAdminWholesalerEdit(mayorista.id)}
              // Al guardar se vuelve a la lista con estos filtros y esta página.
              state={{ busqueda: search }}
              className="group/editar flex transform items-center justify-center gap-2 rounded-card bg-accent-bg px-3 py-2.5 text-sm font-semibold whitespace-nowrap text-white transition-all duration-300 hover:-translate-y-0.5 hover:scale-[1.02]"
              title="Editar mayorista"
            >
              <FiEdit2 className="h-4 w-4 shrink-0 transition-all duration-300 group-hover/editar:scale-110 group-hover/editar:rotate-45" />
              <span>Editar</span>
            </Link>

            {/* Mover a papelera */}
            <button
              type="button"
              onClick={() => onDelete?.(mayorista.id, mayorista.nombre)}
              className="group/eliminar flex transform items-center justify-center gap-2 rounded-card bg-warning-bg px-3 py-2.5 text-sm font-semibold whitespace-nowrap text-warning-fg transition-all duration-300 hover:-translate-y-0.5 hover:scale-[1.02]"
              title="Mover a papelera"
            >
              <FiTrash2 className="h-4 w-4 shrink-0 transition-all duration-300 group-hover/eliminar:scale-110 group-hover/eliminar:rotate-12" />
              <span>Eliminar</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default memo(MayoristaCard);
