import { Link } from "react-router-dom";
import { FiHelpCircle, FiHome, FiPackage } from "react-icons/fi";
import { ROUTES } from "@/app/routes";
import { Divider } from "@/shared/components/ui";
import { navRowVariants } from "./navVariants";
import NavMobileUser from "./NavMobileUser";
import ThemeSwitcher from "./ThemeSwitcher";
import type { DatosUsuarioNav, NavLink, SectionLink } from "./navTypes";

const ICONOS: Record<string, React.ComponentType<{ className?: string }>> = {
  [ROUTES.home]: FiHome,
  [ROUTES.packages]: FiPackage,
  [ROUTES.faq]: FiHelpCircle,
};

/**
 * Panel de navegación en móvil: filas planas al estilo boxed list, en vez de
 * las tarjetas con sombra, degradado y escalado al hover que había antes.
 *
 * Cuelga de la cabecera (`top-full`) y llega hasta abajo de la pantalla, así que
 * la sigue cuando se encoge sin que nadie tenga que medirla.
 */
export type NavMobilePanelProps = DatosUsuarioNav & {
  abierto: boolean;
  links: NavLink[];
  sectionLinks?: SectionLink[];
  activeSectionId?: string | null;
  currentPath?: string;
  hideNavLinks?: boolean;
  onSectionClick?: (id: string) => void;
  onNavigate?: () => void;
};

const NavMobilePanel = ({
  abierto,
  links,
  sectionLinks,
  activeSectionId,
  currentPath,
  hideNavLinks,
  onSectionClick,
  onNavigate,
  ...usuario
}: NavMobilePanelProps) => {
  if (!abierto) return null;
  const usaSecciones = Boolean(sectionLinks?.length);
  const secciones = sectionLinks ?? [];

  return (
    <nav
      id="nav-movil"
      aria-label="Navegación principal"
      className="absolute inset-x-0 top-full h-[calc(100dvh-100%)] overflow-y-auto border-t border-border-subtle bg-view p-3 lg:hidden"
    >
      {!hideNavLinks && (
        <ul className="space-y-1">
          {usaSecciones
            ? secciones.map((l) => (
                <li key={l.id}>
                  <button
                    type="button"
                    onClick={() => {
                      onSectionClick?.(l.id);
                      onNavigate?.();
                    }}
                    aria-current={
                      activeSectionId === l.id ? "location" : undefined
                    }
                    className={navRowVariants({
                      active: activeSectionId === l.id,
                    })}
                  >
                    {l.label}
                  </button>
                </li>
              ))
            : links.map((l) => {
                const Icono = ICONOS[l.to];
                return (
                  <li key={l.to}>
                    <Link
                      to={l.to}
                      onClick={onNavigate}
                      aria-current={currentPath === l.to ? "page" : undefined}
                      className={navRowVariants({
                        active: currentPath === l.to,
                      })}
                    >
                      {Icono && (
                        <Icono className="h-4 w-4" aria-hidden="true" />
                      )}
                      {l.label}
                    </Link>
                  </li>
                );
              })}
        </ul>
      )}

      {!hideNavLinks && <Divider className="my-3" />}

      <NavMobileUser onNavigate={onNavigate} {...usuario} />

      <Divider className="my-3" />

      {/* Aquí sí con etiquetas: en el panel hay ancho, y "Automático" no se
          adivina de un icono de monitor. El selector no cierra el panel a
          propósito — cambiar de tema es algo que se prueba, y cerrarlo
          obligaría a reabrirlo para corregir. */}
      <div className="px-1">
        <p className="mb-2 text-xs font-semibold text-muted">Apariencia</p>
        <ThemeSwitcher conEtiquetas className="w-full justify-between" />
      </div>
    </nav>
  );
};

export default NavMobilePanel;
