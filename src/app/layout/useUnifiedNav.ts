import { useEffect, useMemo, useRef, useState } from "react";
import type { RefObject } from "react";
import { comportamientoDeScroll } from "@/shared/utils/viewTransition";
import type { SectionLink, UsuarioVisible } from "./navTypes";

/**
 * Si la cabecera ya se despegó del top, y la barra de progreso de scroll.
 *
 * **El progreso no pasa por el estado de React**: se escribe como `scaleX`
 * directamente sobre el elemento que la pinta, y solo si ese elemento existe.
 * La versión anterior llamaba a `setScrollProgress` en cada fotograma con un
 * float que casi siempre cambia, así que re-renderizaba el nav entero a 60 Hz
 * **en las 27 rutas** para alimentar una barra que solo pinta `/paquetes`:
 * `showScrollProgress` es `false` por defecto.
 *
 * Medido contra un build de producción: este callback era el marco de CPU más
 * caro de la app en todas las rutas (37,9 ms en `/terminos`, 66,7 ms en la home
 * con el movimiento apagado) y el **único** código de la app que forzaba layout
 * al desplazarse en una página estática — 64 de las 72 lecturas que fuerzan
 * layout en `/terminos` eran el `scrollHeight` de aquí.
 *
 * Por eso el máximo de scroll se cachea en vez de leerse por fotograma. Cambia
 * cuando cambia la altura del documento —la home crece de 2.374 a 9.802 px al
 * revelarse las secciones— así que lo invalida un ResizeObserver, cuyo callback
 * solo marca el caché como sucio: no lee nada, para no cambiar un reflujo por
 * fotograma por otro por cada cambio de altura.
 */
export function useNavScroll() {
  const [isScrolled, setIsScrolled] = useState(
    () => typeof window !== "undefined" && window.scrollY > 50,
  );
  const barraRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    let last = window.scrollY > 50;
    let ticking = false;
    let rafId = 0;
    let max = -1;

    const pintar = () => {
      rafId = 0;
      ticking = false;

      const sc = window.scrollY > 50;
      if (sc !== last) {
        last = sc;
        setIsScrolled(sc);
      }

      const barra = barraRef.current;
      if (!barra) return;
      if (max < 0) {
        max = document.documentElement.scrollHeight - window.innerHeight;
      }
      const p = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
      barra.style.transform = `scaleX(${p})`;
    };

    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      rafId = requestAnimationFrame(pintar);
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

  return { isScrolled, barraRef };
}

/**
 * Mide la cabecera y publica su alto como --unified-nav-height, que usan los
 * anclajes de sección para no quedar tapados.
 */
export function useHeaderHeight(ref: RefObject<HTMLElement | null>) {
  const [headerHeight, setHeaderHeight] = useState(0);

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof document === "undefined") return;

    const root = document.documentElement;
    const aplicar = (h: number) => {
      setHeaderHeight(h);
      root.style.setProperty("--unified-nav-height", `${h}px`);
    };

    // La primera medida sí hay que leerla: no hay entry todavía.
    aplicar(el.offsetHeight || 0);

    let ro: ResizeObserver | null = null;
    if (typeof ResizeObserver !== "undefined") {
      // El `entry` ya trae el alto de la caja de borde, que es justo lo que
      // `offsetHeight` devuelve. Leerlo del elemento dentro del callback obliga
      // a un layout síncrono cada vez que la cabecera cambia de alto, y cambia:
      // al cruzar los 50 px el padding pasa de `py-3` a `py-2`.
      ro = new ResizeObserver((entradas) => {
        const caja = entradas[0]?.borderBoxSize?.[0];
        aplicar(caja ? caja.blockSize : el.offsetHeight || 0);
      });
      ro.observe(el);
    }

    return () => {
      ro?.disconnect();
      root.style.removeProperty("--unified-nav-height");
    };
  }, [ref]);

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

    // El `scroll-margin-top` de una sección no cambia al desplazarse, así que
    // se lee una vez por sección y no una vez por sección y por evento. Antes
    // este listener no estaba limitado a un fotograma y hacía un
    // `getComputedStyle` **y** un `getBoundingClientRect` por id en CADA evento
    // de scroll, que llegan a más de cien por segundo.
    const offsets = new Map<string, number>();
    const offsetDe = (el: Element, id: string) => {
      const guardado = offsets.get(id);
      if (guardado !== undefined) return guardado;
      let smt = 0;
      try {
        const leido = parseFloat(getComputedStyle(el).scrollMarginTop || "0");
        smt = Number.isNaN(leido) ? 0 : leido;
      } catch {
        smt = 0;
      }
      const valor = smt || headerHeight + 24;
      offsets.set(id, valor);
      return valor;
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
        if (el.getBoundingClientRect().top - offsetDe(el, id) <= 1)
          current = id;
        else break;
      }
      setActiveSectionId((prev) => (prev === current ? prev : current));
    };

    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      rafId = requestAnimationFrame(calcular);
    };

    calcular();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [hasSectionNav, sectionLinks, headerHeight]);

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
