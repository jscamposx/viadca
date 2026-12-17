import {
  FiCheckCircle,
  FiXCircle,
  FiClock,
  FiActivity,
  FiTrendingUp,
  FiUsers,
  FiLink,
  FiBarChart2,
} from "react-icons/fi";
import useQueueStats from "@/features/admin/hooks/useQueueStats";
import type { ComponentType, ReactNode } from "react";

/**
 * `parte` sobre `total`, en porcentaje con un decimal.
 *
 * Con un `parte` ausente devuelve "0" en vez de "NaN", que es lo que
 * salia cuando el backend no manda uno de los estados.
 */
const porcentaje = (parte?: number | null, total?: number | null) =>
  total && total > 0 ? (((parte ?? 0) / total) * 100).toFixed(1) : "0";

const formatDuration = (ms?: number | null) => {
  if (ms === null || ms === undefined) return "0ms";
  if (ms < 1000) return `${Math.round(ms)}ms`;
  if (ms < 60000) return `${(ms / 1000).toFixed(2)}s`;
  return `${(ms / 60000).toFixed(2)}min`;
};

const StatCard = ({
  title,
  value,
  subtitle,
  icon: Icon,
  color,
  bgColor,
  borderColor,
}: {
  title: string;
  value?: ReactNode;
  subtitle?: ReactNode;
  icon: ComponentType<{ className?: string }>;
  color: string;
  bgColor: string;
  borderColor: string;
}) => {
  return (
    <div
      className={`rounded-card border p-4 sm:p-5 ${borderColor} ${bgColor} transition-colors`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <p className="mb-1 text-sm font-medium text-muted">{title}</p>
          <p
            className={`text-2xl font-bold break-words tabular-nums sm:text-3xl ${color} mb-1`}
          >
            {value}
          </p>
          {subtitle && <p className="text-xs text-muted">{subtitle}</p>}
        </div>
        <div
          className={`h-11 w-11 shrink-0 rounded-card sm:h-12 sm:w-12 ${bgColor} border ${borderColor} flex items-center justify-center`}
        >
          <Icon className={`h-5 w-5 sm:h-6 sm:w-6 ${color}`} />
        </div>
      </div>
    </div>
  );
};

const TopItem = ({
  name,
  count,
  rank,
  icon: Icon,
}: {
  name?: string | null;
  count?: number | null;
  rank: number;
  icon: ComponentType<{ className?: string }>;
}) => {
  const getBadgeColor = (rank: number) => {
    if (rank === 1) return "bg-warning/10 text-warning border-warning/25";
    if (rank === 2) return "bg-divider text-fg border-border-subtle";
    if (rank === 3) return "bg-warning/10 text-warning border-warning/25";
    return "bg-divider text-muted border-border-subtle";
  };

  return (
    <div className="flex items-center justify-between gap-2 rounded-control p-3 transition-colors hover:bg-window">
      <div className="flex min-w-0 flex-1 items-center gap-2 sm:gap-3">
        <span
          className={`inline-flex h-6 w-6 flex-shrink-0 items-center justify-center rounded-full border text-xs font-bold sm:h-7 sm:w-7 ${getBadgeColor(rank)}`}
        >
          {rank}
        </span>
        {Icon && (
          <Icon className="hidden h-4 w-4 flex-shrink-0 text-muted sm:block" />
        )}
        <span
          className="min-w-0 text-xs break-all text-fg sm:text-sm"
          title={name ?? undefined}
          style={{ wordBreak: "break-all", overflowWrap: "anywhere" }}
        >
          {name}
        </span>
      </div>
      <span className="ml-2 flex-shrink-0 text-xs font-semibold text-fg sm:text-sm">
        {count}
      </span>
    </div>
  );
};

const QueueStatsCards = () => {
  const { stats, loading, error } = useQueueStats(
    {},
    { enabled: true, autoRefresh: true, refreshInterval: 30000 },
  );

  if (loading && !stats) return null;

  if (error) {
    return (
      <div className="rounded-card border border-destructive/25 bg-destructive/10 p-4 sm:p-6">
        <div className="flex items-start gap-3 text-destructive">
          <FiXCircle className="mt-0.5 h-6 w-6 shrink-0" />
          <div className="min-w-0 flex-1">
            <h3 className="font-semibold">Error al cargar estadísticas</h3>
            <p className="text-sm break-words">{error}</p>
          </div>
        </div>
      </div>
    );
  }

  if (!stats) return null;

  return (
    <div className="space-y-6">
      {/* Métricas Principales */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Total de Tareas"
          value={stats.total?.toLocaleString() || "0"}
          subtitle="Todas las operaciones"
          icon={FiActivity}
          color="text-accent"
          bgColor="bg-accent/10"
          borderColor="border-accent/25"
        />

        <StatCard
          title="Completadas"
          value={stats.byStatus?.completed?.toLocaleString() || "0"}
          subtitle={`${porcentaje(stats.byStatus?.completed, stats.total)}% del total`}
          icon={FiCheckCircle}
          color="text-success"
          bgColor="bg-success/10"
          borderColor="border-success/25"
        />

        <StatCard
          title="Fallidas"
          value={stats.byStatus?.failed?.toLocaleString() || "0"}
          subtitle={`${porcentaje(stats.byStatus?.failed, stats.total)}% del total`}
          icon={FiXCircle}
          color="text-destructive"
          bgColor="bg-destructive/10"
          borderColor="border-destructive/25"
        />

        <StatCard
          title="Rechazadas"
          value={stats.byStatus?.rejected?.toLocaleString() || "0"}
          subtitle={`${porcentaje(stats.byStatus?.rejected, stats.total)}% del total`}
          icon={FiClock}
          color="text-muted"
          bgColor="bg-window"
          borderColor="border-border-subtle"
        />
      </div>

      {/* Tiempos Promedio */}
      <div className="rounded-card border border-white/40 bg-card p-4 sm:p-6">
        <h3 className="mb-4 flex items-center gap-2 text-lg font-bold text-fg">
          <FiClock className="h-5 w-5 shrink-0 text-accent" />
          <span>Tiempos Promedio de Ejecución</span>
        </h3>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="rounded-card border border-accent/25 bg-accent/10 p-4">
            <p className="mb-1 text-xs font-medium text-muted">
              Tiempo en Cola
            </p>
            <p className="text-2xl font-bold text-accent">
              {formatDuration(stats.avgWaitTimeMs)}
            </p>
            <p className="mt-1 text-xs text-muted">Antes de iniciar</p>
          </div>

          <div className="rounded-card border border-accent/25 bg-accent/10 p-4">
            <p className="mb-1 text-xs font-medium text-muted">
              Tiempo de Ejecución
            </p>
            <p className="text-2xl font-bold text-accent">
              {formatDuration(stats.avgExecutionTimeMs)}
            </p>
            <p className="mt-1 text-xs text-muted">Procesamiento activo</p>
          </div>

          <div className="rounded-card border border-success/25 bg-success/10 p-4">
            <p className="mb-1 text-xs font-medium text-muted">Tiempo Total</p>
            <p className="text-2xl font-bold text-success">
              {formatDuration(stats.avgTotalTimeMs)}
            </p>
            <p className="mt-1 text-xs text-muted">De inicio a fin</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Top Endpoints */}
        <div className="min-w-0 rounded-card border border-white/40 bg-card p-4 sm:p-6">
          <h3 className="mb-4 flex items-center gap-2 text-lg font-bold text-fg">
            <FiLink className="h-5 w-5 shrink-0 text-accent" />
            <span>Endpoints Más Utilizados</span>
          </h3>
          <div className="space-y-1">
            {stats.topEndpoints && stats.topEndpoints.length > 0 ? (
              stats.topEndpoints
                .slice(0, 10)
                .map((endpoint, idx) => (
                  <TopItem
                    key={idx}
                    name={endpoint.name}
                    count={endpoint.count}
                    rank={idx + 1}
                    icon={FiTrendingUp}
                  />
                ))
            ) : (
              <p className="py-4 text-center text-sm text-muted">
                No hay datos disponibles
              </p>
            )}
          </div>
        </div>

        {/* Top Usuarios */}
        <div className="min-w-0 rounded-card border border-white/40 bg-card p-4 sm:p-6">
          <h3 className="mb-4 flex items-center gap-2 text-lg font-bold text-fg">
            <FiUsers className="h-5 w-5 shrink-0 text-accent" />
            <span>Usuarios Más Activos</span>
          </h3>
          <div className="space-y-1">
            {stats.topUsers && stats.topUsers.length > 0 ? (
              stats.topUsers
                .slice(0, 10)
                .map((user, idx) => (
                  <TopItem
                    key={idx}
                    name={user.name || "Usuario desconocido"}
                    count={user.count}
                    rank={idx + 1}
                    icon={FiUsers}
                  />
                ))
            ) : (
              <p className="py-4 text-center text-sm text-muted">
                No hay datos disponibles
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Distribución por Método HTTP */}
      <div className="rounded-card border border-white/40 bg-card p-4 sm:p-6">
        <h3 className="mb-4 flex items-center gap-2 text-lg font-bold text-fg">
          <FiBarChart2 className="h-5 w-5 shrink-0 text-accent" />
          <span>Distribución por Método HTTP</span>
        </h3>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 md:grid-cols-5">
          {stats.byMethod &&
            Object.entries(stats.byMethod).map(([method, count]) => {
              const methodColors = {
                GET: {
                  bg: "bg-accent/10",
                  text: "text-accent",
                  border: "border-accent/25",
                },
                POST: {
                  bg: "bg-success/10",
                  text: "text-success",
                  border: "border-success/25",
                },
                PUT: {
                  bg: "bg-warning/10",
                  text: "text-warning",
                  border: "border-warning/25",
                },
                DELETE: {
                  bg: "bg-destructive/10",
                  text: "text-destructive",
                  border: "border-destructive/25",
                },
                PATCH: {
                  bg: "bg-accent/10",
                  text: "text-accent",
                  border: "border-accent/25",
                },
              };

              const colors = methodColors[
                method as keyof typeof methodColors
              ] || {
                bg: "bg-window",
                text: "text-fg",
                border: "border-border-subtle",
              };

              return (
                <div
                  key={method}
                  className={`${colors.bg} border ${colors.border} rounded-card p-4 text-center`}
                >
                  <p className="mb-1 text-xs font-medium text-muted">
                    {method}
                  </p>
                  <p className={`text-2xl font-bold ${colors.text}`}>{count}</p>
                  <p className="mt-1 text-xs text-muted">
                    {porcentaje(count, stats.total)}%
                  </p>
                </div>
              );
            })}
        </div>
      </div>

      {/* Estado Detallado */}
      <div className="rounded-card border border-white/40 bg-card p-4 sm:p-6">
        <h3 className="mb-4 flex items-center gap-2 text-lg font-bold text-fg">
          <FiActivity className="h-5 w-5 shrink-0 text-accent" />
          <span>Resumen por Estado</span>
        </h3>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 md:grid-cols-5">
          {stats.byStatus &&
            Object.entries(stats.byStatus).map(([status, count]) => {
              const statusConfig = {
                completed: {
                  label: "Completadas",
                  icon: FiCheckCircle,
                  color: "text-success",
                  bg: "bg-success/10",
                  border: "border-success/25",
                },
                failed: {
                  label: "Fallidas",
                  icon: FiXCircle,
                  color: "text-destructive",
                  bg: "bg-destructive/10",
                  border: "border-destructive/25",
                },
                started: {
                  label: "En Proceso",
                  icon: FiActivity,
                  color: "text-accent",
                  bg: "bg-accent/10",
                  border: "border-accent/25",
                },
                enqueued: {
                  label: "En Cola",
                  icon: FiClock,
                  color: "text-warning",
                  bg: "bg-warning/10",
                  border: "border-warning/25",
                },
                rejected: {
                  label: "Rechazadas",
                  icon: FiXCircle,
                  color: "text-muted",
                  bg: "bg-window",
                  border: "border-border-subtle",
                },
              };

              const config = statusConfig[
                status as keyof typeof statusConfig
              ] || {
                label: status,
                icon: FiActivity,
                color: "text-muted",
                bg: "bg-window",
                border: "border-border-subtle",
              };

              const Icon = config.icon;

              return (
                <div
                  key={status}
                  className={`${config.bg} border ${config.border} min-w-0 rounded-card p-4`}
                >
                  <div className="mb-2 flex items-center justify-center">
                    <Icon className={`h-5 w-5 ${config.color}`} />
                  </div>
                  <p className="mb-1 text-center text-xs font-medium break-words text-muted capitalize">
                    {config.label}
                  </p>
                  <p
                    className={`text-2xl font-bold tabular-nums ${config.color} text-center`}
                  >
                    {count}
                  </p>
                  <p className="mt-1 text-center text-xs text-muted">
                    {porcentaje(count, stats.total)}%
                  </p>
                </div>
              );
            })}
        </div>
      </div>
    </div>
  );
};

export default QueueStatsCards;
