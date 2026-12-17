import { Dialog, DialogContent } from "@/shared/components/ui/Dialog";
import { cn } from "@/shared/utils/cn";
import {
  FiX,
  FiUser,
  FiClock,
  FiActivity,
  FiAlertCircle,
  FiCheckCircle,
  FiGlobe,
  FiMonitor,
  FiHash,
} from "react-icons/fi";
import type { ComponentType } from "react";
import type { ColaTarea } from "@/shared/api/schemas";

const formatDate = (dateString?: string | null) => {
  if (!dateString) return "N/A";
  const date = new Date(dateString);
  return new Intl.DateTimeFormat("es-ES", {
    year: "numeric",
    month: "long",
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

const InfoRow = ({
  label,
  value,
  icon: Icon,
  mono = false,
}: {
  label: string;
  value?: string | number | null;
  icon?: ComponentType<{ className?: string }>;
  mono?: boolean;
}) => {
  return (
    <div className="flex items-start gap-3 border-b border-border-subtle py-3 last:border-0">
      {Icon && (
        <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-control border border-accent/25 bg-accent/10">
          <Icon className="h-5 w-5 text-accent" />
        </div>
      )}
      <div className="min-w-0 flex-1">
        <p className="mb-1 text-xs font-medium tracking-wider text-muted uppercase">
          {label}
        </p>
        <p
          className={cn(
            "text-sm break-words text-fg",
            mono && "font-mono break-all",
            String(value ?? "").length > 24 && "break-all",
          )}
        >
          {value || "N/A"}
        </p>
      </div>
    </div>
  );
};

const TaskDetailModal = ({
  task,
  isOpen,
  onClose,
}: {
  task?: ColaTarea | null;
  isOpen?: boolean;
  onClose: () => void;
}) => {
  if (!isOpen || !task) return null;

  const statusConfig: Record<
    string,
    {
      label: string;
      color: string;
      bg: string;
      border: string;
      icon: ComponentType<{ className?: string }>;
    }
  > = {
    completed: {
      label: "Completada",
      color: "text-success",
      bg: "bg-success/10",
      border: "border-success/25",
      icon: FiCheckCircle,
    },
    failed: {
      label: "Fallida",
      color: "text-destructive",
      bg: "bg-destructive/10",
      border: "border-destructive/25",
      icon: FiAlertCircle,
    },
    started: {
      label: "En Proceso",
      color: "text-accent",
      bg: "bg-accent/10",
      border: "border-accent/25",
      icon: FiActivity,
    },
    enqueued: {
      label: "En Cola",
      color: "text-warning",
      bg: "bg-warning/10",
      border: "border-warning/25",
      icon: FiClock,
    },
    rejected: {
      label: "Rechazada",
      color: "text-muted",
      bg: "bg-window",
      border: "border-border-subtle",
      icon: FiX,
    },
  };

  const config = statusConfig[task.status ?? ""] ?? statusConfig.enqueued!;
  const StatusIcon = config.icon;

  return (
    <Dialog open onOpenChange={(abierto) => !abierto && onClose()}>
      <DialogContent
        title={`Detalles de tarea ${task.taskId}`}
        showClose={false}
        className="max-w-3xl overflow-hidden p-0"
      >
        <div className="flex max-h-[85dvh] flex-col">
          {/* Header */}
          <div className="relative shrink-0 border-b border-border-subtle bg-accent/10 px-4 py-4 sm:px-6 sm:py-5">
            <div className="flex items-center justify-between gap-2">
              <div className="flex min-w-0 flex-1 items-center gap-3">
                <div
                  className={`h-11 w-11 shrink-0 rounded-card sm:h-12 sm:w-12 ${config.bg} border ${config.border} flex items-center justify-center`}
                >
                  <StatusIcon
                    className={`h-5 w-5 sm:h-6 sm:w-6 ${config.color}`}
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <h2 className="text-base font-bold break-all text-fg sm:text-xl">
                    Detalles de Tarea #{task.taskId}
                  </h2>
                  <p
                    className={`text-sm font-medium ${config.color} mt-1 flex items-center gap-1.5`}
                  >
                    <span
                      className={`h-2 w-2 shrink-0 rounded-full ${config.bg} border ${config.border}`}
                    />
                    {config.label}
                  </p>
                </div>
              </div>
              <button
                type="button"
                aria-label="Cerrar detalles"
                onClick={onClose}
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-control text-muted transition-colors hover:bg-divider hover:text-fg"
              >
                <FiX className="h-5 w-5" />
              </button>
            </div>
          </div>

          {/* Body */}
          <div className="min-h-0 flex-1 overflow-y-auto px-4 py-4 sm:px-6 sm:py-5">
            <div className="space-y-6">
              {/* Información del Usuario */}
              <section>
                <h3 className="mb-3 flex items-center gap-2 text-sm font-bold tracking-wider text-fg uppercase">
                  <FiUser className="h-4 w-4 text-accent" />
                  Usuario
                </h3>
                <div className="space-y-3 rounded-card border border-border-subtle bg-card p-4">
                  <InfoRow
                    label="Nombre"
                    value={task.usuarioNombre}
                    icon={FiUser}
                  />
                  <InfoRow
                    label="Rol"
                    value={
                      task.usuarioRol ? task.usuarioRol.toUpperCase() : null
                    }
                  />
                  <InfoRow
                    label="ID de Usuario"
                    value={task.usuarioId?.toString()}
                    icon={FiHash}
                    mono
                  />
                </div>
              </section>

              {/* Información de la Request */}
              <section>
                <h3 className="mb-3 flex items-center gap-2 text-sm font-bold tracking-wider text-fg uppercase">
                  <FiActivity className="h-4 w-4 text-accent" />
                  Request
                </h3>
                <div className="space-y-3 rounded-card border border-border-subtle bg-card p-4">
                  <InfoRow label="Método HTTP" value={task.method} mono />
                  <InfoRow label="Endpoint" value={task.endpoint} mono />
                  <InfoRow
                    label="Dirección IP"
                    value={task.ip}
                    icon={FiGlobe}
                    mono
                  />
                  <InfoRow
                    label="User Agent"
                    value={task.userAgent}
                    icon={FiMonitor}
                    mono
                  />
                </div>
              </section>

              {/* Tiempos */}
              <section>
                <h3 className="mb-3 flex items-center gap-2 text-sm font-bold tracking-wider text-fg uppercase">
                  <FiClock className="h-4 w-4 text-accent" />
                  Métricas de Tiempo
                </h3>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div className="rounded-card border border-accent/25 bg-accent/10 p-4">
                    <p className="mb-1 text-xs font-medium text-muted">
                      Tiempo en Cola
                    </p>
                    <p className="text-2xl font-bold text-accent">
                      {formatDuration(task.waitTimeMs)}
                    </p>
                    <p className="mt-1 text-xs text-muted">Antes de iniciar</p>
                  </div>

                  <div className="rounded-card border border-accent/25 bg-accent/10 p-4">
                    <p className="mb-1 text-xs font-medium text-muted">
                      Tiempo de Ejecución
                    </p>
                    <p className="text-2xl font-bold text-accent">
                      {formatDuration(task.executionTimeMs)}
                    </p>
                    <p className="mt-1 text-xs text-muted">Procesamiento</p>
                  </div>

                  <div className="rounded-card border border-success/25 bg-success/10 p-4">
                    <p className="mb-1 text-xs font-medium text-muted">
                      Tiempo Total
                    </p>
                    <p className="text-2xl font-bold text-success">
                      {formatDuration(task.totalTimeMs)}
                    </p>
                    <p className="mt-1 text-xs text-muted">De inicio a fin</p>
                  </div>

                  <div className="rounded-card border border-border-subtle bg-window p-4">
                    <p className="mb-1 text-xs font-medium text-muted">
                      Cola al Encolar
                    </p>
                    <p className="text-2xl font-bold text-muted">
                      {task.queueLengthAtEnqueue ?? "N/A"}
                    </p>
                    <p className="mt-1 text-xs text-muted">Tareas esperando</p>
                  </div>
                </div>
              </section>

              {/* Fechas */}
              <section>
                <h3 className="mb-3 flex items-center gap-2 text-sm font-bold tracking-wider text-fg uppercase">
                  <FiClock className="h-4 w-4 text-accent" />
                  Timeline
                </h3>
                <div className="space-y-3 rounded-card border border-border-subtle bg-card p-4">
                  <InfoRow
                    label="Encolada"
                    value={formatDate(task.enqueuedAt)}
                    icon={FiClock}
                  />
                  {task.startedAt && (
                    <InfoRow
                      label="Iniciada"
                      value={formatDate(task.startedAt)}
                      icon={FiActivity}
                    />
                  )}
                  {task.completedAt && (
                    <InfoRow
                      label="Completada"
                      value={formatDate(task.completedAt)}
                      icon={FiCheckCircle}
                    />
                  )}
                  <InfoRow
                    label="Registrada"
                    value={formatDate(task.creadoEn)}
                  />
                </div>
              </section>

              {/* Error (si existe) */}
              {task.errorMessage && (
                <section>
                  <h3 className="mb-3 flex items-center gap-2 text-sm font-bold tracking-wider text-destructive uppercase">
                    <FiAlertCircle className="h-4 w-4 text-destructive" />
                    Error
                  </h3>
                  <div className="rounded-card border border-destructive/25 bg-destructive/10 p-4">
                    <p className="mb-2 text-sm font-medium break-words text-destructive">
                      {task.errorMessage}
                    </p>
                    {task.errorStack && (
                      <details className="mt-3">
                        <summary className="cursor-pointer text-xs font-medium text-destructive hover:text-destructive">
                          Ver stack trace completo
                        </summary>
                        <pre className="mt-2 overflow-x-auto rounded-control bg-destructive/10 p-3 text-xs text-destructive">
                          {task.errorStack}
                        </pre>
                      </details>
                    )}
                  </div>
                </section>
              )}

              {/* Metadata (si existe) */}
              {task.metadata && (
                <section>
                  <h3 className="mb-3 flex items-center gap-2 text-sm font-bold tracking-wider text-fg uppercase">
                    <FiHash className="h-4 w-4 text-accent" />
                    Metadata
                  </h3>
                  <div className="rounded-card border border-border-subtle bg-card p-4">
                    <pre className="overflow-x-auto text-xs text-fg">
                      {JSON.stringify(task.metadata, null, 2)}
                    </pre>
                  </div>
                </section>
              )}
            </div>
          </div>

          {/* Footer */}
          <div className="shrink-0 border-t border-border-subtle bg-window px-4 py-3 sm:px-6 sm:py-4">
            <div className="flex justify-end">
              <button
                type="button"
                onClick={onClose}
                className="w-full rounded-card bg-fg px-6 py-2.5 text-sm font-medium text-window transition-colors hover:bg-fg sm:w-auto"
              >
                Cerrar
              </button>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default TaskDetailModal;
