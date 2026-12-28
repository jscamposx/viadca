import { Suspense, lazy, useRef, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { Menu, X } from "lucide-react";
import { useAuth } from "@/app/AuthContext";
import { PUBLIC_NAV_LINKS, ROUTES } from "@/app/routes";
import { cn } from "@/shared/utils/cn";
import Button from "@/shared/components/ui/Button";
import { buttonVariants } from "@/shared/components/ui/variants";
import { useDismissOnOutsideOrEscape } from "@/shared/hooks/useDismissOnOutsideOrEscape";
import {
  useActiveSection,
  useDisplayUser,
  useNavScroll,
  useScrollToSection,
} from "./useUnifiedNav";
import { headerVariants } from "./navVariants";
import BackLink from "./BackLink";
import NavLinks from "./NavLinks";
import NavAuthButtons from "./NavAuthButtons";
import ThemeSwitcher from "./ThemeSwitcher";
import type { SectionLink } from "./navTypes";

const NavUserMenu = lazy(() => import("./NavUserMenu"));
const NavMobilePanel = lazy(() => import("./NavMobilePanel"));

/**
 * Navegación pública. Solo ensambla: la lógica está en useUnifiedNav y cada
 * zona en su propio componente.
 *
 * `transparentOnTop` deja la cabecera sobre la imagen del héroe hasta que se
 * hace scroll. Ese es el único caso que no usa tokens: encima de una foto el
 * texto tiene que ser claro y llevar un velo detrás para que se lea.
 */
export type UnifiedNavProps = {
  transparentOnTop?: boolean;
  showScrollProgress?: boolean;
  sectionLinks?: SectionLink[];
  hideNavLinks?: boolean;
};

const UnifiedNav = ({
  transparentOnTop = false,
  showScrollProgress = false,
  sectionLinks = [],
  hideNavLinks = false,
}: UnifiedNavProps) => {
  const { user, isAuthenticated, isAdmin, logout } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const location = useLocation();
  const headerRef = useRef<HTMLElement>(null);
  const userBtnRef = useRef<HTMLButtonElement>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const { isScrolled, centinelaRef, barraRef } = useNavScroll();
  const activeSectionId = useActiveSection(sectionLinks, headerRef);
  const { displayName, displayEmail, userInitial } = useDisplayUser(user);
  useDismissOnOutsideOrEscape(userMenuOpen, [dropdownRef, userBtnRef], () =>
    setUserMenuOpen(false),
  );

  const [prevPathname, setPrevPathname] = useState(location.pathname);
  if (location.pathname !== prevPathname) {
    setPrevPathname(location.pathname);
    setMobileOpen(false);
    setUserMenuOpen(false);
  }

  const sobreImagen = transparentOnTop && !isScrolled && !mobileOpen;
  const scrollToSection = useScrollToSection(headerRef);

  const datosUsuario = {
    autenticado: isAuthenticated(),
    esAdmin: isAdmin(),
    displayName,
    displayEmail,
    userInitial,
    onLogout: logout,
  };

  return (
    <>
      {/* Los primeros 50 px del documento: si no se ven, hay scroll. */}
      <div
        ref={centinelaRef}
        aria-hidden="true"
        className="pointer-events-none absolute top-0 left-0 h-[50px] w-px"
      />

      {showScrollProgress && (
        <div className="fixed inset-x-0 top-0 z-[60] h-0.5" aria-hidden="true">
          {/*
            Lo mueve `useNavScroll` escribiendo `transform` sobre este nodo, no
            React. `scaleX` en vez de `width` porque un transform se compone y un
            cambio de ancho obliga a layout y repintado en cada fotograma; y sin
            `transition`, que se reiniciaba en cada uno y nunca llegaba a acabar.
            El `style` de aquí es el valor inicial: React no lo vuelve a escribir
            mientras no cambie entre renders, así que no pisa lo que pone el hook.
          */}
          <div
            ref={barraRef}
            className="h-full w-full origin-left bg-accent"
            style={{ transform: "scaleX(0)" }}
          />
        </div>
      )}

      <header
        ref={headerRef}
        className={headerVariants({
          surface: sobreImagen ? "transparent" : "solid",
        })}
      >
        {sobreImagen && (
          <div
            className="pointer-events-none absolute inset-0 bg-gradient-to-b from-black/50 to-transparent"
            aria-hidden="true"
          />
        )}

        <nav
          aria-label="Navegación principal"
          className={cn(
            "relative mx-auto flex w-full max-w-375 items-center gap-4 px-4 transition-[padding] sm:px-6",
            isScrolled ? "py-2" : "py-3 sm:py-4",
          )}
        >
          {location.pathname !== ROUTES.home && (
            <BackLink
              className={cn(
                buttonVariants({ variant: "flat", size: "icon" }),
                "shrink-0",
                sobreImagen && "text-white hover:bg-white/15",
              )}
              textoClassName="sr-only"
            />
          )}

          <Link to={ROUTES.home} className="flex shrink-0 items-center">
            <img
              src="/viadcalogo.avif"
              alt="VIADCA by Zafiro Tours"
              width={200}
              height={111}
              loading="eager"
              decoding="async"
              className={cn(
                "logo-adaptativo w-auto select-none",
                isScrolled ? "h-9" : "h-10",
              )}
            />
          </Link>

          {!hideNavLinks && (
            <NavLinks
              links={PUBLIC_NAV_LINKS}
              sectionLinks={sectionLinks}
              activeSectionId={activeSectionId}
              currentPath={location.pathname}
              onImage={sobreImagen}
              onSectionClick={scrollToSection}
            />
          )}

          <div className="ml-auto flex items-center gap-2">
            {/* Oculto por debajo de `lg`: en móvil vive en el panel, con sus
                etiquetas, para no apretar tres segmentos en la barra. */}
            <ThemeSwitcher
              onImage={sobreImagen}
              className="hidden lg:inline-flex"
            />

            {datosUsuario.autenticado ? (
              <Suspense fallback={null}>
                <NavUserMenu
                  {...datosUsuario}
                  abierto={userMenuOpen}
                  setAbierto={setUserMenuOpen}
                  onImage={sobreImagen}
                  botonRef={userBtnRef}
                  popoverRef={dropdownRef}
                />
              </Suspense>
            ) : (
              <NavAuthButtons onImage={sobreImagen} />
            )}

            <Button
              variant="flat"
              size="icon"
              className={cn(
                "lg:hidden",
                sobreImagen && "text-white hover:bg-white/15",
              )}
              aria-label={mobileOpen ? "Cerrar menú" : "Abrir menú"}
              aria-expanded={mobileOpen}
              aria-controls="nav-movil"
              onClick={() => setMobileOpen((o) => !o)}
            >
              {mobileOpen ? <X size={20} /> : <Menu size={20} />}
            </Button>
          </div>
        </nav>

        {mobileOpen ? (
          <Suspense fallback={null}>
            <NavMobilePanel
              abierto={mobileOpen}
              links={PUBLIC_NAV_LINKS}
              sectionLinks={sectionLinks}
              activeSectionId={activeSectionId}
              currentPath={location.pathname}
              hideNavLinks={hideNavLinks}
              onSectionClick={scrollToSection}
              onNavigate={() => setMobileOpen(false)}
              {...datosUsuario}
            />
          </Suspense>
        ) : null}
      </header>
    </>
  );
};

export default UnifiedNav;
