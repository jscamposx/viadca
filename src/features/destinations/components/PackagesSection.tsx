import { Children, useRef, useCallback, useState } from "react";
import type { ReactNode } from "react";
import { AnimatedSection } from "@/shared/hooks/useScrollAnimations";
import { comportamientoDeScroll } from "@/shared/utils/viewTransition";
import { FiChevronLeft, FiChevronRight } from "react-icons/fi";
import "../styles/destinations.css";

const PackagesSection = ({
  id,
  title,
  description,
  children,
  carousel = false,
  progressive = false,
  initialCount = 8,
  step = 8,
}: {
  id?: string;
  title?: ReactNode;
  description?: ReactNode;
  children?: ReactNode;
  carousel?: boolean;
  progressive?: boolean;
  initialCount?: number;
  step?: number;
}) => {
  const scrollRef = useRef<HTMLDivElement>(null);
  const [showLeftArrow, setShowLeftArrow] = useState(false);
  const [showRightArrow, setShowRightArrow] = useState(false);
  const [canScroll, setCanScroll] = useState(false);
  const [scrollPosition, setScrollPosition] = useState(0); // 0=inicio, 1=medio, 2=final

  const scrollBy = useCallback((dir: -1 | 1) => {
    if (!scrollRef.current) return;
    const el = scrollRef.current;
    const amount = el.clientWidth * 0.8 * dir;
    el.scrollBy({ left: amount, behavior: comportamientoDeScroll() });
  }, []);

  // Detectar posición de scroll para mostrar/ocultar flechas e indicadores
  const handleScroll = useCallback(() => {
    if (!scrollRef.current) return;
    const el = scrollRef.current;
    const atStart = el.scrollLeft <= 5;
    const atEnd = el.scrollLeft + el.clientWidth >= el.scrollWidth - 5;
    const hasOverflow = el.scrollWidth > el.clientWidth;

    setCanScroll(hasOverflow);
    setShowLeftArrow(!atStart && hasOverflow);
    setShowRightArrow(!atEnd && hasOverflow);

    // Calcular posición para indicadores (0=inicio, 1=medio, 2=final)
    if (atStart) {
      setScrollPosition(0);
    } else if (atEnd) {
      setScrollPosition(2);
    } else {
      setScrollPosition(1);
    }
  }, []);

  const childArray = Children.toArray(children);
  const childCount = childArray.length;
  const showCarousel = carousel && childCount > 1;
  const [visibleCount, setVisibleCount] = useState(
    progressive ? Math.min(initialCount, childCount) : childCount,
  );
  const resetKey = `${progressive}:${initialCount}:${childCount}`;
  const [prevResetKey, setPrevResetKey] = useState(resetKey);
  if (resetKey !== prevResetKey) {
    setPrevResetKey(resetKey);
    if (progressive) {
      setVisibleCount(Math.min(initialCount, childCount));
    }
  }

  const scrollContainerRef = useCallback(
    (el: HTMLDivElement | null) => {
      scrollRef.current = el;
      if (!el || !carousel) return;

      // Verificar estado inicial y reevaluar si cambia la cantidad de tarjetas
      void childCount;
      handleScroll();

      const resizeObserver =
        typeof ResizeObserver !== "undefined"
          ? new ResizeObserver(handleScroll)
          : null;
      resizeObserver?.observe(el);

      el.addEventListener("scroll", handleScroll, { passive: true });

      return () => {
        el.removeEventListener("scroll", handleScroll);
        resizeObserver?.disconnect();
      };
    },
    [carousel, handleScroll, childCount],
  );

  const sentinelRef = useCallback(
    (sentinel: HTMLDivElement | null) => {
      if (
        !progressive ||
        !sentinel ||
        typeof IntersectionObserver === "undefined"
      ) {
        return;
      }
      const io = new IntersectionObserver(
        (entries) => {
          for (const e of entries) {
            if (e.isIntersecting) {
              setVisibleCount((c) => Math.min(c + step, childCount));
            }
          }
        },
        { rootMargin: "600px 0px", threshold: 0 },
      );
      io.observe(sentinel);
      return () => io.disconnect();
    },
    [progressive, childCount, step],
  );

  return (
    <section id={id} className="scroll-mt-32 py-10 sm:py-12 lg:py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <AnimatedSection animation="fadeUpPremium" className="mb-8">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h2 className="mb-2 text-2xl font-bold text-fg sm:text-3xl lg:text-4xl">
                {title}
              </h2>
              {description && (
                <p className="max-w-2xl text-sm leading-relaxed text-muted sm:text-base">
                  {description}
                </p>
              )}
            </div>
          </div>
        </AnimatedSection>

        {!showCarousel && (
          <div className="grid grid-cols-1 gap-5 py-2 sm:grid-cols-2 lg:grid-cols-3 lg:gap-6 xl:grid-cols-4">
            {progressive ? childArray.slice(0, visibleCount) : childArray}
          </div>
        )}

        {showCarousel && (
          <div className="relative pt-4 pb-2">
            <div
              ref={scrollContainerRef}
              className="carousel-scroll -mx-4 flex gap-4 overflow-x-auto px-4 py-8 sm:mx-0 sm:gap-5 sm:px-0"
              style={{
                scrollSnapType: "x mandatory",
                scrollPadding: "0 1rem",
                WebkitOverflowScrolling: "touch",
                scrollbarWidth: "none",
                msOverflowStyle: "none",
              }}
            >
              {childArray.map((ch, i) => (
                <div
                  key={i}
                  className="w-[280px] flex-shrink-0 sm:w-[300px] md:w-[320px] lg:w-[340px]"
                  style={{ scrollSnapAlign: "start" }}
                >
                  {ch}
                </div>
              ))}
            </div>

            {/* Controles de navegación desktop */}
            {showLeftArrow && (
              <button
                type="button"
                onClick={() => scrollBy(-1)}
                aria-label="Desplazar a la izquierda"
                className="absolute top-1/2 -left-5 z-20 hidden h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-border-subtle bg-card text-fg transition-all duration-200 hover:scale-110 hover:border-accent hover:bg-accent-bg hover:text-white focus:ring-2 focus:ring-accent/30 focus:ring-offset-2 focus:outline-none active:scale-95 sm:flex lg:-left-6 lg:h-12 lg:w-12"
              >
                <FiChevronLeft className="h-6 w-6" />
              </button>
            )}
            {showRightArrow && (
              <button
                type="button"
                onClick={() => scrollBy(1)}
                aria-label="Desplazar a la derecha"
                className="absolute top-1/2 -right-5 z-20 hidden h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-border-subtle bg-card text-fg transition-all duration-200 hover:scale-110 hover:border-accent hover:bg-accent-bg hover:text-white focus:ring-2 focus:ring-accent/30 focus:ring-offset-2 focus:outline-none active:scale-95 sm:flex lg:-right-6 lg:h-12 lg:w-12"
              >
                <FiChevronRight className="h-6 w-6" />
              </button>
            )}

            {/* Indicador de posición para mobile - Simplificado */}
            {canScroll && (
              <div className="mt-6 flex justify-center gap-2 sm:hidden">
                <div
                  className={`h-2 w-2 rounded-full transition-all duration-300 ${
                    scrollPosition === 0
                      ? "scale-125 bg-accent-bg"
                      : "bg-divider"
                  }`}
                />
                <div
                  className={`h-2 w-2 rounded-full transition-all duration-300 ${
                    scrollPosition === 1
                      ? "scale-125 bg-accent-bg"
                      : "bg-divider"
                  }`}
                />
                <div
                  className={`h-2 w-2 rounded-full transition-all duration-300 ${
                    scrollPosition === 2
                      ? "scale-125 bg-accent-bg"
                      : "bg-divider"
                  }`}
                />
              </div>
            )}
          </div>
        )}

        {/* Sentinel para carga progresiva */}
        {progressive && !showCarousel && (
          <div ref={sentinelRef} className="mt-6 py-2">
            {/*
              El centinela se queda —lo necesita el IntersectionObserver para
              saber cuándo revelar el siguiente tramo— pero ya no pinta
              tarjetas fantasma dentro. El siguiente tramo aparece, no se
              anuncia.
            */}
          </div>
        )}
      </div>
    </section>
  );
};

export default PackagesSection;
