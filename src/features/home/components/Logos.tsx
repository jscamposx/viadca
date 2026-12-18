import React from "react";

import {
  AnimatedSection,
  useSectionReveal,
} from "@/shared/hooks/useScrollAnimations";
import { usePrefersReducedMotion } from "@/shared/hooks/usePrefersReducedMotion";

/** Un logo de la marquesina. */
export type LogoDeMarquesina = {
  src: string;
  alt: string;
  h: string;
  width: number;
  height: number;
};

const defaultLogos: LogoDeMarquesina[] = [
  {
    src: "/HomePage/logo1.avif",
    alt: "Partner 1",
    h: "h-24",
    width: 240,
    height: 96,
  },
  {
    src: "/HomePage/logo2.avif",
    alt: "Partner 2",
    h: "h-24",
    width: 240,
    height: 96,
  },
  {
    src: "/HomePage/logo3.avif",
    alt: "Partner 3",
    h: "h-24",
    width: 240,
    height: 96,
  },
  {
    src: "/HomePage/logo7.avif",
    alt: "Partner 4",
    h: "h-14",
    width: 240,
    height: 96,
  },
  {
    src: "/HomePage/logo6.avif",
    alt: "Partner 5",
    h: "h-12",
    width: 240,
    height: 96,
  },
  {
    src: "/HomePage/logo8.avif",
    alt: "Partner 6",
    h: "h-24",
    width: 240,
    height: 96,
  },
  {
    src: "/HomePage/logo9.avif",
    alt: "Partner 7",
    h: "h-24",
    width: 240,
    height: 96,
  },
  {
    src: "/HomePage/logo10.avif",
    alt: "Partner 8",
    h: "h-24",
    width: 240,
    height: 96,
  },
];

