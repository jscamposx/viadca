import { useCallback, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  FiChevronLeft,
  FiChevronRight,
  FiCompass,
  FiMenu,
  FiX,
} from "react-icons/fi";
import { useAuth } from "@/app/AuthContext";
import { ROUTES } from "@/app/routes";
import { cn } from "@/shared/utils/cn";
import { Button, Divider } from "@/shared/components/ui";
import useCierreAnimado from "@/shared/hooks/useCierreAnimado";
import UserAvatar from "./UserAvatar";
import AdminNavItem from "./AdminNavItem";
import ThemeSwitcher from "@/app/layout/ThemeSwitcher";
import {
  ADMIN_NAV_LINKS,
  ADMIN_USER_LINKS,
  LOGOUT_ICON,
} from "./adminNavLinks";

const Marca = ({ className }: { className?: string }) => (
  <p
    className={cn(
      "flex items-center gap-2 font-semibold whitespace-nowrap",
      className,
    )}
  >
    <FiCompass className="h-5 w-5 shrink-0 text-accent" aria-hidden="true" />
    <span className="text-fg">VIADCA</span>
    <span className="font-normal text-muted">Admin</span>
  </p>
);

const Enlaces = ({
  collapsed,
  onNavigate,
  onLogout,
}: {
  collapsed?: boolean;
  onNavigate?: () => void;
  onLogout: () => void;
}) => (
  <>
    <ul className="space-y-1">
      {ADMIN_NAV_LINKS.map((l) => (
        <AdminNavItem
          key={l.to}
          {...l}
          collapsed={collapsed}
          onNavigate={onNavigate}
        />
      ))}
    </ul>
    <Divider className="my-3" />
    <ul className="space-y-1">
      {ADMIN_USER_LINKS.map((l) => (
        <AdminNavItem
          key={l.to}
          {...l}
          collapsed={collapsed}
          onNavigate={onNavigate}
        />
      ))}
      <AdminNavItem
        Icon={LOGOUT_ICON}
        label="Cerrar sesión"
        collapsed={collapsed}
        onClick={onLogout}
        danger
      />
    </ul>
  </>
);

/**
 * Navegación del panel: headerbar en móvil, sidebar en escritorio.
 *
 * Antes este componente declaraba DOS <h1> (uno en el header móvil y otro en
 * el sidebar) que chocaban con el de la página. La marca es ahora un <p> y
 * quien nombra la vista es el <h1> de cada página.
 */
const AdminNav = ({
  isOpen,
  setIsOpen,
}: {
  isOpen: boolean;
  setIsOpen: (abierto: boolean) => void;
}) => {
  const [menuAbierto, setMenuAbierto] = useState(false);
  const menuMovilRef = useRef<HTMLElement>(null);
  const { montado: menuMovilMontado, cerrando: menuMovilCerrando } =
    useCierreAnimado(menuAbierto, menuMovilRef);
  const navigate = useNavigate();
  const { logout, user } = useAuth();

  const cerrarSesion = useCallback(() => {
    void logout();
    void navigate(ROUTES.login);
  }, [logout, navigate]);

  const cerrarMenuMovil = useCallback(() => {
    setMenuAbierto(false);
  }, []);

  return (
    <>
      {/* Headerbar — solo móvil */}
      <header className="fixed inset-x-0 top-0 z-50 flex h-14 items-center justify-between border-b border-border-subtle bg-headerbar px-4 lg:hidden">
        <Marca />
        <Button
          variant="flat"
          size="icon"
          aria-expanded={menuAbierto}
          aria-controls="admin-nav-movil"
          aria-label={menuAbierto ? "Cerrar menú" : "Abrir menú"}
          onClick={() => setMenuAbierto((v) => !v)}
        >
          {menuAbierto ? <FiX size={20} /> : <FiMenu size={20} />}
        </Button>
      </header>

      {menuMovilMontado && (
        <nav
          ref={menuMovilRef}
          id="admin-nav-movil"
          aria-label="Secciones del panel"
          className={cn(
            "fixed inset-x-0 top-14 bottom-0 z-40 origin-top overflow-y-auto overscroll-contain border-t border-border-subtle bg-view p-4 pb-[calc(1rem+env(safe-area-inset-bottom))] lg:hidden",
            menuMovilCerrando
              ? "animate-ventana-sale"
              : "animate-ventana-entra",
          )}
        >
          <Enlaces onNavigate={cerrarMenuMovil} onLogout={cerrarSesion} />

          <div className="mt-4 border-t border-border-subtle pt-4">
            <p className="mb-2 text-xs font-semibold text-muted">Apariencia</p>
            <ThemeSwitcher conEtiquetas className="w-full justify-between" />
          </div>
        </nav>
      )}

      {/* Sidebar — solo escritorio */}
      <aside
        aria-label="Secciones del panel"
        className={cn(
          "fixed top-0 left-0 z-40 hidden h-dvh flex-col border-r border-border-subtle bg-headerbar p-3 transition-[width] duration-200 ease-out lg:flex",
          isOpen ? "w-64" : "w-20",
        )}
      >
        <div
          className={cn(
            "mb-4 flex h-10 items-center",
            isOpen ? "justify-between" : "justify-center",
          )}
        >
          {isOpen && <Marca className="min-w-0 overflow-hidden" />}
          <Button
            variant="flat"
            size="icon"
            aria-label={isOpen ? "Contraer menú" : "Expandir menú"}
            onClick={() => setIsOpen(!isOpen)}
          >
            {isOpen ? (
              <FiChevronLeft size={18} />
            ) : (
              <FiChevronRight size={18} />
            )}
          </Button>
        </div>

        <nav className="flex-1 overflow-y-auto">
          <Enlaces collapsed={!isOpen} onLogout={cerrarSesion} />
        </nav>

        {/* El popover se abre arriba (expandido) o a la derecha (colapsado)
            para no quedar debajo de la fila del usuario ni recortarse al borde
            inferior de la pantalla. */}
        <div
          className={cn(
            "mt-3 flex items-center border-t border-border-subtle pt-3",
            !isOpen && "justify-center",
          )}
        >
          <ThemeSwitcher
            className="inline-flex"
            ubicacion={isOpen ? "arriba" : "derecha"}
          />
        </div>

        {user && (
          <div
            className={cn(
              "mt-3 flex items-center gap-3 border-t border-border-subtle pt-3",
              !isOpen && "justify-center",
            )}
          >
            <UserAvatar size="sm" showInfo={false} />
            {isOpen && (
              <span className="min-w-0 truncate text-sm text-fg">
                {user.nombre_completo || user.usuario}
              </span>
            )}
          </div>
        )}
      </aside>
    </>
  );
};

export default AdminNav;
