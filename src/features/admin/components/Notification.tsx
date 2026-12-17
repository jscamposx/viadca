import { useState, useEffect, useRef, useCallback } from "react";
import {
  FiCheckCircle,
  FiXCircle,
  FiInfo,
  FiX,
  FiAlertTriangle,
  FiZap,
} from "react-icons/fi";
import type { ReactNode } from "react";
import { cn } from "@/shared/utils/cn";
import type {
  OpcionesDeAviso,
  TipoDeAviso,
} from "@/features/admin/notificationContext";

const DURACION_CIERRE_MS = 200;

const notificationIcons: Record<TipoDeAviso, ReactNode> = {
  success: (
    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-success/10 ring-2 ring-success/30">
      <FiCheckCircle className="h-5 w-5 text-success" />
    </div>
  ),
  error: (
    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-destructive/10 ring-2 ring-destructive/30">
      <FiXCircle className="h-5 w-5 text-destructive" />
    </div>
  ),
  warning: (
    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-warning/10 ring-2 ring-warning/30">
      <FiAlertTriangle className="h-5 w-5 text-warning" />
    </div>
  ),
  info: (
    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-accent/10 ring-2 ring-accent/30">
      <FiInfo className="h-5 w-5 text-accent" />
    </div>
  ),
  loading: (
    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-accent/10 ring-2 ring-accent/30">
      <div className="relative">
        <div className="absolute inset-0 h-5 w-5 animate-pulse rounded-full border border-accent/25" />
      </div>
    </div>
  ),
  urgent: (
    <div className="flex h-10 w-10 animate-pulse items-center justify-center rounded-full bg-warning/10 ring-2 ring-warning/30">
      <FiZap className="h-5 w-5 text-warning" />
    </div>
  ),
};

const notificationColors: Record<
  TipoDeAviso,
  { bg: string; border: string; text: string; bar: string; dot: string }
> = {
  success: {
    bg: "bg-success/10",
    border: "border-l-4 border-success",
    text: "text-success",
    bar: "bg-success-bg",
    dot: "bg-success/10",
  },
  error: {
    bg: "bg-destructive/10",
    border: "border-l-4 border-destructive",
    text: "text-destructive",
    bar: "bg-destructive-bg",
    dot: "bg-destructive/10",
  },
  warning: {
    bg: "bg-warning/10",
    border: "border-l-4 border-warning",
    text: "text-warning",
    bar: "bg-warning-bg",
    dot: "bg-warning/10",
  },
  info: {
    bg: "bg-accent/10",
    border: "border-l-4 border-accent",
    text: "text-accent",
    bar: "bg-accent-bg",
    dot: "bg-accent/10",
  },
  loading: {
    bg: "bg-accent/10",
    border: "border-l-4 border-accent",
    text: "text-accent",
    bar: "bg-accent-bg",
    dot: "animate-pulse bg-accent/10",
  },
  urgent: {
    bg: "bg-warning/10",
    border: "border-l-4 border-warning",
    text: "text-warning",
    bar: "bg-warning-bg",
    dot: "animate-ping bg-warning/10",
  },
};

const typeLabels: Record<TipoDeAviso, string> = {
  success: "Éxito",
  error: "Error",
  warning: "Advertencia",
  info: "Información",
  loading: "Cargando",
  urgent: "Urgente",
};

