import {
  FiActivity,
  FiAlertTriangle,
  FiClock,
  FiDatabase,
  FiList,
  FiPlay,
  FiRefreshCw,
  FiTrendingUp,
  FiXCircle,
  FiCheckCircle,
} from "react-icons/fi";
import { useMemo } from "react";
import type { ComponentType, ReactNode } from "react";
import { badgeVariants } from "@/shared/components/ui";
import type { ColaEstado } from "@/shared/api/schemas";

/** El tono que acepta `badgeVariants`. */
type TonoDeBadge = NonNullable<
  NonNullable<Parameters<typeof badgeVariants>[0]>["tone"]
>;

const formatMs = (ms?: number | null) => {
  if (ms === null || ms === undefined) return "—";
  if (ms < 1000) return `${ms} ms`;
  const seconds = ms / 1000;
  if (seconds < 60) {
    return `${seconds >= 10 ? seconds.toFixed(0) : seconds.toFixed(1)} s`;
  }
  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = Math.round(seconds % 60);
  if (minutes >= 60) {
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return `${hours}h ${mins}m`;
  }
  return `${minutes}m ${remainingSeconds}s`;
};

const formatDateTime = (date?: Date | null) => {
  if (!date) return "—";
  try {
    return new Intl.DateTimeFormat("es-MX", {
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
    }).format(date);
  } catch {
    return date.toISOString?.() ?? String(date);
  }
};

/** Estado de la cola -> tono semántico. Antes eran cinco colores a mano. */
const BADGE_TONE: Record<string, TonoDeBadge> = {
  completed: "success",
  started: "accent",
  rejected: "destructive",
  failed: "destructive",
};
const getBadgeTone = (type?: string | null): TonoDeBadge =>
  BADGE_TONE[type ?? ""] ?? "neutral";

const getBadgeLabel = (type?: string | null) => {
  switch (type) {
    case "completed":
      return "Completado";
    case "started":
      return "Iniciado";
    case "rejected":
      return "Rechazado";
    case "failed":
      return "Falló";
    case "enqueued":
      return "En cola";
    default:
      return type ?? "Evento";
  }
};

const getEstimatedWaitTone = (value?: number | null) => {
  if (value === null || value === undefined)
    return "bg-divider text-fg border border-border-subtle";
  if (value > 15000)
    return "bg-destructive/10 text-destructive border border-destructive/25";
  if (value > 5000)
    return "bg-warning/10 text-warning border border-warning/25";
  return "bg-success/10 text-success border border-success/25";
};

const IndicatorCard = ({
  icon: Icon,
  label,
  value,
  tone = "bg-white/80 border border-white/70",
}: {
  icon: ComponentType<{ className?: string }>;
  label: string;
  value?: ReactNode;
  tone?: string;
}) => (
  <div
    className={`flex items-center gap-3 rounded-card p-4 backdrop-blur-sm ${tone}`}
  >
    <div className="flex h-10 w-10 items-center justify-center rounded-control bg-card">
      <Icon className="h-5 w-5 text-muted" />
    </div>
    <div className="min-w-0">
      <p className="line-clamp-1 text-[10px] font-semibold tracking-[0.18em] text-muted uppercase">
        {label}
      </p>
      <p className="text-xl font-semibold text-fg tabular-nums">
        {value ?? "—"}
      </p>
    </div>
  </div>
);

const EmptyState = ({ message }: { message: string }) => (
  <div className="rounded-control border border-dashed border-border-subtle px-4 py-8 text-center text-sm text-muted">
    {message}
  </div>
);

