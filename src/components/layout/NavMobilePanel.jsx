import { Link } from "react-router-dom";
import { FiHelpCircle, FiHome, FiPackage } from "react-icons/fi";
import { ROUTES } from "../../app/routes";
import { Divider } from "../../shared/components/ui";
import { navRowVariants } from "./navVariants";
import NavMobileUser from "./NavMobileUser";

const ICONOS = {
  [ROUTES.home]: FiHome,
  [ROUTES.packages]: FiPackage,
  [ROUTES.faq]: FiHelpCircle,
};

/**
 * Panel de navegación en móvil: filas planas al estilo boxed list, en vez de
 * las tarjetas con sombra, degradado y escalado al hover que había antes.
 */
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
}) => {
  if (!abierto) return null;
  const usaSecciones = sectionLinks?.length > 0;

  return (
    <nav
      id="nav-movil"
      aria-label="Navegación principal"
      className="fixed inset-x-0 bottom-0 z-40 overflow-y-auto border-t border-border-subtle bg-view p-3 lg:hidden"
      style={{ top: "var(--unified-nav-height, 4rem)" }}
    >
      {!hideNavLinks && (
        <ul className="space-y-1">
          {usaSecciones
            ? sectionLinks.map((l) => (
                <li key={l.id}>
                  <button
                    type="button"
                    onClick={() => {
                      onSectionClick(l.id);
                      onNavigate();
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
    </nav>
  );
};

export default NavMobilePanel;
