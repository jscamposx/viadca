import { useState, useEffect, useRef } from "react";
import {
  FiCheckCircle,
  FiXCircle,
  FiInfo,
  FiX,
  FiAlertTriangle,
  FiAlertCircle,
  FiClock,
  FiZap,
} from "react-icons/fi";

const Notification = ({
  message,
  type = "info",
  title,
  onDismiss,
  duration = 5000,
  persistent = false,
  action,
  index = 0,
}) => {
  const [visible, setVisible] = useState(false);
  const [progress, setProgress] = useState(100);
  const progressInterval = useRef(null);
  const animationRef = useRef(null);
  const notificationRef = useRef(null);

  const notificationIcons = {
    success: (
      <div className="flex h-10 w-10 items-center justify-center rounded-full bg-green-100 ring-2 ring-green-200">
        <FiCheckCircle className="h-5 w-5 text-green-600" />
      </div>
    ),
    error: (
      <div className="flex h-10 w-10 items-center justify-center rounded-full bg-red-100 ring-2 ring-red-200">
        <FiXCircle className="h-5 w-5 text-red-600" />
      </div>
    ),
    warning: (
      <div className="flex h-10 w-10 items-center justify-center rounded-full bg-yellow-100 ring-2 ring-yellow-200">
        <FiAlertTriangle className="h-5 w-5 text-yellow-600" />
      </div>
    ),
    info: (
      <div className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-100 ring-2 ring-blue-200">
        <FiInfo className="h-5 w-5 text-blue-600" />
      </div>
    ),
    loading: (
      <div className="flex h-10 w-10 items-center justify-center rounded-full bg-purple-100 ring-2 ring-purple-200">
        <div className="relative">
          <div className="h-5 w-5 animate-spin rounded-full border-2 border-purple-300 border-t-purple-600"></div>
          <div className="absolute inset-0 h-5 w-5 animate-pulse rounded-full border border-purple-200"></div>
        </div>
      </div>
    ),
    urgent: (
      <div className="flex h-10 w-10 animate-pulse items-center justify-center rounded-full bg-orange-100 ring-2 ring-orange-200">
        <FiZap className="h-5 w-5 text-orange-600" />
      </div>
    ),
  };

  const notificationColors = {
    success: {
      bg: "bg-gradient-to-r from-green-50 via-green-25 to-emerald-50",
      border: "border-l-4 border-green-500",
      text: "text-green-800",
      shadow: "shadow-green-100/50",
    },
    error: {
      bg: "bg-gradient-to-r from-red-50 via-red-25 to-rose-50",
      border: "border-l-4 border-red-500",
      text: "text-red-800",
      shadow: "shadow-red-100/50",
    },
    warning: {
      bg: "bg-gradient-to-r from-yellow-50 via-yellow-25 to-amber-50",
      border: "border-l-4 border-yellow-500",
      text: "text-yellow-800",
      shadow: "shadow-yellow-100/50",
    },
    info: {
      bg: "bg-gradient-to-r from-blue-50 via-blue-25 to-sky-50",
      border: "border-l-4 border-blue-500",
      text: "text-blue-800",
      shadow: "shadow-blue-100/50",
    },
    loading: {
      bg: "bg-gradient-to-r from-purple-50 via-purple-25 to-violet-50",
      border: "border-l-4 border-purple-500",
      text: "text-purple-800",
      shadow: "shadow-purple-100/50",
    },
    urgent: {
      bg: "bg-gradient-to-r from-orange-50 via-orange-25 to-red-50",
      border: "border-l-4 border-orange-500",
      text: "text-orange-800",
      shadow: "shadow-orange-100/50",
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
      handleDismiss();
    }, duration);

    return () => {
      clearTimeout(timer);
      clearInterval(progressInterval.current);
    };
  }, [duration, persistent, type]);

  const handleDismiss = () => {
    if (animationRef.current) {
      cancelAnimationFrame(animationRef.current);
    }

    setVisible(false);
    setTimeout(onDismiss, 300);
  };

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
        className={`${notificationColors[type].bg} ${notificationColors[type].border} ${notificationColors[type].shadow} transform overflow-hidden rounded-xl border border-white/20 shadow-2xl backdrop-blur-sm transition-all duration-300 hover:scale-[1.02] hover:shadow-2xl`}
      >
        {!persistent && type !== "loading" && (
          <div className="h-1 w-full bg-white/30">
            <div
              className={`linear h-full transition-all duration-75 ${
                type === "success"
                  ? "bg-green-500"
                  : type === "error"
                    ? "bg-red-500"
                    : type === "warning"
                      ? "bg-yellow-500"
                      : type === "loading"
                        ? "bg-purple-500"
                        : type === "urgent"
                          ? "bg-orange-500"
                          : "bg-blue-500"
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
                    className={`rounded-lg bg-white/20 px-3 py-1.5 text-xs font-medium backdrop-blur-sm transition-all duration-200 hover:scale-105 active:scale-95 ${notificationColors[type].text} hover:bg-white/30`}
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
                  ? "bg-green-400"
                  : type === "error"
                    ? "bg-red-400"
                    : type === "warning"
                      ? "bg-yellow-400"
                      : type === "loading"
                        ? "animate-pulse bg-purple-400"
                        : type === "urgent"
                          ? "animate-ping bg-orange-400"
                          : "bg-blue-400"
              }`}
            />
          </div>
        )}

        {type === "loading" && (
          <div className="absolute top-3 right-12">
            <div className="flex space-x-1">
              <div
                className="h-1 w-1 animate-bounce rounded-full bg-purple-400"
                style={{ animationDelay: "0ms" }}
              ></div>
              <div
                className="h-1 w-1 animate-bounce rounded-full bg-purple-400"
                style={{ animationDelay: "150ms" }}
              ></div>
              <div
                className="h-1 w-1 animate-bounce rounded-full bg-purple-400"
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
