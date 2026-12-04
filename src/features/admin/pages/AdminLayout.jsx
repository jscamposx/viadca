import { Outlet, useOutletContext, useLocation } from "react-router-dom";
import AdminNav from "../components/AdminNav";
import {
  useState,
  useEffect,
  createContext,
  useContext,
  useCallback,
} from "react";
import Notification from "../components/Notification";

const NotificationContext = createContext();

export const useNotification = () => useContext(NotificationContext);

const NotificationProvider = ({ children }) => {
  const [notifications, setNotifications] = useState([]);

  const addNotification = useCallback(
    (message, type = "info", options = {}) => {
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

  const removeNotification = useCallback((id) => {
    setNotifications((prev) => prev.filter((n) => n.id !== id));
  }, []);

  const clearAll = useCallback(() => {
    setNotifications([]);
  }, []);

  const updateNotification = useCallback((id, updates) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, ...updates } : n)),
    );
  }, []);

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
              className="rounded-lg bg-gray-600 px-3 py-1.5 text-xs text-white shadow-lg transition-all duration-200 hover:scale-105 hover:bg-gray-700 active:scale-95"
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
      <div className="min-h-screen bg-gray-100">
        {/* Solo ocultar AdminNav en móviles cuando estemos en páginas de formulario */}
        {!shouldHideNav && (
          <AdminNav isOpen={isSidebarOpen} setIsOpen={setSidebarOpen} />
        )}
        <main
          className={`transition-[margin-left] duration-300 ease-in-out ${
            shouldHideNav
              ? "" // Sin margen cuando la navbar está oculta (solo móviles)
              : isMobile
                ? "pt-16"
                : isSidebarOpen
                  ? "ml-64"
                  : "ml-20"
          }`}
        >
          <div className="bg-white">
            <Outlet />
          </div>
        </main>
      </div>
    </NotificationProvider>
  );
};

export default AdminLayout;
