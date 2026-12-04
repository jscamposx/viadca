import React, { useEffect, useState, useRef, useMemo } from "react";
import { Link, useLocation } from "react-router-dom";
import { useAuth } from "../../contexts/AuthContext";
import OptimizedImage from "../ui/OptimizedImage";
import { ROUTES } from "../../app/routes";

/*
 * Navbar unificada (para /paquetes y futuras páginas) con el mismo look & feel de la homepage.
 * Características:
 *  - Estilo consistente (altura, logo, avatar, menú usuario) con HomePage
 *  - Cambia de padding / fondo al hacer scroll (>50px)
 *  - Responsive (desktop / mobile)
 *  - Menú móvil animado (simplificado respecto al de HomePage pero coherente)
 *  - Links estándar (Inicio, Paquetes, Ayuda)
 */
const UnifiedNav = ({
  transparentOnTop = false,
  showScrollProgress = false,
  sectionLinks = [],
  hideNavLinks = false,
}) => {
  const { user, isAuthenticated, isAdmin, logout } = useAuth();
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);
  const userBtnRef = useRef(null);
  const dropdownRef = useRef(null);
  const location = useLocation();
  const headerRef = useRef(null);
  const [activeSectionId, setActiveSectionId] = useState(null);
  const hasSectionNav = sectionLinks && sectionLinks.length > 0;
  const [headerHeight, setHeaderHeight] = useState(0);

  useEffect(() => {
    let last = window.scrollY > 50;
    setIsScrolled(last);
    let ticking = false;
    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        const sc = window.scrollY > 50;
        if (sc !== last) {
          last = sc;
          setIsScrolled(sc);
        }
        const doc = document.documentElement;
        const scrollTop =
          window.scrollY || doc.scrollTop || document.body.scrollTop || 0;
        const max = doc.scrollHeight - window.innerHeight;
        const pct =
          max > 0 ? Math.min(100, Math.max(0, (scrollTop / max) * 100)) : 0;
        setScrollProgress(pct);
        ticking = false;
      });
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Cerrar menús al cambiar de ruta
  useEffect(() => {
    setMobileOpen(false);
    setUserMenuOpen(false);
  }, [location.pathname]);

  const displayName = useMemo(() => {
    if (!user) return "Usuario";
    return (
      user.nombre ||
      user.name ||
      user.usuario ||
      user.username ||
      (user.email && user.email.split("@")[0]) ||
      "Usuario"
    );
  }, [user]);
  const displayEmail = user?.email || user?.correo || null;
  const userInitial = displayName.charAt(0).toUpperCase();

  // Cerrar menú usuario clic fuera
  useEffect(() => {
    const onClick = (e) => {
      if (
        userMenuOpen &&
        dropdownRef.current &&
        !dropdownRef.current.contains(e.target) &&
        !userBtnRef.current.contains(e.target)
      ) {
        setUserMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, [userMenuOpen]);

  const navLinks = [
    { to: "/", label: "Inicio" },
    { to: "/paquetes", label: "Paquetes" },
    { to: "/preguntas-frecuentes", label: "Ayuda" },
  ];

  // Si el menú móvil está abierto y la navbar es transparente, forzar fondo sólido
  const headerBgClass = isScrolled
    ? "bg-white/95 shadow-md border-b border-blue-200/60 lg:backdrop-blur-lg"
    : transparentOnTop
      ? mobileOpen
        ? "bg-white/95 shadow-md border-b border-blue-200/60 backdrop-blur-lg"
        : "bg-transparent"
      : "bg-white/80 lg:bg-gradient-to-br lg:from-blue-50/90 lg:to-orange-50/90";

  useEffect(() => {
    if (headerRef.current) {
      setHeaderHeight(headerRef.current.offsetHeight || 0);
    }
  }, [isScrolled, hasSectionNav, sectionLinks.length]);

  useEffect(() => {
    if (typeof document === "undefined") return;
    const root = document.documentElement;
    if (!root) return;
    const value = `${headerHeight || 0}px`;
    root.style.setProperty("--unified-nav-height", value);
    return () => {
      root.style.removeProperty("--unified-nav-height");
    };
  }, [headerHeight]);

  // Scroll spy para secciones
  useEffect(() => {
    if (!hasSectionNav) return;
    const ids = sectionLinks.map((s) => s.id);
    const getScrollMarginTop = (el) => {
      try {
        const smt = parseFloat(
          window.getComputedStyle(el).scrollMarginTop || "0",
        );
        return isNaN(smt) ? 0 : smt;
      } catch {
        return 0;
      }
    };
    const onScroll = () => {
      let current = ids[0];
      for (const id of ids) {
        const el = document.getElementById(id);
        if (!el) continue;
        const rect = el.getBoundingClientRect();
        // Usar scroll-margin-top de la sección para alinear el umbral con los anclajes CSS
        const smt = getScrollMarginTop(el);
        const offset = smt || headerHeight + 24;
        if (rect.top - offset <= 1) {
          current = id;
        } else {
          break;
        }
      }
      setActiveSectionId(current);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [hasSectionNav, sectionLinks, headerHeight]);

  const scrollToSection = (id) => {
    const el = document.getElementById(id);
    if (!el) return;
    // Delegar el offset al CSS scroll-margin-top de cada sección para unificar comportamiento
    try {
      // Si la sección no define scroll-margin-top, aplicamos un fallback manual
      const smt = parseFloat(
        (window.getComputedStyle(el).scrollMarginTop || "0").toString(),
      );
      if (isNaN(smt) || smt === 0) {
        const y =
          window.scrollY + el.getBoundingClientRect().top - (headerHeight + 24);
        window.scrollTo({ top: y < 0 ? 0 : y, behavior: "smooth" });
      } else {
        el.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    } catch {
      // Fallback por si scrollIntoView no está disponible
      const y = window.scrollY + el.getBoundingClientRect().top;
      window.scrollTo({ top: y < 0 ? 0 : y, behavior: "smooth" });
    }
  };

  return (
    <>
      {showScrollProgress && (
        <div
          className="fixed top-0 right-0 left-0 z-[60] h-1"
          aria-hidden="true"
        >
          <div
            className="h-full bg-gradient-to-r from-blue-500 via-indigo-500 to-cyan-500 transition-all duration-150"
            style={{ width: `${scrollProgress}%` }}
          />
        </div>
      )}
      <header
        ref={headerRef}
        className={`fixed top-0 right-0 left-0 z-[50] transition-colors duration-500 ${headerBgClass}`}
      >
        {transparentOnTop && !isScrolled && !mobileOpen && (
          <div
            className="pointer-events-none absolute inset-0 bg-gradient-to-b from-black/40 via-black/20 to-transparent"
            aria-hidden="true"
          />
        )}
        <nav
          className={`mx-auto flex w-full max-w-375 items-center justify-between px-7 transition-[padding] duration-300 lg:px-0 ${isScrolled ? "py-2.5" : "py-4 sm:py-6"}`}
          aria-label="Navegación principal"
        >
          {/* Logo */}
          <Link
            to={ROUTES.home}
            className="flex shrink-0 items-center focus:outline-none"
          >
            <OptimizedImage
              src="/viadcalogo.avif"
              alt="VIADCA by Zafiro Tours"
              width={230}
              height={115}
              sizes="(max-width:640px) 140px, (max-width:1024px) 180px, 230px"
              priority={true}
              placeholder={false}
              lazy={false}
              fadeIn={false}
              className={`w-auto select-none ${isScrolled ? "h-10 sm:h-12" : "h-11 sm:h-12"} sm:transition-transform sm:duration-300 sm:hover:scale-105`}
            />
          </Link>

          {/* Links desktop */}
          {/* Reemplazo enlaces para colorear según modo */}
          {!hideNavLinks && (
            <div className="hidden min-w-0 flex-1 items-center justify-center space-x-6 lg:flex xl:space-x-8">
              {hasSectionNav
                ? sectionLinks.map((l) => {
                    const active = activeSectionId === l.id;
                    const baseInactive =
                      transparentOnTop && !isScrolled
                        ? "text-white/90 hover:text-white after:bg-white"
                        : "text-slate-700 hover:text-blue-600 after:bg-blue-600";
                    const baseActive =
                      transparentOnTop && !isScrolled
                        ? "text-white after:bg-white"
                        : "text-blue-600 after:bg-blue-600";
                    return (
                      <button
                        key={l.id}
                        type="button"
                        onClick={() => scrollToSection(l.id)}
                        className={`relative font-medium transition-all duration-300 after:absolute after:-bottom-1 after:left-0 after:h-0.5 after:transition-all after:duration-300 hover:scale-105 ${active ? `${baseActive} after:w-full` : `${baseInactive} after:w-0 hover:after:w-full`}`}
                      >
                        {l.label}
                      </button>
                    );
                  })
                : navLinks.map((l) => {
                    const active = location.pathname === l.to;
                    const baseInactive =
                      transparentOnTop && !isScrolled
                        ? "text-white/90 hover:text-white after:bg-white"
                        : "text-slate-700 hover:text-blue-600 after:bg-blue-600";
                    const baseActive =
                      transparentOnTop && !isScrolled
                        ? "text-white after:bg-white"
                        : "text-blue-600 after:bg-blue-600";
                    return (
                      <Link
                        key={l.to}
                        to={l.to}
                        className={`relative font-medium transition-all duration-300 after:absolute after:-bottom-1 after:left-0 after:h-0.5 after:transition-all after:duration-300 hover:scale-105 ${active ? `${baseActive} after:w-full` : `${baseInactive} after:w-0 hover:after:w-full`}`}
                      >
                        {l.label}
                      </Link>
                    );
                  })}
            </div>
          )}

          {/* User area desktop */}
          <div className="hidden shrink-0 items-center gap-6 pl-4 lg:flex">
            {isAuthenticated() ? (
              <div className="relative">
                <button
                  ref={userBtnRef}
                  onClick={() => setUserMenuOpen((o) => !o)}
                  className={`group flex items-center gap-2.5 rounded-full border px-2.5 py-2 transition-all duration-300 ${transparentOnTop && !isScrolled ? "border-white/40 text-white backdrop-blur hover:border-white/60 hover:bg-white/15" : "border-transparent text-slate-800 hover:border-blue-200/70 hover:bg-white/70 hover:shadow-sm"} ${userMenuOpen ? (transparentOnTop && !isScrolled ? "bg-white/20 ring-2 ring-white/40" : "bg-white/80 shadow-md ring-2 ring-blue-600/30") : ""}`}
                  aria-haspopup="menu"
                  aria-expanded={userMenuOpen}
                  type="button"
                >
                  <span className="relative inline-flex h-9 w-9 items-center justify-center rounded-full">
                    <span
                      className={`absolute inset-0 rounded-full ${transparentOnTop && !isScrolled ? "bg-white/25" : "bg-gradient-to-tr from-blue-500 via-indigo-500 to-cyan-500 opacity-90"}`}
                    />
                    <span
                      className={`relative flex h-9 w-9 items-center justify-center rounded-full text-sm font-bold ${transparentOnTop && !isScrolled ? "bg-white/90 text-blue-700" : "bg-white text-blue-700"}`}
                    >
                      {userInitial}
                    </span>
                  </span>
                  <span
                    className={`max-w-[10rem] truncate font-medium ${transparentOnTop && !isScrolled ? "text-white" : "text-slate-800"}`}
                  >
                    {displayName}
                  </span>
                  <svg
                    className={`h-4 w-4 transition-transform ${userMenuOpen ? "rotate-180" : "group-hover:translate-y-0.5"} ${transparentOnTop && !isScrolled ? "text-white/70" : "text-slate-500"}`}
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M19 9l-7 7-7-7"
                    />
                  </svg>
                </button>
                {userMenuOpen && (
                  <div
                    ref={dropdownRef}
                    className="absolute right-0 z-[60] mt-3 w-72 overflow-hidden rounded-2xl border border-slate-200/70 bg-white shadow-2xl ring-1 ring-slate-900/5"
                  >
                    <div className="h-1 w-full bg-gradient-to-r from-blue-500 via-indigo-500 to-cyan-500" />
                    <div className="px-4 py-4">
                      <div className="flex items-center gap-3">
                        <span className="relative inline-flex h-11 w-11 items-center justify-center rounded-full">
                          <span className="absolute inset-0 rounded-full bg-gradient-to-tr from-blue-500 via-indigo-500 to-cyan-500 opacity-90" />
                          <span className="relative flex h-11 w-11 items-center justify-center rounded-full bg-white text-base font-bold text-blue-700">
                            {userInitial}
                          </span>
                        </span>
                        <div className="min-w-0">
                          <p className="truncate leading-tight font-semibold text-slate-900">
                            {displayName}
                          </p>
                          <p className="truncate text-sm text-slate-600">
                            {displayEmail || "Sin email"}
                          </p>
                        </div>
                        {isAdmin() && (
                          <span className="ml-auto rounded-full bg-blue-600 px-2 py-1 text-[11px] font-semibold text-white/95">
                            ADMIN
                          </span>
                        )}
                      </div>
                    </div>
                    <div className="space-y-1 px-2">
                      {isAdmin() && (
                        <Link
                          to={ROUTES.admin}
                          onClick={() => setUserMenuOpen(false)}
                          className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-slate-700 transition hover:bg-blue-50/70 hover:text-blue-700"
                        >
                          <svg
                            className="h-5 w-5 text-blue-600"
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={2}
                              d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z"
                            />
                          </svg>
                          <span className="font-medium">Dashboard</span>
                        </Link>
                      )}
                      <Link
                        to={ROUTES.myPackages}
                        onClick={() => setUserMenuOpen(false)}
                        className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-slate-700 transition hover:bg-purple-50/70 hover:text-purple-700"
                      >
                        <svg
                          className="h-5 w-5 text-purple-600"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4"
                          />
                        </svg>
                        <span className="font-medium">Mis Paquetes</span>
                      </Link>
                      {location.pathname === "/mis-paquetes" && (
                        <Link
                          to={ROUTES.home}
                          onClick={() => setUserMenuOpen(false)}
                          className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-slate-700 transition hover:bg-green-50/70 hover:text-green-700"
                        >
                          <svg
                            className="h-5 w-5 text-green-600"
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={2}
                              d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6"
                            />
                          </svg>
                          <span className="font-medium">Volver a Inicio</span>
                        </Link>
                      )}
                      <Link
                        to={ROUTES.profile}
                        state={{
                          from: `${location.pathname}${location.search}${location.hash}`,
                        }}
                        onClick={() => setUserMenuOpen(false)}
                        className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-slate-700 transition hover:bg-blue-50/70 hover:text-blue-700"
                      >
                        <svg
                          className="h-5 w-5 text-blue-600"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
                          />
                        </svg>
                        <span className="font-medium">Mi Perfil</span>
                      </Link>
                    </div>
                    <div className="px-2">
                      <hr className="border-blue-100/70" />
                    </div>
                    <div className="px-2 pb-2">
                      <button
                        onClick={() => {
                          logout();
                          setUserMenuOpen(false);
                        }}
                        className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-red-600 transition hover:bg-red-50 hover:text-red-700"
                      >
                        Cerrar Sesión
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <>
                <Link
                  to={ROUTES.login}
                  className={`relative font-medium after:absolute after:-bottom-1 after:left-0 after:h-0.5 after:w-0 after:transition-all ${transparentOnTop && !isScrolled ? "text-white/90 after:bg-white hover:text-white hover:after:w-full" : "text-slate-700 after:bg-blue-600 hover:text-blue-600 hover:after:w-full"}`}
                >
                  Iniciar sesión
                </Link>
                <Link
                  to={ROUTES.register}
                  className={`group hidden items-center justify-center rounded-xl border px-6 py-3 font-medium shadow-sm transition-all lg:inline-flex ${transparentOnTop && !isScrolled ? "border-white/40 bg-white/10 text-white hover:border-white/60 hover:bg-white/20" : "border-blue-600/70 bg-white text-slate-700 hover:border-blue-600 hover:bg-blue-600 hover:text-white"}`}
                >
                  Registrarse
                </Link>
              </>
            )}
          </div>

          {/* Botón móvil */}
          <div className="ml-auto lg:hidden">
            <button
              onClick={() => setMobileOpen((o) => !o)}
              aria-label={mobileOpen ? "Cerrar menú" : "Abrir menú"}
              aria-expanded={mobileOpen}
              className={`relative flex h-11 w-11 items-center justify-center rounded-xl transition-all duration-300 ${
                mobileOpen
                  ? "border-2 border-blue-500 bg-white text-slate-800 shadow-lg"
                  : transparentOnTop && !isScrolled
                    ? "border-2 border-white/30 bg-white/10 text-white shadow-lg backdrop-blur-md hover:border-white/50 hover:bg-white/20"
                    : "border-2 border-slate-200 bg-white text-slate-700 shadow-md hover:border-blue-300 hover:bg-blue-50"
              }`}
            >
              <div className="relative h-6 w-6">
                <span
                  className={`absolute top-1/2 left-1/2 h-0.5 w-6 rounded-full bg-current transition-all duration-300 ${mobileOpen ? "-translate-x-1/2 -translate-y-0 rotate-45" : "-translate-x-1/2 -translate-y-[7px]"}`}
                />
                <span
                  className={`absolute top-1/2 left-1/2 h-0.5 w-6 rounded-full bg-current transition-all duration-300 ${mobileOpen ? "-translate-x-1/2 scale-x-0 opacity-0" : "-translate-x-1/2 -translate-y-0 scale-x-100 opacity-100"}`}
                />
                <span
                  className={`absolute top-1/2 left-1/2 h-0.5 w-6 rounded-full bg-current transition-all duration-300 ${mobileOpen ? "-translate-x-1/2 -translate-y-0 -rotate-45" : "-translate-x-1/2 translate-y-[7px]"}`}
                />
              </div>
            </button>
          </div>
        </nav>

        {/* Panel móvil */}
        <div
          className={`overflow-hidden transition-all duration-300 ease-in-out lg:hidden ${mobileOpen ? "max-h-screen opacity-100" : "max-h-0 opacity-0"}`}
        >
          <div className="border-t border-blue-100/50 bg-white/98 backdrop-blur-md transition-all duration-300">
            <div className="space-y-2 px-4 py-6">
              {/* Enlaces de navegación principales */}
              {!hideNavLinks && (
                <div className="space-y-1">
                  {hasSectionNav
                    ? sectionLinks.map((link) => {
                        const active = activeSectionId === link.id;
                        const variantClasses = active
                          ? "text-blue-600 bg-blue-50 shadow-md border border-blue-200"
                          : "text-slate-700 hover:text-blue-600 hover:bg-blue-50/70 hover:shadow-sm";
                        return (
                          <button
                            key={link.id}
                            onClick={() => {
                              scrollToSection(link.id);
                              setMobileOpen(false);
                            }}
                            className={`flex w-full transform items-center gap-3 rounded-xl px-4 py-3 text-left font-medium transition-all duration-300 hover:scale-[1.02] ${variantClasses}`}
                          >
                            <span className="flex-1 font-medium">
                              {link.label}
                            </span>
                            {active && (
                              <div
                                className="h-2 w-2 animate-pulse rounded-full bg-blue-600"
                                aria-hidden="true"
                              />
                            )}
                          </button>
                        );
                      })
                    : navLinks.map((link) => {
                        const active = location.pathname === link.to;
                        const variantClasses = active
                          ? "text-blue-600 bg-blue-50 shadow-md border border-blue-200"
                          : "text-slate-700 hover:text-blue-600 hover:bg-blue-50/70 hover:shadow-sm";

                        // Iconos para cada enlace
                        const getIcon = () => {
                          if (link.to === "/") {
                            return (
                              <svg
                                className="h-5 w-5"
                                fill="none"
                                stroke="currentColor"
                                viewBox="0 0 24 24"
                                aria-hidden="true"
                              >
                                <path
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                  strokeWidth={2}
                                  d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6"
                                />
                              </svg>
                            );
                          } else if (link.to === "/paquetes") {
                            return (
                              <svg
                                className="h-5 w-5"
                                fill="none"
                                stroke="currentColor"
                                viewBox="0 0 24 24"
                                aria-hidden="true"
                              >
                                <path
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                  strokeWidth={2}
                                  d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4"
                                />
                              </svg>
                            );
                          } else if (link.to === "/preguntas-frecuentes") {
                            return (
                              <svg
                                className="h-5 w-5"
                                fill="none"
                                stroke="currentColor"
                                viewBox="0 0 24 24"
                                aria-hidden="true"
                              >
                                <path
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                  strokeWidth={2}
                                  d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                                />
                              </svg>
                            );
                          }
                          return null;
                        };

                        return (
                          <Link
                            key={link.to}
                            to={link.to}
                            onClick={() => setMobileOpen(false)}
                            className={`flex transform items-center gap-3 rounded-xl px-4 py-3 font-medium transition-all duration-300 hover:scale-[1.02] ${variantClasses}`}
                          >
                            {getIcon()}
                            <span className="flex-1 font-medium">
                              {link.label}
                            </span>
                            {active && (
                              <div
                                className="h-2 w-2 animate-pulse rounded-full bg-blue-600"
                                aria-hidden="true"
                              />
                            )}
                          </Link>
                        );
                      })}
                </div>
              )}

              {/* Sección de usuario / autenticación */}
              <div className="space-y-3 border-t border-blue-100/50 pt-6">
                {isAuthenticated() ? (
                  <div>
                    {/* Tarjeta de perfil */}
                    <div
                      className="rounded-xl border border-blue-200 bg-gradient-to-r from-blue-50 to-indigo-50 p-4 shadow-sm"
                      aria-label="Información rápida de usuario"
                      role="group"
                    >
                      <div className="flex items-center space-x-3">
                        <div
                          className="flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-r from-blue-600 to-indigo-600 text-lg font-bold text-white shadow-md"
                          aria-hidden="true"
                        >
                          {userInitial}
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-lg font-semibold text-slate-800">
                            {displayName}
                          </p>
                          <p className="truncate text-sm text-slate-600">
                            {displayEmail || "Sin email"}
                          </p>
                        </div>
                        <div
                          className="h-3 w-3 animate-pulse rounded-full bg-green-500"
                          aria-hidden="true"
                        />
                      </div>
                    </div>

                    {/* Enlaces de usuario */}
                    <div className="mt-3 space-y-2">
                      {isAdmin() && (
                        <Link
                          to={ROUTES.admin}
                          onClick={() => setMobileOpen(false)}
                          className="flex transform items-center gap-3 rounded-xl px-4 py-3 font-medium text-slate-700 transition-all duration-300 hover:scale-[1.02] hover:bg-blue-50 hover:text-blue-600"
                        >
                          <svg
                            className="h-5 w-5"
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                            aria-hidden="true"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={2}
                              d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z"
                            />
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={2}
                              d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
                            />
                          </svg>
                          <span>Dashboard</span>
                        </Link>
                      )}
                      <Link
                        to={ROUTES.myPackages}
                        onClick={() => setMobileOpen(false)}
                        className="flex transform items-center gap-3 rounded-xl px-4 py-3 font-medium text-slate-700 transition-all duration-300 hover:scale-[1.02] hover:bg-purple-50 hover:text-purple-600"
                      >
                        <svg
                          className="h-5 w-5"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                          aria-hidden="true"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4"
                          />
                        </svg>
                        <span className="font-medium">Mis Paquetes</span>
                      </Link>
                      {location.pathname === "/mis-paquetes" && (
                        <Link
                          to={ROUTES.home}
                          onClick={() => setMobileOpen(false)}
                          className="flex transform items-center gap-3 rounded-xl px-4 py-3 font-medium text-slate-700 transition-all duration-300 hover:scale-[1.02] hover:bg-green-50 hover:text-green-600"
                        >
                          <svg
                            className="h-5 w-5"
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                            aria-hidden="true"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={2}
                              d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6"
                            />
                          </svg>
                          <span className="font-medium">Volver a Inicio</span>
                        </Link>
                      )}
                      <Link
                        to={ROUTES.profile}
                        state={{
                          from: `${location.pathname}${location.search}${location.hash}`,
                        }}
                        onClick={() => setMobileOpen(false)}
                        className="flex transform items-center gap-3 rounded-xl px-4 py-3 font-medium text-slate-700 transition-all duration-300 hover:scale-[1.02] hover:bg-blue-50 hover:text-blue-600"
                      >
                        <svg
                          className="h-5 w-5"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                          aria-hidden="true"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
                          />
                        </svg>
                        <span className="font-medium">Mi Perfil</span>
                      </Link>
                      <button
                        onClick={() => {
                          logout();
                          setMobileOpen(false);
                        }}
                        className="flex w-full transform items-center gap-3 rounded-xl px-4 py-3 text-left font-medium text-red-600 transition-all duration-300 hover:scale-[1.02] hover:bg-red-50 hover:text-red-700"
                        type="button"
                      >
                        <svg
                          className="h-5 w-5"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                          aria-hidden="true"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"
                          />
                        </svg>
                        <span>Cerrar Sesión</span>
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-3">
                    <Link
                      to={ROUTES.login}
                      onClick={() => setMobileOpen(false)}
                      className="flex transform items-center justify-center gap-3 rounded-xl border border-slate-200 px-4 py-3 font-medium text-slate-700 transition-all duration-300 hover:scale-[1.02] hover:border-blue-300 hover:bg-blue-50 hover:text-blue-600"
                    >
                      <svg
                        className="h-5 w-5"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                        aria-hidden="true"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M11 16l-4-4m0 0l4-4m-4 4h14m-5 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h7a3 3 0 013 3v1"
                        />
                      </svg>
                      <span>Iniciar sesión</span>
                    </Link>
                    <Link
                      to={ROUTES.register}
                      onClick={() => setMobileOpen(false)}
                      className="flex w-full transform items-center justify-center gap-3 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 px-6 py-4 font-semibold text-white transition-all duration-300 hover:scale-[1.02] hover:from-blue-700 hover:to-indigo-700 hover:shadow-lg"
                    >
                      <svg
                        className="h-5 w-5"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                        aria-hidden="true"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z"
                        />
                      </svg>
                      <span>Registrarse</span>
                    </Link>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </header>
    </>
  );
};

export default UnifiedNav;