const Logos = ({ logos: logosProp }: { logos?: LogoDeMarquesina[] }) => {
  // No hay `containerRef`: estaba declarado, pasado como `ref` a
  // `AnimatedSection` y nunca leido. En React 19 `ref` es una prop normal, asi
  // que ademas pisaba el ref del observador de scroll del propio componente.
  const trackRef = React.useRef<HTMLDivElement>(null);
  const offsetRef = React.useRef(0);
  const lastTimeRef = React.useRef(0);
  const rafIdRef = React.useRef<number | null>(null);
  const [seqWidth, setSeqWidth] = React.useState(0);
  const [paused, setPaused] = React.useState(false);
  const [isInView, setIsInView] = React.useState(
    () => typeof IntersectionObserver === "undefined",
  );

  // Hook para revelar la sección
  const [revealRef, sectionVisible] = useSectionReveal({ threshold: 0.1 });

  const setSectionRef = React.useCallback(
    (el: HTMLElement | null) => {
      const limpiarReveal = revealRef(el);
      if (!el || typeof IntersectionObserver === "undefined") {
        return limpiarReveal;
      }

      const observer = new IntersectionObserver(
        (entries) => {
          const entry = entries[0];
          if (entry) setIsInView(entry.isIntersecting);
        },
        { rootMargin: "100px 0px" },
      );
      observer.observe(el);

      return () => {
        observer.disconnect();
        limpiarReveal?.();
      };
    },
    [revealRef],
  );

  // Normalizamos la lista base
  const base = React.useMemo(
    () => (logosProp && logosProp.length ? logosProp : defaultLogos),
    [logosProp],
  );
  // Creamos secuencias para cubrir el viewport
  const sequences = React.useMemo(() => [base, base, base, base], [base]); // Aumenté a 4 para seguridad en monitores ultrawide

  // Observa el ancho de la primera secuencia sin provocar reflujo síncrono en el montaje
  const firstSeqRef = React.useCallback(
    (el: HTMLUListElement | null) => {
      if (!el) return;
      void base;

      // Medir incluye el padding derecho que añadiremos a los LI, asegurando un loop perfecto
      const measure = () => setSeqWidth(el.scrollWidth || el.offsetWidth || 0);

      if (typeof ResizeObserver !== "undefined") {
        const ro = new ResizeObserver(measure);
        ro.observe(el);
        return () => ro.disconnect();
      }

      const rafId = requestAnimationFrame(measure);
      window.addEventListener("resize", measure);
      return () => {
        cancelAnimationFrame(rafId);
        window.removeEventListener("resize", measure);
      };
    },
    [base],
  );

  const reducedMotion = usePrefersReducedMotion();

  // Animación
  React.useEffect(() => {
    if (reducedMotion || !isInView || paused) {
      lastTimeRef.current = 0;
      return;
    }

    const speed = 60; // px/segundo

    const tick = (now: number) => {
      if (!trackRef.current || !seqWidth) {
        lastTimeRef.current = now;
        rafIdRef.current = requestAnimationFrame(tick);
        return;
      }

      if (!lastTimeRef.current) lastTimeRef.current = now;
      const dt = (now - lastTimeRef.current) / 1000;
      lastTimeRef.current = now;

      offsetRef.current -= speed * dt;
      // La lógica modular aquí funciona perfecto si todos los items tienen el mismo espacio (padding)
      const visual = ((offsetRef.current % seqWidth) + seqWidth) % seqWidth;
      const x = -visual;

      // Redondeo para evitar jitter visual en monitores de alta frecuencia
      const snapped =
        Math.round(x * (window.devicePixelRatio || 1)) /
        (window.devicePixelRatio || 1);

      trackRef.current.style.transform = `translate3d(${snapped}px, 0, 0)`;

      rafIdRef.current = requestAnimationFrame(tick);
    };

    rafIdRef.current = requestAnimationFrame(tick);
    return () => {
      if (rafIdRef.current) cancelAnimationFrame(rafIdRef.current);
      rafIdRef.current = null;
      lastTimeRef.current = 0;
    };
  }, [seqWidth, paused, isInView, reducedMotion]);

  return (
    <section
      id="socios"
      ref={setSectionRef}
      aria-label="Nuestros socios y alianzas"
      className="relative scroll-mt-32 overflow-hidden bg-window px-4 py-12 sm:px-6 sm:py-16 lg:px-8 lg:py-20 corto:py-8" // overflow-hidden importante en la sección o contenedor
    >
      <div className="mx-auto max-w-375">
        {/* Contenedor principal del carrusel */}
        <AnimatedSection
          animation="scaleInPremium"
          delay={200}
          forceVisible={sectionVisible}
          className="relative overflow-hidden rounded-card border border-border-subtle/50 bg-card backdrop-blur supports-[backdrop-filter]:bg-card"
          aria-live="polite"
          onMouseEnter={() => setPaused(true)}
          onMouseLeave={() => setPaused(false)}
          onFocus={() => setPaused(true)}
          onBlur={() => setPaused(false)}
          tabIndex={0}
        >
          {/* Sombras de desvanecimiento laterales */}
          <div
            className="pointer-events-none absolute top-0 left-0 z-10 h-full w-16 bg-gradient-to-r from-window to-transparent sm:w-24 lg:w-32"
            aria-hidden="true"
          />
          <div
            className="pointer-events-none absolute top-0 right-0 z-10 h-full w-16 bg-gradient-to-l from-window to-transparent sm:w-24 lg:w-32"
            aria-hidden="true"
          />

          {/* TRACK: Flex continuo */}
          <div
            ref={trackRef}
            className="flex w-max items-center px-2 py-6 opacity-90 transition-opacity will-change-transform select-none hover:opacity-100 sm:px-4"
            style={{ transform: "translate3d(0,0,0)" }}
          >
            {sequences.map((seq, sIdx) => (
              <ul
                key={`seq-${sIdx}`}
                ref={sIdx === 0 ? firstSeqRef : undefined}
                // CAMBIO 1: Eliminamos 'gap-...' aquí. El flex mantiene los items juntos, el espacio lo dará el LI.
                className="flex w-max shrink-0 items-center"
                role="list"
              >
                {seq.map((logo: LogoDeMarquesina, idx: number) => (
                  <li
                    key={`logo-${sIdx}-${idx}`}
                    // CAMBIO 2: Añadimos padding-right (pr) aquí.
                    // Esto asegura que el espacio es parte del ancho del elemento.
                    // Al terminar la lista 1, el último elemento tiene padding, separándolo del primero de la lista 2.
                    className="shrink-0 pr-16 sm:pr-20 lg:pr-24"
                  >
                    <div
                      className="flex items-center justify-center"
                      role="img"
                      aria-label={logo.alt}
                    >
                      <img
                        src={logo.src}
                        alt={logo.alt}
                        width={logo.width || undefined}
                        height={logo.height || undefined}
                        className={`${
                          logo.h || "h-16"
                        } logo-adaptativo w-auto drop-shadow grayscale transition-all duration-500 ease-linear hover:grayscale-0 focus-visible:ring-2 focus-visible:ring-accent/30 focus-visible:ring-offset-2 focus-visible:outline-none`}
                        decoding="async"
                        loading="lazy"
                        draggable="false" // Buena práctica en carruseles para evitar arrastrar la imagen fantasma
                      />
                    </div>
                  </li>
                ))}
              </ul>
            ))}
          </div>
        </AnimatedSection>
      </div>
    </section>
  );
};

export default Logos;
