import { useEffect, useMemo, useRef, useState } from "react";
import type { RefObject } from "react";
import { comportamientoDeScroll } from "@/shared/utils/viewTransition";
import type { SectionLink, UsuarioVisible } from "./navTypes";

/**
 * Si la cabecera ya se despegó del top, y la barra de progreso de scroll.
 *
 * **Ninguna de las dos pasa por el estado de React en cada fotograma.** Antes
 * se guardaba el progreso con un float que casi siempre cambia, así que el nav
 * entero se re-renderizaba mientras la página se desplazaba, para alimentar una
 * barra que solo pinta `/paquetes`. Medido, quitarlo bajó el tiempo de guion un
 * 25 % en `/terminos` y un 44 % en la home con el movimiento apagado.
 *
 * **Y `isScrolled` no lee `window.scrollY`**: observa un centinela de 50 px al
 * principio del documento. Leer `scrollY` obliga a calcular el layout en ese
 * instante, a mitad del fotograma; el observador contesta lo mismo cuando el
 * navegador ya lo ha calculado por su cuenta.
 */
export function useNavScroll() {
  const [isScrolled, setIsScrolled] = useState(
    () => typeof window !== "undefined" && window.scrollY > 50,
  );
  const centinelaRef = useRef<HTMLDivElement | null>(null);
  const barraRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const centinela = centinelaRef.current;
    if (!centinela || typeof IntersectionObserver === "undefined") return;
    const observador = new IntersectionObserver((entradas) => {
      const ultima = entradas[entradas.length - 1];
      if (ultima) setIsScrolled(!ultima.isIntersecting);
    });
    observador.observe(centinela);
    return () => observador.disconnect();
  }, []);

  useEffect(() => {
    // Sin barra no hay nada que mover, así que ni se escucha el scroll.
    if (!barraRef.current) return;

    let rafId = 0;
    // El máximo se cachea: solo cambia con la altura del documento.
    let max = -1;

    const pintar = () => {
      rafId = 0;
      const barra = barraRef.current;
      if (!barra) return;
      if (max < 0) {
        max = document.documentElement.scrollHeight - window.innerHeight;
      }
      const p = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
      barra.style.transform = `scaleX(${p})`;
    };

    const onScroll = () => {
      if (!rafId) rafId = requestAnimationFrame(pintar);
    };

    const invalidar = () => {
      max = -1;
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", invalidar, { passive: true });

    let ro: ResizeObserver | null = null;
    if (typeof ResizeObserver !== "undefined") {
      ro = new ResizeObserver(invalidar);
      ro.observe(document.documentElement);
    }

    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", invalidar);
      ro?.disconnect();
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, []);

  return { isScrolled, centinelaRef, barraRef };
}

/**
 * Hasta dónde tapa la cabecera, para las secciones sin `scroll-margin-top`.
 *
 * Se lee al usarlo. Antes se seguía con un `ResizeObserver` y se publicaba como
 * variable en `<html>`: la cabecera se encoge con una transición, así que cada
 * fotograma recalculaba el estilo de la página entera. Medido en `/terminos`,
 * era casi la mitad del coste de estilo al desplazarse.
 */
const margenBajoCabecera = (cabecera: RefObject<HTMLElement | null>) =>
  (cabecera.current?.offsetHeight ?? 0) + 24;

/** Scroll spy: qué sección está activa según su scroll-margin-top. */
export function useActiveSection(
  sectionLinks: SectionLink[] | undefined,
  cabecera: RefObject<HTMLElement | null>,
) {
  const [activeSectionId, setActiveSectionId] = useState<string | null>(null);
  const hasSectionNav = sectionLinks && sectionLinks.length > 0;

  useEffect(() => {
    if (!hasSectionNav) return;
    const ids = (sectionLinks ?? []).map((s) => s.id);

    // El `scroll-margin-top` de una sección no cambia al desplazarse, solo al
    // cambiar de tamaño la ventana (`sm:scroll-mt-28`), así que se lee una vez
    // por sección y no una vez por sección y por evento. Antes
    // este listener no estaba limitado a un fotograma y hacía un
    // `getComputedStyle` **y** un `getBoundingClientRect` por id en CADA evento
    // de scroll, que llegan a más de cien por segundo.
    const margenes = new Map<string, number>();
    const margenDe = (el: Element, id: string) => {
      const guardado = margenes.get(id);
      if (guardado !== undefined) return guardado;
      let smt = 0;
      try {
        const leido = parseFloat(getComputedStyle(el).scrollMarginTop || "0");
        smt = Number.isNaN(leido) ? 0 : leido;
      } catch {
        smt = 0;
      }
      margenes.set(id, smt);
      return smt;
    };

    let ticking = false;
    let rafId = 0;
    const calcular = () => {
      rafId = 0;
      ticking = false;
      let current = ids[0] ?? null;
      for (const id of ids) {
        const el = document.getElementById(id);
        if (!el) continue;
        const margen = margenDe(el, id) || margenBajoCabecera(cabecera);
        if (el.getBoundingClientRect().top - margen <= 1) current = id;
        else break;
      }
      setActiveSectionId((prev) => (prev === current ? prev : current));
    };

    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      rafId = requestAnimationFrame(calcular);
    };

    const alCambiarDeTamano = () => {
      margenes.clear();
      onScroll();
    };

    calcular();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", alCambiarDeTamano, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", alCambiarDeTamano);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [hasSectionNav, sectionLinks, cabecera]);

  return activeSectionId;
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
export function useScrollToSection(cabecera: RefObject<HTMLElement | null>) {
  return (id: string) => {
    const el = document.getElementById(id);
    if (!el) return;
    const behavior = comportamientoDeScroll();
    try {
      const smt = parseFloat(getComputedStyle(el).scrollMarginTop || "0");
      if (Number.isNaN(smt) || smt === 0) {
        const y =
          window.scrollY +
          el.getBoundingClientRect().top -
          margenBajoCabecera(cabecera);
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
