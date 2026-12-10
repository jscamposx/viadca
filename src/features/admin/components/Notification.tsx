import { useState, useEffect, useRef } from "react";
import {
  FiCheckCircle,
  FiXCircle,
  FiInfo,
  FiX,
  FiAlertTriangle,
  FiZap,
} from "react-icons/fi";
import type { ReactNode } from "react";
import type {
  OpcionesDeAviso,
  TipoDeAviso,
} from "@/features/admin/notificationContext";

const Notification = ({
  message,
  type = "info",
  title,
  onDismiss,
  duration = 5000,
  persistent = false,
  action,
  index = 0,
}: {
  message?: ReactNode;
  type?: TipoDeAviso;
  title?: string;
  onDismiss?: () => void;
  duration?: number;
  persistent?: boolean;
  action?: OpcionesDeAviso["action"];
  /** Su posicion en la pila: desplaza la tarjeta hacia abajo. */
  index?: number;
}) => {
  const [visible, setVisible] = useState(false);
  const [progress, setProgress] = useState(100);
  const progressInterval = useRef<ReturnType<typeof setInterval> | null>(null);
  const animationRef = useRef<number | null>(null);
  const notificationRef = useRef<HTMLDivElement | null>(null);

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
          <div className="h-5 w-5 animate-spin rounded-full border-2 border-accent/25 border-t-accent"></div>
          <div className="absolute inset-0 h-5 w-5 animate-pulse rounded-full border border-accent/25"></div>
        </div>
      </div>
    ),
    urgent: (
      <div className="flex h-10 w-10 animate-pulse items-center justify-center rounded-full bg-warning/10 ring-2 ring-warning/30">
        <FiZap className="h-5 w-5 text-warning" />
      </div>
    ),
  };

  const notificationColors = {
    success: {
      bg: "bg-success/10",
      border: "border-l-4 border-success",
      text: "text-success",
    },
    error: {
      bg: "bg-destructive/10",
      border: "border-l-4 border-destructive",
      text: "text-destructive",
    },
    warning: {
      bg: "bg-warning/10",
      border: "border-l-4 border-warning",
      text: "text-warning",
    },
    info: {
      bg: "bg-accent/10",
      border: "border-l-4 border-accent",
      text: "text-accent",
    },
    loading: {
      bg: "bg-accent/10",
      border: "border-l-4 border-accent",
      text: "text-accent",
    },
    urgent: {
      bg: "bg-warning/10",
      border: "border-l-4 border-warning",
      text: "text-warning",
    },
  };

  const typeLabels = {
    success: "Éxito",
    error: "Error",
    warning: "Advertencia",
    info: "Información",
    loading: "Cargando",
    urgent: "Urgente",
  };

  const handleDismiss = () => {
    if (animationRef.current) {
      cancelAnimationFrame(animationRef.current);
    }

    setVisible(false);
    setTimeout(() => onDismiss?.(), 300);
  };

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

    const startTime = Date.now();
    progressInterval.current = setInterval(() => {
      const elapsed = Date.now() - startTime;
      const remaining = Math.max(0, duration - elapsed);
      setProgress((remaining / duration) * 100);
    }, 50);

    const timer = setTimeout(() => {
      dismissRef.current();
    }, duration);

    return () => {
      clearTimeout(timer);
      if (progressInterval.current) clearInterval(progressInterval.current);
    };
  }, [duration, persistent, type]);

  return (
    <div
      ref={notificationRef}
      className={`fixed z-[1000] transition-all duration-500 ease-out ${
        visible
          ? "translate-x-0 scale-100 opacity-100"
          : "pointer-events-none translate-x-full scale-95 opacity-0"
      } right-2 left-2 w-auto sm:right-6 sm:left-auto sm:w-full sm:max-w-sm`}
      style={{
        bottom: `${24 + index * 110}px`,
        transform: visible ? "translateX(0)" : "translateX(100%)",
      }}
    >
      <div
        className={`${notificationColors[type].bg} ${notificationColors[type].border} overflow-hidden rounded-card border border-border-subtle shadow-dialog transition-colors duration-300`}
      >
        {!persistent && type !== "loading" && (
          <div className="h-1 w-full bg-white/30">
            <div
              className={`linear h-full transition-all duration-75 ${
                type === "success"
                  ? "bg-success-bg"
                  : type === "error"
                    ? "bg-destructive-bg"
                    : type === "warning"
                      ? "bg-warning-bg"
                      : type === "urgent"
                        ? "bg-warning-bg"
                        : "bg-accent-bg"
              }`}
              style={{ width: `${progress}%` }}
            />
          </div>
        )}

        <div className="p-3 sm:p-4">
          <div className="flex items-start gap-2 sm:gap-3">
            <div className="mt-0.5 flex-shrink-0">
              {notificationIcons[type]}
            </div>

            <div className="min-w-0 flex-1">
              <div className="flex items-center justify-between">
                <h4
                  className={`text-sm font-semibold ${notificationColors[type].text}`}
                >
                  {title || typeLabels[type]}
                </h4>

                <button
                  onClick={handleDismiss}
                  className={`ml-1 rounded-full p-1 transition-all duration-200 hover:bg-white/30 active:scale-95 sm:ml-2 ${notificationColors[type].text}`}
                  aria-label="Cerrar notificación"
                >
                  <FiX className="h-4 w-4" />
                </button>
              </div>

              <p
                className={`mt-1 text-sm leading-relaxed ${notificationColors[type].text} opacity-90`}
              >
                {message}
              </p>

              {action && (
                <div className="mt-3">
                  <button
                    onClick={action.onClick}
                    className={`rounded-control bg-white/20 px-3 py-1.5 text-xs font-medium backdrop-blur-sm transition-all duration-200 hover:scale-105 active:scale-95 ${notificationColors[type].text} hover:bg-white/30`}
                  >
                    {action.label}
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>

        {persistent && (
          <div className="absolute top-2 right-2">
            <div
              className={`h-2 w-2 rounded-full ${
                type === "success"
                  ? "bg-success/10"
                  : type === "error"
                    ? "bg-destructive/10"
                    : type === "warning"
                      ? "bg-warning/10"
                      : type === "loading"
                        ? "animate-pulse bg-accent/10"
                        : type === "urgent"
                          ? "animate-ping bg-warning/10"
                          : "bg-accent/10"
              }`}
            />
          </div>
        )}

        {type === "loading" && (
          <div className="absolute top-3 right-12">
            <div className="flex space-x-1">
              <div
                className="h-1 w-1 animate-bounce rounded-full bg-accent/10"
                style={{ animationDelay: "0ms" }}
              ></div>
              <div
                className="h-1 w-1 animate-bounce rounded-full bg-accent/10"
                style={{ animationDelay: "150ms" }}
              ></div>
              <div
                className="h-1 w-1 animate-bounce rounded-full bg-accent/10"
                style={{ animationDelay: "300ms" }}
              ></div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Notification;
