import { useEffect, useMemo, useState } from "react";
import type { DependencyList, RefObject } from "react";
import { comportamientoDeScroll } from "@/shared/utils/viewTransition";
import type { SectionLink, UsuarioVisible } from "./navTypes";

/** Progreso de scroll y si la cabecera ya se despegó del top. */
export function useNavScroll() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);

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
        setScrollProgress(
          max > 0 ? Math.min(100, Math.max(0, (scrollTop / max) * 100)) : 0,
        );
        ticking = false;
      });
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return { isScrolled, scrollProgress };
}

/**
 * Mide la cabecera y publica su alto como --unified-nav-height, que usan los
 * anclajes de sección para no quedar tapados.
 */
export function useHeaderHeight(
  ref: RefObject<HTMLElement | null>,
  deps: DependencyList,
) {
  const [headerHeight, setHeaderHeight] = useState(0);

  // `deps` es un parametro: la regla no puede analizar un array de
  // dependencias que llega de fuera, y no hay forma de escribirlo que
  // si pueda. Es el unico `disable` del repo que es inevitable.
  /* oxlint-disable react-hooks/exhaustive-deps */
  useEffect(() => {
    const raf = requestAnimationFrame(() => {
      if (ref.current) setHeaderHeight(ref.current.offsetHeight || 0);
    });
    return () => cancelAnimationFrame(raf);
  }, deps);
  /* oxlint-enable react-hooks/exhaustive-deps */

  useEffect(() => {
    if (typeof document === "undefined") return;
    const root = document.documentElement;
    if (!root) return;
    root.style.setProperty("--unified-nav-height", `${headerHeight || 0}px`);
    return () => {
      root.style.removeProperty("--unified-nav-height");
    };
  }, [headerHeight]);

  return headerHeight;
}

/** Scroll spy: qué sección está activa según su scroll-margin-top. */
export function useActiveSection(
  sectionLinks: SectionLink[] | undefined,
  headerHeight: number,
) {
  const [activeSectionId, setActiveSectionId] = useState<string | null>(null);
  const hasSectionNav = sectionLinks && sectionLinks.length > 0;

  useEffect(() => {
    if (!hasSectionNav) return;
    const ids = (sectionLinks ?? []).map((s) => s.id);
    const scrollMarginTop = (el: Element) => {
      try {
        const smt = parseFloat(getComputedStyle(el).scrollMarginTop || "0");
        return Number.isNaN(smt) ? 0 : smt;
      } catch {
        return 0;
      }
    };
    const onScroll = () => {
      let current = ids[0] ?? null;
      for (const id of ids) {
        const el = document.getElementById(id);
        if (!el) continue;
        const offset = scrollMarginTop(el) || headerHeight + 24;
        if (el.getBoundingClientRect().top - offset <= 1) current = id;
        else break;
      }
      setActiveSectionId(current);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [hasSectionNav, sectionLinks, headerHeight]);

  return activeSectionId;
}

/** Cierra algo al hacer clic fuera de cualquiera de las refs dadas. */
export function useClickOutside(
  refs: RefObject<HTMLElement | null>[],
  onOutside: () => void,
  enabled: boolean,
) {
  useEffect(() => {
    if (!enabled) return;
    const onClick = (e: MouseEvent) => {
      const dentro = refs.some((r) => r.current?.contains(e.target as Node));
      if (!dentro) onOutside();
    };
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, [refs, onOutside, enabled]);
}

/** Nombre, correo e inicial a mostrar, con los fallbacks que ya existían. */
export function useDisplayUser(user: UsuarioVisible) {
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

  return {
    displayName,
    displayEmail: user?.email || user?.correo || null,
    userInitial: displayName.charAt(0).toUpperCase(),
  };
}

/**
 * Desplaza hasta una sección delegando el offset en su scroll-margin-top, y
 * si la sección no lo define, lo calcula a partir del alto de la cabecera.
 */
export function useScrollToSection(headerHeight: number) {
  return (id: string) => {
    const el = document.getElementById(id);
    if (!el) return;
    const behavior = comportamientoDeScroll();
    try {
      const smt = parseFloat(getComputedStyle(el).scrollMarginTop || "0");
      if (Number.isNaN(smt) || smt === 0) {
        const y =
          window.scrollY + el.getBoundingClientRect().top - (headerHeight + 24);
        window.scrollTo({ top: Math.max(0, y), behavior });
      } else {
        el.scrollIntoView({ behavior, block: "start" });
      }
    } catch {
      const y = window.scrollY + el.getBoundingClientRect().top;
      window.scrollTo({ top: Math.max(0, y), behavior });
    }
  };
}
