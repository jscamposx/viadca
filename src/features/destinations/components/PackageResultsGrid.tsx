import { useCallback, useState } from "react";
import { cn } from "@/shared/utils/cn";
import type { PaqueteIndexado } from "../catalogoPaquetes";
import PackageCatalogCard from "./PackageCatalogCard";

const TRAMO = 12;
/** Las que caben en la primera pantalla a 4 columnas: su imagen no espera. */
const CON_PRIORIDAD = 4;

/**
 * La rejilla de resultados, revelada por tramos.
 *
 * Pinta 12 tarjetas y un centinela; cuando el centinela se acerca a 600 px
 * del viewport, pinta 12 más. Con un catálogo grande el primer render no
 * monta cientos de tarjetas que nadie ha visto.
 *
 * El contador vuelve a 12 cuando cambia la lista (`resultados` es una
 * referencia nueva al filtrar u ordenar): sin eso, una búsqueda que deja 3
 * resultados y luego se borra pintaría el catálogo entero de golpe.
 */
const PackageResultsGrid = ({
  resultados,
  atenuada = false,
}: {
  resultados: PaqueteIndexado[];
  /** Mientras la búsqueda diferida no ha alcanzado al `<input>`. */
  atenuada?: boolean;
}) => {
  const [visibles, setVisibles] = useState(TRAMO);
  const [lista, setLista] = useState(resultados);
  if (lista !== resultados) {
    setLista(resultados);
    setVisibles(TRAMO);
  }

  const total = resultados.length;
  const quedan = visibles < total;

  const centinela = useCallback(
    (nodo: HTMLDivElement | null) => {
      if (!nodo || typeof IntersectionObserver === "undefined") return;
      const io = new IntersectionObserver(
        (entradas) => {
          if (entradas.some((e) => e.isIntersecting)) {
            setVisibles((v) => Math.min(v + TRAMO, total));
          }
        },
        { rootMargin: "600px 0px" },
      );
      io.observe(nodo);
      return () => io.disconnect();
    },
    [total],
  );

  return (
    <>
      <ul
        className={cn(
          "grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5 lg:grid-cols-3 xl:grid-cols-4",
          "transition-opacity duration-150",
          atenuada && "opacity-60",
        )}
      >
        {resultados.slice(0, visibles).map((item, i) => (
          <li key={item.clave} className="min-w-0">
            <PackageCatalogCard item={item} prioridad={i < CON_PRIORIDAD} />
          </li>
        ))}
      </ul>
      {quedan && <div ref={centinela} className="h-px" aria-hidden="true" />}
    </>
  );
};

export default PackageResultsGrid;
