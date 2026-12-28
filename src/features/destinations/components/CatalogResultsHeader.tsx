import { FiX } from "react-icons/fi";
import { CATEGORIAS, hayRangoDePrecio } from "../catalogoPaquetes";
import type { Categoria, FiltrosDeCatalogo } from "../catalogoPaquetes";

type Chip = { clave: string; texto: string; quitar: () => void };

const dinero = (n: number) => `$${n.toLocaleString("es-MX")}`;

/**
 * "12 paquetes" y una pastilla por cada cosa que acota la vista.
 *
 * Cada pastilla quita **solo** lo suyo. Antes la única salida de un filtro
 * era reabrir el panel, y un "Limpiar" que lo borraba todo; con la búsqueda,
 * la categoría y seis filtros posibles, no se veía qué estaba recortando la
 * lista.
 *
 * El recuento va en una región `aria-live` educada: un lector de pantalla
 * oye "4 paquetes" al teclear, sin que le roben el foco.
 */
const CatalogResultsHeader = ({
  total,
  titulo,
  busqueda,
  onBusqueda,
  categoria,
  onCategoria,
  filtros,
  onFiltros,
  onLimpiarTodo,
  preciosSeparados = false,
}: {
  total: number;
  titulo: string;
  busqueda: string;
  onBusqueda: (v: string) => void;
  categoria: Categoria;
  onCategoria: (v: Categoria) => void;
  filtros: FiltrosDeCatalogo;
  onFiltros: (f: FiltrosDeCatalogo) => void;
  onLimpiarTodo: () => void;
  preciosSeparados?: boolean;
}) => {
  const sin = (parche: FiltrosDeCatalogo) => () =>
    onFiltros({ ...filtros, ...parche });
  // Al quitar el último límite del rango se va también su moneda.
  const sinPrecio = (parche: FiltrosDeCatalogo) => () => {
    const resto = { ...filtros, ...parche };
    onFiltros(
      hayRangoDePrecio(resto) ? resto : { ...resto, moneda: undefined },
    );
  };
  const moneda = filtros.moneda ?? "";
  const chips: Chip[] = [];

  if (busqueda.trim()) {
    chips.push({
      clave: "q",
      texto: `“${busqueda.trim()}”`,
      quitar: () => onBusqueda(""),
    });
  }
  if (categoria !== "todos") {
    const etiqueta =
      CATEGORIAS.find((c) => c.value === categoria)?.label ?? categoria;
    chips.push({
      clave: "cat",
      texto: etiqueta,
      quitar: () => onCategoria("todos"),
    });
  }
  if (filtros.moneda && !hayRangoDePrecio(filtros)) {
    chips.push({
      clave: "moneda",
      texto: `Precios en ${moneda}`,
      quitar: sin({ moneda: undefined }),
    });
  }
  if (filtros.minPrecio !== undefined) {
    chips.push({
      clave: "minP",
      texto: `Desde ${dinero(filtros.minPrecio)} ${moneda}`,
      quitar: sinPrecio({ minPrecio: undefined }),
    });
  }
  if (filtros.maxPrecio !== undefined) {
    chips.push({
      clave: "maxP",
      texto: `Hasta ${dinero(filtros.maxPrecio)} ${moneda}`,
      quitar: sinPrecio({ maxPrecio: undefined }),
    });
  }
  if (filtros.minDuracion !== undefined) {
    chips.push({
      clave: "minD",
      texto: `${filtros.minDuracion}+ días`,
      quitar: sin({ minDuracion: undefined }),
    });
  }
  if (filtros.maxDuracion !== undefined) {
    chips.push({
      clave: "maxD",
      texto: `Hasta ${filtros.maxDuracion} días`,
      quitar: sin({ maxDuracion: undefined }),
    });
  }
  for (const t of filtros.tipos ?? []) {
    chips.push({
      clave: `t-${t}`,
      texto: t,
      quitar: sin({ tipos: filtros.tipos?.filter((x) => x !== t) }),
    });
  }
  for (const c of filtros.continentes ?? []) {
    chips.push({
      clave: `c-${c}`,
      texto: c,
      quitar: sin({ continentes: filtros.continentes?.filter((x) => x !== c) }),
    });
  }

  return (
    <div className="mb-6 space-y-3 text-center">
      <div className="flex flex-col items-center gap-1">
        <h2
          id="todos"
          className="scroll-mt-40 text-xl font-bold text-fg sm:text-2xl"
        >
          {titulo}
        </h2>
        <p
          className="shrink-0 text-sm text-muted tabular-nums"
          aria-live="polite"
        >
          {total} {total === 1 ? "paquete" : "paquetes"}
        </p>
      </div>

      {preciosSeparados && (
        <p className="text-sm text-muted">
          Ordenados por moneda: primero los precios en MXN, luego los de USD.
        </p>
      )}

      {chips.length > 0 && (
        <ul
          className="flex flex-wrap items-center justify-center gap-2"
          aria-label="Filtros activos"
        >
          {chips.map((chip) => (
            <li key={chip.clave}>
              <button
                type="button"
                onClick={chip.quitar}
                aria-label={`Quitar ${chip.texto}`}
                className="inline-flex h-7 items-center gap-1 rounded-full border border-accent/25 bg-accent/10 pr-2 pl-3 text-xs font-medium text-accent transition-colors hover:bg-accent/20 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
              >
                {chip.texto}
                <FiX className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </li>
          ))}
          {chips.length > 1 && (
            <li>
              <button
                type="button"
                onClick={onLimpiarTodo}
                className="h-7 px-2 text-xs font-semibold text-muted underline-offset-2 hover:text-fg hover:underline"
              >
                Limpiar todo
              </button>
            </li>
          )}
        </ul>
      )}
    </div>
  );
};

export default CatalogResultsHeader;