const Notification = ({
  message,
  type = "info",
  title,
  onDismiss,
  duration = 5000,
  persistent = false,
  action,
}: {
  message?: ReactNode;
  type?: TipoDeAviso;
  title?: string;
  onDismiss?: () => void;
  duration?: number;
  persistent?: boolean;
  action?: OpcionesDeAviso["action"];
}) => {
  const [visible, setVisible] = useState(false);
  const dismissTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const notificationRef = useRef<HTMLDivElement | null>(null);

  const handleDismiss = useCallback(() => {
    if (dismissTimeoutRef.current) {
      clearTimeout(dismissTimeoutRef.current);
    }
    setVisible(false);
    dismissTimeoutRef.current = setTimeout(
      () => onDismiss?.(),
      DURACION_CIERRE_MS,
    );
  }, [onDismiss]);

  useEffect(() => {
    return () => {
      if (dismissTimeoutRef.current) {
        clearTimeout(dismissTimeoutRef.current);
      }
    };
  }, []);

  /**
   * El temporizador llama al manejador **vigente**, no al que habia
   * cuando arranco.
   *
   * `onDismiss` llega como flecha en linea desde `AdminLayout`
   * (`onDismiss={() => removeNotification(notif.id)}`), asi que su
   * identidad cambia en cada render del panel. Si `handleDismiss` entrara
   * en las dependencias del efecto de abajo, el temporizador se
   * reiniciaria en cada uno —y con dos avisos en pantalla cada uno
   * reiniciaria el del otro—, asi que **el aviso no se cerraria nunca
   * solo**. Eso es lo que el array de dependencias incompleto estaba
   * evitando; el ref lo consigue sin esconderlo del linter.
   *
   * La asignacion va en un efecto, no en el render: mutar un ref
   * mientras se pinta no es seguro bajo StrictMode, y aqui no hace falta
   * porque el temporizador no puede disparar antes de que este efecto
   * corra.
   */
  const dismissRef = useRef(handleDismiss);
  useEffect(() => {
    dismissRef.current = handleDismiss;
  });

  useEffect(() => {
    setVisible(true);

    // Para notificaciones de loading, no iniciar el timer de desaparición automática
    if (persistent || type === "loading") return;

    const timer = setTimeout(() => {
      dismissRef.current();
    }, duration);

    return () => {
      clearTimeout(timer);
    };
  }, [duration, persistent, type]);

  const colors = notificationColors[type];

  return (
    <div
      ref={notificationRef}
      className={cn(
        "relative w-full transition-[transform,opacity] duration-200 ease-out",
        visible
          ? "translate-x-0 opacity-100"
          : "pointer-events-none translate-x-full opacity-0",
      )}
    >
      <div
        className={cn(
          colors.bg,
          colors.border,
          "overflow-hidden rounded-card border border-border-subtle shadow-dialog transition-colors duration-200",
        )}
      >
        {!persistent && type !== "loading" && (
          <div className="h-1 w-full bg-white/30">
            <div
              key={`${type}-${duration}`}
              className={cn("animate-toast-progress h-full", colors.bar)}
              style={{ animationDuration: `${duration}ms` }}
            />
          </div>
        )}

        <div className="p-3 sm:p-4">
          <div className="flex items-start gap-2 sm:gap-3">
            <div className="mt-0.5 flex-shrink-0">
              {notificationIcons[type]}
            </div>

            <div className="min-w-0 flex-1">
              <div className="flex items-start justify-between gap-2">
                <h4
                  className={cn(
                    "min-w-0 flex-1 text-sm font-semibold break-words",
                    colors.text,
                  )}
                >
                  {title || typeLabels[type]}
                </h4>

                <div className="flex shrink-0 items-center gap-1.5">
                  {type === "loading" && (
                    <div className="flex space-x-1" aria-hidden="true">
                      <div
                        className="h-1.5 w-1.5 animate-bounce rounded-full bg-accent-bg"
                        style={{ animationDelay: "0ms" }}
                      />
                      <div
                        className="h-1.5 w-1.5 animate-bounce rounded-full bg-accent-bg"
                        style={{ animationDelay: "150ms" }}
                      />
                      <div
                        className="h-1.5 w-1.5 animate-bounce rounded-full bg-accent-bg"
                        style={{ animationDelay: "300ms" }}
                      />
                    </div>
                  )}

                  {persistent && (
                    <div
                      className={cn(
                        "h-2 w-2 shrink-0 rounded-full",
                        colors.dot,
                      )}
                      aria-hidden="true"
                    />
                  )}

                  <button
                    type="button"
                    onClick={handleDismiss}
                    className={cn(
                      "-mt-1 -mr-1 shrink-0 rounded-full p-1.5 transition-colors duration-150 hover:bg-white/30 active:scale-95",
                      colors.text,
                    )}
                    aria-label="Cerrar notificación"
                  >
                    <FiX className="h-4 w-4" />
                  </button>
                </div>
              </div>

              <p
                className={cn(
                  "mt-1 text-sm leading-relaxed break-words opacity-90",
                  colors.text,
                )}
              >
                {message}
              </p>

              {action && (
                <div className="mt-3">
                  <button
                    type="button"
                    onClick={action.onClick}
                    className={cn(
                      "rounded-control bg-white/20 px-3 py-1.5 text-xs font-medium transition-colors duration-150 hover:bg-white/30 active:scale-95",
                      colors.text,
                    )}
                  >
                    {action.label}
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Notification;
