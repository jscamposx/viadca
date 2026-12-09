import { Link } from "react-router-dom";
import { navLinkVariants } from "./navVariants";
import type { NavLink, SectionLink } from "./navTypes";

/**
 * Enlaces de la barra en escritorio. Sirve para los dos modos que tenía el
 * componente original: enlaces de ruta, o anclas a secciones de la página.
 */
export type NavLinksProps = {
  links: NavLink[];
  sectionLinks?: SectionLink[];
  activeSectionId?: string | null;
  currentPath?: string;
  onImage?: boolean;
  onSectionClick?: (id: string) => void;
};

const NavLinks = ({
  links,
  sectionLinks,
  activeSectionId,
  currentPath,
  onImage,
  onSectionClick,
}: NavLinksProps) => {
  if (sectionLinks?.length) {
    return (
      <ul className="hidden min-w-0 flex-1 items-center justify-center gap-1 lg:flex">
        {sectionLinks.map((l) => {
          const active = activeSectionId === l.id;
          return (
            <li key={l.id}>
              <button
                type="button"
                onClick={() => onSectionClick?.(l.id)}
                aria-current={active ? "location" : undefined}
                className={navLinkVariants({ active, onImage })}
              >
                {l.label}
              </button>
            </li>
          );
        })}
      </ul>
    );
  }

  return (
    <ul className="hidden min-w-0 flex-1 items-center justify-center gap-1 lg:flex">
      {links.map((l) => {
        const active = currentPath === l.to;
        return (
          <li key={l.to}>
            <Link
              to={l.to}
              aria-current={active ? "page" : undefined}
              className={navLinkVariants({ active, onImage })}
            >
              {l.label}
            </Link>
          </li>
        );
      })}
    </ul>
  );
};

export default NavLinks;
