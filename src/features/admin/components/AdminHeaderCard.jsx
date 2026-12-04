import React from "react";

/**
 * Cabecera reutilizable para páginas de administración.
 * - En mobile (por defecto) muestra tarjeta glass (estilo del dashboard que te gustó)
 * - En pantallas >= lg mantiene el estilo clásico (o se puede ajustar con props)
 * Props:
 *  - title: string
 *  - description: string | node (opcional)
 *  - loading: boolean (para skeleton de description)
 *  - actions: node (botones derecha)
 *  - icon: optional React component (icono decorativo opcional)
 *  - className: extra classes wrapper
 *  - persistentGlass: si true fuerza glass también en desktop
 */
export default function AdminHeaderCard({
  title,
  description,
  loading = false,
  actions = null,
  icon: Icon = null,
  className = "",
  persistentGlass = false,
}) {
  return (
    <div
      className={[
        "mb-4 rounded-2xl transition-colors sm:mb-6",
        "glass-panel glass-border-gradient p-4 shadow-lg sm:p-5",
        !persistentGlass
          ? "lg:border lg:border-gray-100 lg:bg-white lg:shadow-md"
          : "",
        className || "",
      ]
        .filter(Boolean)
        .join(" ")}
    >
      <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
        <div className="min-w-0 flex-1 space-y-2 text-center sm:text-left">
          <div className="flex items-center justify-center gap-3 sm:justify-start">
            {Icon && (
              <span className="rounded-xl bg-blue-50 p-2 text-blue-600 shadow-sm">
                <Icon className="h-5 w-5" />
              </span>
            )}
            <h1 className="text-2xl leading-tight font-extrabold tracking-tight text-indigo-700 sm:text-3xl lg:text-3xl">
              {title}
            </h1>
          </div>
          {loading ? (
            <div className="mx-auto mt-1 h-4 w-60 max-w-full animate-pulse rounded bg-white/50 sm:mx-0" />
          ) : description ? (
            <p className="mx-auto max-w-2xl text-sm text-gray-600/90 sm:mx-0 sm:text-base">
              {description}
            </p>
          ) : null}
        </div>
        {actions && (
          <div className="flex w-full flex-col items-stretch gap-3 sm:w-auto sm:flex-row sm:items-center">
            {actions}
          </div>
        )}
      </div>
    </div>
  );
}
