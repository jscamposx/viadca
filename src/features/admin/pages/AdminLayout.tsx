import { Outlet, useLocation } from "react-router-dom";
import AdminNav from "@/features/admin/components/AdminNav";
import { useState, useEffect, useCallback } from "react";
import type { ReactNode } from "react";
import Notification from "@/features/admin/components/Notification";
import { cn } from "@/shared/utils/cn";
import { useSEO } from "@/shared/hooks/useSEO";
import { ADMIN_SEO } from "@/app/seo";
import { NotificationContext } from "@/features/admin/notificationContext";
import type {
  Aviso,
  OpcionesDeAviso,
  TipoDeAviso,
} from "@/features/admin/notificationContext";

const NotificationProvider = ({ children }: { children: ReactNode }) => {
  const [notifications, setNotifications] = useState<Aviso[]>([]);

  const addNotification = useCallback(
    (
      message: ReactNode,
      type: TipoDeAviso = "info",
      options: OpcionesDeAviso = {},
    ) => {
      const id = Date.now() + Math.random();
      const newNotification = {
        id,
        message,
        type,
        title: options.title,
        persistent: options.persistent || false,
        duration:
          options.duration ||
          (type === "error" ? 7000 : type === "success" ? 5000 : 5000),
        action: options.action,
      };

      setNotifications((prev) => {
        const updated = [...prev, newNotification];
        return updated.slice(-5);
      });

      return id;
    },
    [],
  );

  const removeNotification = useCallback((id: number) => {
    setNotifications((prev) => prev.filter((n) => n.id !== id));
  }, []);

  const clearAll = useCallback(() => {
    setNotifications([]);
  }, []);

  const updateNotification = useCallback(
    (id: number, updates: Partial<Aviso>) => {
      setNotifications((prev) =>
        prev.map((n) => (n.id === id ? { ...n, ...updates } : n)),
      );
    },
    [],
  );

  return (
    <NotificationContext.Provider
      value={{
        addNotification,
        removeNotification,
        clearAll,
        updateNotification,
        notifications,
      }}
    >
      {children}

      <div className="pointer-events-none fixed top-0 right-0 left-0 z-[1000] w-full p-2 sm:left-auto sm:max-w-sm sm:p-4">
        <div className="space-y-2">
          {notifications.map((notif, index) => (
            <div key={notif.id} className="pointer-events-auto">
              <Notification
                message={notif.message}
                type={notif.type}
                title={notif.title}
                persistent={notif.persistent}
                duration={notif.duration}
                action={notif.action}
                index={index}
                onDismiss={() => removeNotification(notif.id)}
              />
            </div>
          ))}
        </div>

        {notifications.length > 1 && (
          <div className="pointer-events-auto mt-4 flex justify-end">
            <button
              onClick={clearAll}
              className="rounded-control bg-fg px-3 py-1.5 text-xs text-window transition-all duration-200 hover:scale-105 hover:bg-fg active:scale-95"
            >
              Limpiar todas ({notifications.length})
            </button>
          </div>
        )}
      </div>
    </NotificationContext.Provider>
  );
};

const AdminLayout = () => {
  // Una sola llamada cubre las 11 páginas del panel: ninguna debe indexarse.
  useSEO(ADMIN_SEO);
  const location = useLocation();
  const [isMobile, setIsMobile] = useState(() => {
    if (typeof window !== "undefined") {
      return window.innerWidth < 768;
    }
    return false;
  });

  const [isSidebarOpen, setSidebarOpen] = useState(false);

  // Detectar si estamos en páginas de creación/edición de paquetes o mayoristas
  const isFormPage =
    location.pathname.includes("/paquetes/nuevo") ||
    location.pathname.includes("/paquetes/editar/") ||
    location.pathname.includes("/mayoristas/nuevo") ||
    location.pathname.includes("/mayoristas/editar/");

  // Solo ocultar navbar en móviles cuando estemos en páginas de formulario
  const shouldHideNav = isMobile && isFormPage;

  useEffect(() => {
    const handleResize = () => {
      const mobile = window.innerWidth < 768;
      setIsMobile(mobile);

      if (mobile) {
        setSidebarOpen(false);
      }
    };

    window.addEventListener("resize", handleResize);

    return () => window.removeEventListener("resize", handleResize);
  }, []);

  return (
    <NotificationProvider>
      <div className="min-h-screen bg-window">
        {/* Solo ocultar AdminNav en móviles cuando estemos en páginas de formulario */}
        {!shouldHideNav && (
          <AdminNav isOpen={isSidebarOpen} setIsOpen={setSidebarOpen} />
        )}
        {/*
          Los márgenes siguen los mismos breakpoints que AdminNav (headerbar
          en móvil, sidebar desde lg), en vez del isMobile por JS que tenía
          antes: así el layout no depende de un listener de resize.
        */}
        <main
          id="main-content"
          className={cn(
            "transition-[margin-left] duration-300 ease-in-out",
            !shouldHideNav && "pt-14 lg:pt-0",
            !shouldHideNav && (isSidebarOpen ? "lg:ml-64" : "lg:ml-20"),
          )}
        >
          <div className="min-h-screen bg-view">
            <Outlet />
          </div>
        </main>
      </div>
    </NotificationProvider>
  );
};

export default AdminLayout;
