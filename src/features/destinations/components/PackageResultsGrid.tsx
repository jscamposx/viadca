import { useCallback, useState } from "react";
import { useRecordado } from "@/shared/hooks/useRecordado";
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
 * monta cientos de tarjetas que nadie ha visto. Al volver a la página salen de
 * una vez las que ya se habían revelado, para que quepa el scroll de antes.
 *
 * El contador vuelve a 12 cuando cambia la lista (`resultados` es una
 * referencia nueva al filtrar u ordenar): sin eso, una búsqueda que deja 3
 * resultados y luego se borra pintaría el catálogo entero de golpe.
 *
 * Es `flex` y no `grid` para que la fila que no se llena quede centrada, como
 * los títulos: con dos resultados, una rejilla los deja a la izquierda. El
 * hueco va como relleno de cada celda para que cuatro cuartos sumen el ancho
 * justo y no salte ninguna por un redondeo.
 */
const PackageResultsGrid = ({
  resultados,
  atenuada = false,
}: {
  resultados: PaqueteIndexado[];
  /** Mientras la búsqueda diferida no ha alcanzado al `<input>`. */
  atenuada?: boolean;
}) => {
  const [visibles, setVisibles] = useRecordado("tarjetas", TRAMO);
  const [lista, setLista] = useState(resultados);
  if (lista !== resultados) {
    setLista(resultados);
    setVisibles(TRAMO);
  }

  const quedan = visibles < resultados.length;

  // Cambia en cada tramo a propósito: un observador solo avisa cuando la
  // intersección **cambia**, y si tras un tramo el centinela sigue a la vista,
  // el mismo ya no diría nada.
  const centinela = useCallback(
    (nodo: HTMLDivElement | null) => {
      if (!nodo || typeof IntersectionObserver === "undefined") return;
      const io = new IntersectionObserver(
        (entradas) => {
          if (entradas.some((e) => e.isIntersecting)) {
            setVisibles(visibles + TRAMO);
          }
        },
        { rootMargin: "600px 0px" },
      );
      io.observe(nodo);
      return () => io.disconnect();
    },
    [visibles, setVisibles],
  );

  return (
    <>
      <ul
        className={cn(
          "-mx-2 flex flex-wrap justify-center gap-y-4 sm:-mx-2.5 sm:gap-y-5",
          "transition-opacity duration-150",
          atenuada && "opacity-60",
        )}
      >
        {resultados.slice(0, visibles).map((item, i) => (
          <li
            key={item.clave}
            className="w-full px-2 sm:w-1/2 sm:px-2.5 lg:w-1/3 xl:w-1/4"
          >
            <PackageCatalogCard item={item} prioridad={i < CON_PRIORIDAD} />
          </li>
        ))}
      </ul>
      {quedan && <div ref={centinela} className="h-px" aria-hidden="true" />}
    </>
  );
};

export default PackageResultsGrid;
