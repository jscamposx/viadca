import React, { memo } from "react";
import { Link } from "react-router-dom";
import { FiUsers, FiTag, FiCalendar, FiEdit2, FiTrash2 } from "react-icons/fi";

const MayoristaCard = ({ mayorista, onDelete }) => {
  if (!mayorista) return null;

  return (
    <div className="group flex h-full transform flex-col overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-lg transition-all duration-300 hover:-translate-y-1 hover:shadow-xl sm:rounded-3xl">
      {/* Header de la tarjeta */}
      <div className="relative bg-gradient-to-br from-purple-50 via-indigo-50 to-blue-50 p-4 sm:p-5 lg:p-6">
        <div className="flex items-center gap-4">
          <div className="rounded-xl bg-gradient-to-br from-purple-500 to-indigo-600 p-3 shadow-md transition-all duration-300 group-hover:scale-110 group-hover:rotate-3">
            <FiUsers className="text-xl text-white" />
          </div>
          <div className="min-w-0 flex-1">
            <h3 className="truncate text-lg font-bold text-gray-900 transition-colors duration-200 group-hover:text-purple-600 sm:text-xl">
              {mayorista.nombre}
            </h3>
            <div className="mt-1 flex items-center gap-2">
              <span className="inline-flex items-center rounded-lg bg-white/80 px-2.5 py-1 text-xs font-medium text-purple-700 shadow-sm">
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
          <div className="cursor-pointer rounded-lg bg-teal-50 p-3 text-center transition-all duration-200 hover:scale-105 hover:bg-teal-100 hover:shadow-md">
            <FiTag className="mx-auto mb-1 h-4 w-4 text-teal-500 transition-transform duration-200" />
            <div
              className="truncate text-xs font-medium text-teal-700"
              title={mayorista.tipo_producto}
            >
              {mayorista.tipo_producto || "Sin tipo"}
            </div>
          </div>

          <div className="cursor-pointer rounded-lg bg-blue-50 p-3 text-center transition-all duration-200 hover:scale-105 hover:bg-blue-100 hover:shadow-md">
            <FiCalendar className="mx-auto mb-1 h-4 w-4 text-blue-500 transition-transform duration-200" />
            <div className="text-xs font-medium text-blue-700">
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
            <p className="mb-2 text-xs font-medium text-gray-500">
              INFORMACIÓN
            </p>
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600">Tipo:</span>
                <span className="ml-2 truncate text-sm font-medium text-gray-900">
                  {mayorista.tipo_producto || "No especificado"}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600">Creado:</span>
                <span className="text-sm font-medium text-gray-900">
                  {mayorista.creadoEn || mayorista.created_at
                    ? new Date(
                        mayorista.creadoEn || mayorista.created_at,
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
              to={`/admin/mayoristas/editar/${mayorista.id}`}
              className="grupo/editar flex transform items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-blue-500 to-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-all duration-300 hover:-translate-y-1 hover:scale-105 hover:from-indigo-600 hover:to-purple-700 hover:shadow-xl"
              title="Editar mayorista"
            >
              <FiEdit2 className="grupo-hover/editar:scale-110 grupo-hover/editar:rotate-45 h-4 w-4 transition-all duration-300" />
              <span className="grupo-hover/editar:tracking-wide transition-all duration-200">
                Editar
              </span>
            </Link>

            {/* Mover a papelera */}
            <button
              onClick={() => onDelete?.(mayorista.id, mayorista.nombre)}
              className="grupo/eliminar flex transform items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-orange-500 to-red-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-all duration-300 hover:-translate-y-1 hover:scale-105 hover:from-orange-600 hover:to-red-700 hover:shadow-xl"
              title="Mover a papelera"
            >
              <FiTrash2 className="grupo-hover/eliminar:scale-125 grupo-hover/eliminar:rotate-12 h-4 w-4 transition-all duration-300" />
              <span className="grupo-hover/eliminar:font-bold transition-all duration-200">
                Eliminar
              </span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default memo(MayoristaCard);
