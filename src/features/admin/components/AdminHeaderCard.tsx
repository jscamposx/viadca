import type { ComponentType, ReactNode } from "react";
import { cn } from "@/shared/utils/cn";

/**
 * Cabecera reutilizable para páginas de administración.
 * - En pantallas >= lg mantiene el estilo clásico (o se puede ajustar con props)
 * Props:
 *  - title: string
 *  - description: string | node (opcional)
 *  - loading: boolean (para skeleton de description)
 *  - actions: node (botones derecha)
 *  - icon: optional React component (icono decorativo opcional)
 *  - className: extra classes wrapper
 */
export default function AdminHeaderCard({
  title,
  description,
  loading = false,
  actions = null,
  icon: Icon = null,
  className = "",
}: {
  title: ReactNode;
  description?: ReactNode;
  loading?: boolean;
  actions?: ReactNode;
  icon?: ComponentType<{ className?: string }> | null;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "mb-4 rounded-card border border-border-subtle bg-card p-4 transition-colors sm:mb-6 sm:p-5",
        className,
      )}
    >
      <div className="flex flex-col gap-4 sm:gap-5 lg:flex-row lg:items-center lg:justify-between">
        <div className="min-w-0 flex-1 space-y-2 text-center sm:text-left">
          <div className="flex items-center justify-center gap-3 sm:justify-start">
            {Icon && (
              <span className="shrink-0 rounded-card bg-accent/10 p-2 text-accent">
                <Icon className="h-5 w-5" />
              </span>
            )}
            <h1 className="min-w-0 text-xl leading-tight font-extrabold tracking-tight break-words text-accent sm:text-2xl lg:text-3xl">
              {title}
            </h1>
          </div>
          {loading ? null : description ? (
            <p className="mx-auto max-w-2xl text-sm break-words text-muted/90 sm:mx-0 sm:text-base">
              {description}
            </p>
          ) : null}
        </div>
        {actions && (
          <div className="flex w-full flex-col flex-wrap items-stretch gap-3 sm:w-auto sm:flex-row sm:items-center sm:justify-end">
            {actions}
          </div>
        )}
      </div>
    </div>
  );
}
