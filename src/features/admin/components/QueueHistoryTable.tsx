import { useId, useState } from "react";
import type { ComponentProps, ComponentType } from "react";
import {
  FiFilter,
  FiRefreshCw,
  FiChevronLeft,
  FiChevronRight,
  FiUser,
  FiClock,
  FiAlertCircle,
  FiCheckCircle,
  FiLoader,
  FiXCircle,
  FiPause,
  FiEye,
} from "react-icons/fi";
import useQueueHistory from "@/features/admin/hooks/useQueueHistory";
import { Badge } from "@/shared/components/ui";
import type { ColaTarea } from "@/shared/api/schemas";
import type { FiltrosDeCola } from "@/features/admin/hooks/useQueueStats";

/** El tono que acepta `Badge`. */
type TonoDeBadge = NonNullable<ComponentProps<typeof Badge>["tone"]>;

const STATUS_CONFIG: Record<
  string,
  {
    label: string;
    icon: ComponentType<{
      className?: string;
      "aria-hidden"?: boolean | "true";
    }>;
    tone: TonoDeBadge;
  }
> = {
  completed: {
    label: "Completada",
    icon: FiCheckCircle,
    tone: "success",
  },
  failed: {
    label: "Fallida",
    icon: FiXCircle,
    tone: "destructive",
  },
  started: {
    label: "En Proceso",
    icon: FiLoader,
    tone: "accent",
  },
  enqueued: {
    label: "En Cola",
    icon: FiClock,
    tone: "warning",
  },
  rejected: {
    label: "Rechazada",
    icon: FiPause,
    tone: "neutral",
  },
};

/**
 * Verbo HTTP -> tono semántico por lo que hace, no por un color arbitrario:
 * leer es neutro, crear es éxito, modificar avisa y borrar es destructivo.
 * Antes eran cinco familias de color distintas (azul, verde, amarillo, rojo
 * y morado) para cinco verbos.
 */
const METHOD_TONES: Record<string, TonoDeBadge> = {
  GET: "neutral",
  POST: "success",
  PUT: "warning",
  PATCH: "warning",
  DELETE: "destructive",
};

const formatDate = (dateString?: string | null) => {
  if (!dateString) return "N/A";
  const date = new Date(dateString);
  return new Intl.DateTimeFormat("es-ES", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  }).format(date);
};

const formatDuration = (ms?: number | null) => {
  if (ms === null || ms === undefined) return "-";
  if (ms < 1000) return `${ms}ms`;
  return `${(ms / 1000).toFixed(2)}s`;
};