const QueueStatusPanel = ({
  status,
  loading,
  error,
  onRefresh,
  isPolling,
  pollInterval,
  lastUpdatedAt,
  isStale,
}: {
  status?: ColaEstado | null;
  loading?: boolean;
  error?: string | null;
  onRefresh: () => void;
  isPolling?: boolean;
  pollInterval?: number;
  lastUpdatedAt?: Date | null;
  isStale?: boolean;
}) => {
  const estimatedWaitTone = useMemo(
    () => getEstimatedWaitTone(status?.estimatedWaitMs ?? null),
    [status?.estimatedWaitMs],
  );

  const oldestWaiting = status?.oldestWaitingMs ?? null;
  const pendingSample = status?.pendingSample ?? [];
  const recentEvents = status?.recentEvents ?? [];
  const dailyTotals = status?.dailyTotals ?? [];

  // El `?? []` de `dailyTotals` crea una lista nueva en cada render, asi
  // que el memo no memoizaba nada cuando no habia datos. En la practica
  // no costaba nada —reducir una lista vacia es gratis, y con datos la
  // referencia si era estable—, pero esta es la forma correcta.
  const maxDaily = useMemo(
    () =>
      (status?.dailyTotals ?? []).reduce((max, item) => {
        const total = (item?.processed ?? 0) + (item?.rejected ?? 0);
        return Math.max(max, total);
      }, 0),
    [status?.dailyTotals],
  );

  const isLoadingInitial = loading && !status;

  return (
    <section className="space-y-6 rounded-card border border-white/40 bg-card p-4 sm:p-6">
      <header className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-1">
          <h2 className="flex items-center gap-2 text-lg font-semibold text-fg sm:text-xl">
            <FiActivity className="h-5 w-5 text-accent" /> Estado de la cola de
            tareas
          </h2>
          <p className="text-sm text-muted">
            Actualización cada {Math.round((pollInterval || 1000) / 1000)}s ·
            Última lectura: {formatDateTime(lastUpdatedAt)}
            {isStale ? " · Datos desactualizados" : ""}
          </p>
        </div>
        <div className="flex items-center gap-2">
          {error && (
            <span className="inline-flex items-center gap-1 rounded-control border border-destructive/25 bg-destructive/10 px-3 py-1 text-xs text-destructive">
              <FiAlertTriangle className="h-4 w-4" />
              Error (reintentando)
            </span>
          )}
          <button
            type="button"
            onClick={onRefresh}
            disabled={loading}
            className="inline-flex items-center gap-2 rounded-card border border-border-subtle bg-card px-4 py-2 text-sm font-semibold text-accent transition hover:bg-card disabled:opacity-60"
          >
            <FiRefreshCw
              className={`h-4 w-4 ${loading ? "animate-spin" : ""}`}
            />
            Refrescar
          </button>
        </div>
      </header>

      {isLoadingInitial ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, idx) => (
            <div
              key={idx}
              className="animate-pulse space-y-3 rounded-card border border-border-subtle bg-card p-4"
            >
              <div className="h-10 w-10 rounded-control bg-divider" />
              <div className="h-3 w-1/2 rounded-control bg-divider" />
              <div className="h-4 w-1/3 rounded-control bg-divider" />
            </div>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <IndicatorCard
            icon={FiList}
            label="En cola"
            value={status?.queueLength ?? "—"}
          />
          <IndicatorCard
            icon={FiPlay}
            label="Procesando"
            value={status?.processing ?? "—"}
          />
          <IndicatorCard
            icon={FiDatabase}
            label="Concurrencia"
            value={status?.maxConcurrency ?? "—"}
          />
          <IndicatorCard
            icon={FiClock}
            label="Espera estimada"
            value={formatMs(status?.estimatedWaitMs)}
            tone={`${estimatedWaitTone} backdrop-blur-sm`}
          />
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="space-y-3">
          <div className="flex items-center gap-2">
            <h3 className="text-sm font-semibold tracking-wide text-fg uppercase">
              Cola actual
            </h3>
            {oldestWaiting !== null && (
              <span className="text-xs text-muted">
                Mayor espera: {formatMs(oldestWaiting)}
              </span>
            )}
          </div>

          {pendingSample.length === 0 ? (
            <EmptyState message="No hay tareas en espera actualmente." />
          ) : (
            <div className="overflow-hidden rounded-card border border-border-subtle bg-card">
              <table className="min-w-full divide-y divide-divider text-sm">
                <thead className="bg-window/80">
                  <tr className="text-left text-xs tracking-wide text-muted uppercase">
                    <th className="px-4 py-2">ID</th>
                    <th className="px-4 py-2">Tiempo en cola</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-divider text-fg">
                  {pendingSample.map((item) => (
                    <tr key={item.id}>
                      <td className="px-4 py-2 font-medium tabular-nums">
                        {item.id}
                      </td>
                      <td className="px-4 py-2 text-muted">
                        {formatMs(item.waitingMs)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <div className="space-y-3">
          <div className="flex items-center gap-2">
            <h3 className="text-sm font-semibold tracking-wide text-fg uppercase">
              Eventos recientes
            </h3>
            <span className="inline-flex items-center gap-1 text-xs text-muted">
              <FiTrendingUp className="h-3.5 w-3.5" />
              Actividad en tiempo real
            </span>
          </div>

          {recentEvents.length === 0 ? (
            <EmptyState message="Sin eventos registrados en los últimos segundos." />
          ) : (
            <div className="max-h-80 overflow-y-auto pr-1">
              <ol className="relative space-y-4 border-l border-border-subtle pb-1 pl-4">
                {recentEvents.map((event, idx) => (
                  <li
                    key={`${event.taskId}-${event.timestamp}-${idx}`}
                    className="ml-2"
                  >
                    <div
                      className="absolute top-1.5 -left-[7px] flex h-3.5 w-3.5 items-center justify-center rounded-full border border-accent/25 bg-accent/10"
                      aria-hidden="true"
                    />
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={badgeVariants({
                          tone: getBadgeTone(event.type),
                          variant: "subtle",
                        })}
                      >
                        {getBadgeLabel(event.type)}
                      </span>
                      <span className="text-sm font-medium text-fg tabular-nums">
                        Tarea #{event.taskId ?? "—"}
                      </span>
                      {event.waitMs !== undefined && (
                        <span className="text-xs text-muted">
                          Esperó {formatMs(event.waitMs)}
                        </span>
                      )}
                      <span className="text-xs text-muted">
                        {formatDateTime(
                          event.timestamp ? new Date(event.timestamp) : null,
                        )}
                      </span>
                    </div>
                  </li>
                ))}
              </ol>
            </div>
          )}
        </div>
      </div>

      <div className="space-y-3">
        <div className="flex items-center gap-2">
          <h3 className="text-sm font-semibold tracking-wide text-fg uppercase">
            Historial diario
          </h3>
          <span className="inline-flex items-center gap-1 text-xs text-muted">
            <FiCheckCircle className="h-3.5 w-3.5" />
            Procesadas vs rechazadas
          </span>
        </div>

        {dailyTotals.length === 0 ? (
          <EmptyState message="Aún no hay métricas acumuladas." />
        ) : (
          <div className="space-y-2">
            {dailyTotals.map((item) => {
              const processed = item?.processed ?? 0;
              const rejected = item?.rejected ?? 0;
              const total = processed + rejected;
              const width =
                maxDaily > 0
                  ? Math.max(6, Math.round((total / maxDaily) * 100))
                  : 0;
              const processedWidth =
                total > 0 ? Math.round((processed / total) * 100) : 0;
              return (
                <div key={item.date} className="space-y-1">
                  <div className="flex items-center justify-between text-xs text-muted">
                    <span className="font-medium text-muted">{item.date}</span>
                    <span className="tabular-nums">
                      {processed} ✔ · {rejected} ✖
                    </span>
                  </div>
                  <div className="h-3 overflow-hidden rounded-full border border-border-subtle bg-divider">
                    <div
                      className="h-full bg-accent/10"
                      style={{
                        width: `${width}%`,
                        minWidth: processed > 0 || rejected > 0 ? "6%" : "0",
                      }}
                    >
                      <div
                        className="h-full bg-success/10"
                        style={{ width: `${processedWidth}%` }}
                      />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {error && (
        <div className="flex items-start gap-2 rounded-card border border-destructive/25 bg-destructive/10 px-4 py-3 text-sm text-destructive">
          <FiXCircle className="mt-0.5 h-5 w-5 flex-shrink-0" />
          <div>
            <p className="font-semibold">No se pudo actualizar la cola</p>
            <p className="text-xs text-destructive/80">
              {error ||
                "Ocurrió un error inesperado al leer el estado. Intentaremos nuevamente automáticamente."}
            </p>
          </div>
        </div>
      )}

      <footer className="flex flex-col gap-2 text-xs text-muted sm:flex-row sm:items-center sm:justify-between">
        <div className="inline-flex items-center gap-1">
          <FiActivity className="h-3.5 w-3.5" />
          {isPolling ? "Polling activo" : "Polling deshabilitado"}
        </div>
        <div className="inline-flex items-center gap-1">
          <FiClock className="h-3.5 w-3.5" />
          Última actualización: {formatDateTime(lastUpdatedAt)}
        </div>
      </footer>
    </section>
  );
};

export default QueueStatusPanel;
