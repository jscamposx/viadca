import { useCallback, useRef, useState } from "react";
import { FiChevronLeft, FiChevronRight } from "react-icons/fi";
import Button from "@/shared/components/ui/Button";
import { useFilaRecordada } from "@/shared/hooks/useRecordado";
import { comportamientoDeScroll } from "@/shared/utils/viewTransition";
import type { PaqueteIndexado } from "../catalogoPaquetes";
import PackageCatalogCard from "./PackageCatalogCard";

/**
 * Fila deslizable de destacados (favoritos, ofertas).
 *
 * Es scroll nativo con `scroll-snap`: el dedo, la rueda y el trackpad
 * funcionan sin JavaScript. Las flechas solo existen a partir de `sm` y solo
 * cuando hay hacia dónde ir; el estado se recalcula en `scroll` (pasivo) y
 * cuando la caja cambia de tamaño.
 *
 * Si caben todas van centradas bajo su título. Es `safe` porque el centrado
 * normal, cuando no caben, deja las primeras fuera del alcance del scroll.
 */
const PackageCarousel = ({
  items,
  etiqueta,
}: {
  items: PaqueteIndexado[];
  /** Nombre accesible de la región: "Favoritos". */
  etiqueta: string;
}) => {
  const filaRef = useRef<HTMLUListElement | null>(null);
  useFilaRecordada(filaRef, etiqueta);
  const [bordes, setBordes] = useState({ inicio: true, fin: true });

  const medir = useCallback(() => {
    const el = filaRef.current;
    if (!el) return;
    const inicio = el.scrollLeft <= 4;
    const fin = el.scrollLeft + el.clientWidth >= el.scrollWidth - 4;
    setBordes((b) =>
      b.inicio === inicio && b.fin === fin ? b : { inicio, fin },
    );
  }, []);

  const fila = useCallback(
    (el: HTMLUListElement | null) => {
      filaRef.current = el;
      if (!el) return;
      medir();
      el.addEventListener("scroll", medir, { passive: true });
      const ro =
        typeof ResizeObserver !== "undefined"
          ? new ResizeObserver(medir)
          : null;
      ro?.observe(el);
      return () => {
        el.removeEventListener("scroll", medir);
        ro?.disconnect();
      };
    },
    [medir],
  );

  const desplazar = (sentido: -1 | 1) => {
    const el = filaRef.current;
    if (!el) return;
    el.scrollBy({
      left: el.clientWidth * 0.85 * sentido,
      behavior: comportamientoDeScroll(),
    });
  };

  return (
    <div className="relative" role="region" aria-label={etiqueta}>
      <ul
        ref={fila}
        className="scrollbar-hide -mx-4 flex snap-x snap-mandatory scroll-px-4 justify-center-safe gap-4 overflow-x-auto overscroll-x-contain px-4 pb-1 sm:mx-0 sm:scroll-px-0 sm:px-0"
      >
        {items.map((item) => (
          <li
            key={item.clave}
            className="w-[78%] max-w-[300px] shrink-0 snap-start sm:w-[300px]"
          >
            <PackageCatalogCard item={item} />
          </li>
        ))}
      </ul>

      {!bordes.inicio && (
        <Button
          variant="default"
          size="icon"
          pill
          onClick={() => desplazar(-1)}
          aria-label={`${etiqueta}: anteriores`}
          className="absolute top-1/3 -left-4 z-10 hidden bg-view sm:inline-flex"
        >
          <FiChevronLeft className="h-5 w-5" aria-hidden="true" />
        </Button>
      )}
      {!bordes.fin && (
        <Button
          variant="default"
          size="icon"
          pill
          onClick={() => desplazar(1)}
          aria-label={`${etiqueta}: siguientes`}
          className="absolute top-1/3 -right-4 z-10 hidden bg-view sm:inline-flex"
        >
          <FiChevronRight className="h-5 w-5" aria-hidden="true" />
        </Button>
      )}
    </div>
  );
};

export default PackageCarousel;