const QueueHistoryTable = ({
  onViewDetails,
}: {
  onViewDetails: (tarea: ColaTarea) => void;
}) => {
  const fieldId = useId();
  const [showFilters, setShowFilters] = useState(false);
  const [tempFilters, setTempFilters] = useState<FiltrosDeCola>({});

  const {
    tasks,
    total,
    loading,
    error,
    filters,
    updateFilters,
    refetch,
    currentPage,
    totalPages,
    hasNextPage,
    hasPrevPage,
    nextPage,
    prevPage,
  } = useQueueHistory(
    {
      limit: 50,
      offset: 0,
    },
    {
      enabled: true,
      autoRefresh: false,
    },
  );

  const handleApplyFilters = () => {
    updateFilters(tempFilters);
    setShowFilters(false);
  };

  const handleClearFilters = () => {
    setTempFilters({});
    updateFilters({
      status: undefined,
      method: undefined,
      usuarioId: undefined,
    });
    setShowFilters(false);
  };

  const StatusBadge = ({ status }: { status?: string | null }) => {
    const config = STATUS_CONFIG[status ?? ""] ?? STATUS_CONFIG.enqueued!;
    const Icon = config.icon;

    return (
      <Badge tone={config.tone} variant="subtle">
        <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        {config.label}
      </Badge>
    );
  };

  const MethodBadge = ({ method }: { method?: string | null }) => {
    return (
      <Badge
        tone={METHOD_TONES[method ?? ""] ?? "neutral"}
        variant="subtle"
        className="rounded-control font-mono font-semibold"
      >
        {method}
      </Badge>
    );
  };

  if (error) {
    return (
      <div className="rounded-card border border-destructive/25 bg-destructive/10 p-4 sm:p-6">
        <div className="flex items-start gap-3 text-destructive">
          <FiAlertCircle className="mt-0.5 h-6 w-6 shrink-0" />
          <div className="min-w-0 flex-1">
            <h3 className="font-semibold">Error al cargar historial</h3>
            <p className="text-sm break-words">{error}</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Barra de herramientas */}
      <div className="rounded-card border border-white/40 bg-card p-4">
        <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h2 className="flex items-center gap-2 text-xl font-bold text-fg">
              Historial de Tareas
            </h2>
            <p className="mt-1 text-sm text-muted">
              Total de {total} registro{total !== 1 ? "s" : ""}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setShowFilters(!showFilters)}
              className={`inline-flex items-center gap-2 rounded-card px-4 py-2 text-sm font-medium whitespace-nowrap transition-all ${
                showFilters
                  ? "bg-accent-bg text-white"
                  : "border border-border-subtle bg-card text-fg hover:bg-window"
              }`}
            >
              <FiFilter className="h-4 w-4 shrink-0" />
              Filtros
            </button>

            <button
              type="button"
              onClick={refetch}
              disabled={loading}
              className="inline-flex items-center gap-2 rounded-card border border-border-subtle bg-card px-4 py-2 text-sm font-medium whitespace-nowrap text-fg transition-all hover:bg-window disabled:opacity-50"
            >
              <FiRefreshCw className="h-4 w-4 shrink-0" />
              Actualizar
            </button>
          </div>
        </div>

        {/* Panel de Filtros */}
        {showFilters && (
          <div className="mt-4 border-t border-border-subtle pt-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div>
                <label
                  htmlFor={`${fieldId}-campo1`}
                  className="mb-1 block text-sm font-medium text-fg"
                >
                  Estado
                </label>
                <select
                  id={`${fieldId}-campo1`}
                  value={String(tempFilters.status ?? "")}
                  onChange={(e) =>
                    setTempFilters({
                      ...tempFilters,
                      status: e.target.value || undefined,
                    })
                  }
                  className="w-full rounded-control border border-border-subtle px-3 py-2 text-sm focus:ring-2 focus:ring-accent/30 focus:outline-none"
                >
                  <option value="">Todos</option>
                  <option value="completed">Completadas</option>
                  <option value="failed">Fallidas</option>
                  <option value="started">En Proceso</option>
                  <option value="enqueued">En Cola</option>
                  <option value="rejected">Rechazadas</option>
                </select>
              </div>

              <div>
                <label
                  htmlFor={`${fieldId}-campo2`}
                  className="mb-1 block text-sm font-medium text-fg"
                >
                  Método HTTP
                </label>
                <select
                  id={`${fieldId}-campo2`}
                  value={String(tempFilters.method ?? "")}
                  onChange={(e) =>
                    setTempFilters({
                      ...tempFilters,
                      method: e.target.value || undefined,
                    })
                  }
                  className="w-full rounded-control border border-border-subtle px-3 py-2 text-sm focus:ring-2 focus:ring-accent/30 focus:outline-none"
                >
                  <option value="">Todos</option>
                  <option value="GET">GET</option>
                  <option value="POST">POST</option>
                  <option value="PUT">PUT</option>
                  <option value="DELETE">DELETE</option>
                  <option value="PATCH">PATCH</option>
                </select>
              </div>

              <div>
                <label
                  htmlFor={`${fieldId}-campo3`}
                  className="mb-1 block text-sm font-medium text-fg"
                >
                  Registros por página
                </label>
                <select
                  id={`${fieldId}-campo3`}
                  value={filters.limit || 50}
                  onChange={(e) =>
                    updateFilters({ limit: parseInt(e.target.value) })
                  }
                  className="w-full rounded-control border border-border-subtle px-3 py-2 text-sm focus:ring-2 focus:ring-accent/30 focus:outline-none"
                >
                  <option value={25}>25</option>
                  <option value={50}>50</option>
                  <option value={100}>100</option>
                </select>
              </div>
            </div>

            <div className="mt-4 flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleApplyFilters}
                className="rounded-control bg-accent-bg px-4 py-2 text-sm font-medium whitespace-nowrap text-white transition-colors hover:bg-accent-bg"
              >
                Aplicar Filtros
              </button>
              <button
                type="button"
                onClick={handleClearFilters}
                className="rounded-control border border-border-subtle bg-card px-4 py-2 text-sm font-medium whitespace-nowrap text-fg transition-colors hover:bg-window"
              >
                Limpiar
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Vista móvil en tarjetas + tabla en escritorio */}
      <div className="overflow-hidden rounded-card border border-white/40 bg-card">
        {/* Tarjetas móviles */}
        <div className="divide-y divide-divider md:hidden">
          {loading ? null : tasks.length === 0 ? (
            <div className="px-4 py-12 text-center text-muted">
              No se encontraron registros
            </div>
          ) : (
            tasks.map((task) => (
              <div key={task.id} className="space-y-3 p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs font-semibold text-muted">
                      #{task.taskId}
                    </span>
                    <MethodBadge method={task.method} />
                  </div>
                  <StatusBadge status={task.status} />
                </div>

                <p className="font-mono text-xs break-all text-fg">
                  {task.endpoint}
                </p>

                <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted">
                  <span className="truncate font-medium text-fg">
                    {task.usuarioNombre || "Sistema"}
                  </span>
                  <span className="whitespace-nowrap">
                    Total: {formatDuration(task.totalTimeMs)}
                  </span>
                </div>

                <div className="flex items-center justify-between gap-2 pt-1">
                  <span className="text-xs text-muted">
                    {formatDate(task.creadoEn)}
                  </span>
                  {onViewDetails && (
                    <button
                      type="button"
                      onClick={() => onViewDetails(task)}
                      className="inline-flex shrink-0 items-center gap-1 rounded-control border border-accent/25 bg-accent/10 px-3 py-1.5 text-xs font-medium whitespace-nowrap text-accent transition-colors hover:bg-accent/20"
                    >
                      <FiEye className="h-3.5 w-3.5 shrink-0" />
                      Ver
                    </button>
                  )}
                </div>
              </div>
            ))
          )}
        </div>

        {/* Tabla escritorio/tablet */}
        <div className="hidden overflow-x-auto md:block">
          <table className="w-full min-w-[780px]">
            <thead className="border-b border-border-subtle bg-window">
              <tr>
                <th className="px-4 py-3 text-left text-xs font-semibold tracking-wider whitespace-nowrap text-fg uppercase">
                  ID
                </th>
                <th className="px-4 py-3 text-left text-xs font-semibold tracking-wider whitespace-nowrap text-fg uppercase">
                  Usuario
                </th>
                <th className="px-4 py-3 text-left text-xs font-semibold tracking-wider whitespace-nowrap text-fg uppercase">
                  Acción
                </th>
                <th className="px-4 py-3 text-left text-xs font-semibold tracking-wider whitespace-nowrap text-fg uppercase">
                  Endpoint
                </th>
                <th className="px-4 py-3 text-left text-xs font-semibold tracking-wider whitespace-nowrap text-fg uppercase">
                  Estado
                </th>
                <th className="px-4 py-3 text-left text-xs font-semibold tracking-wider whitespace-nowrap text-fg uppercase">
                  Tiempos
                </th>
                <th className="px-4 py-3 text-left text-xs font-semibold tracking-wider whitespace-nowrap text-fg uppercase">
                  Fecha
                </th>
                <th className="px-4 py-3 text-left text-xs font-semibold tracking-wider whitespace-nowrap text-fg uppercase">
                  Acciones
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-divider bg-card">
              {loading ? null : tasks.length === 0 ? (
                <tr>
                  <td colSpan={8} className="px-4 py-12 text-center text-muted">
                    No se encontraron registros
                  </td>
                </tr>
              ) : (
                tasks.map((task) => (
                  <tr
                    key={task.id}
                    className="transition-colors hover:bg-window"
                  >
                    <td className="px-4 py-3 font-mono text-sm whitespace-nowrap text-muted">
                      #{task.taskId}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-accent-bg text-xs font-semibold text-white">
                          <FiUser className="h-4 w-4" />
                        </div>
                        <div className="min-w-0">
                          <div className="truncate text-sm font-medium text-fg">
                            {task.usuarioNombre || "Sistema"}
                          </div>
                          {task.usuarioRol && (
                            <div className="text-xs text-muted capitalize">
                              {task.usuarioRol}
                            </div>
                          )}
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      <MethodBadge method={task.method} />
                    </td>
                    <td className="px-4 py-3">
                      <div
                        className="max-w-xs truncate font-mono text-sm text-fg"
                        title={task.endpoint ?? undefined}
                      >
                        {task.endpoint}
                      </div>
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      <StatusBadge status={task.status} />
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      <div className="space-y-1 text-xs">
                        <div className="flex items-center gap-1 text-muted">
                          <FiClock className="h-3 w-3 shrink-0" />
                          <span>Espera: {formatDuration(task.waitTimeMs)}</span>
                        </div>
                        <div className="flex items-center gap-1 text-muted">
                          <FiLoader className="h-3 w-3 shrink-0" />
                          <span>
                            Ejec: {formatDuration(task.executionTimeMs)}
                          </span>
                        </div>
                        <div className="flex items-center gap-1 font-medium text-fg">
                          Total: {formatDuration(task.totalTimeMs)}
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-xs whitespace-nowrap text-muted">
                      {formatDate(task.creadoEn)}
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      {onViewDetails && (
                        <button
                          type="button"
                          onClick={() => onViewDetails(task)}
                          className="inline-flex items-center gap-1 rounded-control px-3 py-1.5 text-xs font-medium whitespace-nowrap text-accent transition-colors hover:bg-accent/10 hover:text-accent"
                        >
                          <FiEye className="h-3.5 w-3.5 shrink-0" />
                          Ver
                        </button>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Paginación */}
        {!loading && tasks.length > 0 && (
          <div className="border-t border-border-subtle bg-window px-4 py-3">
            <div className="flex flex-col items-center justify-between gap-3 sm:flex-row sm:gap-4">
              <div className="text-center text-sm text-muted sm:text-left">
                Mostrando {filters.offset + 1} -{" "}
                {Math.min(filters.offset + filters.limit, total)} de {total}{" "}
                registros
              </div>

              <div className="flex flex-wrap items-center justify-center gap-2">
                <button
                  type="button"
                  onClick={prevPage}
                  disabled={!hasPrevPage}
                  className="inline-flex shrink-0 items-center gap-1 rounded-control border border-border-subtle bg-card px-3 py-2 text-sm font-medium whitespace-nowrap text-fg transition-colors hover:bg-window disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <FiChevronLeft className="h-4 w-4 shrink-0" />
                  Anterior
                </button>

                <div className="text-sm whitespace-nowrap text-muted">
                  Página {currentPage + 1} de {totalPages}
                </div>

                <button
                  type="button"
                  onClick={nextPage}
                  disabled={!hasNextPage}
                  className="inline-flex shrink-0 items-center gap-1 rounded-control border border-border-subtle bg-card px-3 py-2 text-sm font-medium whitespace-nowrap text-fg transition-colors hover:bg-window disabled:cursor-not-allowed disabled:opacity-50"
                >
                  Siguiente
                  <FiChevronRight className="h-4 w-4 shrink-0" />
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default QueueHistoryTable;
