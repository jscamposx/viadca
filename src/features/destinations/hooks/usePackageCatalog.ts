import { useCallback, useDeferredValue, useMemo } from "react";
import { usePublicPackages } from "@/features/package";
import { useUrlFilterObject, useUrlParam } from "@/shared/hooks/useUrlState";
import {
  aCategoria,
  aOrden,
  contarFiltros,
  contarPorCategoria,
  filtrarPaquetes,
  filtrarPorCategoria,
  indexarPaquete,
  monedasDe,
  normalizarFiltros,
  opcionesDisponibles,
  ordenarPaquetes,
} from "../catalogoPaquetes";

/** Forma de los filtros del panel en la query. */
const ESQUEMA_FILTROS = {
  moneda: "texto",
  tipos: "lista",
  continentes: "lista",
  minPrecio: "numero",
  maxPrecio: "numero",
  minDuracion: "numero",
  maxDuracion: "numero",
} as const;

/**
 * El estado completo de `/paquetes`: datos, búsqueda, categoría, orden y
 * filtros, todo en la URL (regla 2.2) para que la vista se pueda compartir
 * por enlace y siga igual al volver de una ficha.
 *
 * Dos decisiones de rendimiento:
 * - El índice (`indexarPaquete`) depende solo de la respuesta de la API, así
 *   que teclear no lo recalcula.
 * - La búsqueda pasa por `useDeferredValue`: el `<input>` se pinta con la
 *   tecla en curso y el filtrado de la rejilla va un render por detrás, a
 *   prioridad baja. Con un catálogo grande, escribir no se traba.
 */
export const usePackageCatalog = () => {
  const { paquetes, loading, error, refetch } = usePublicPackages();

  const [busqueda, setBusqueda] = useUrlParam("q", "");
  const [categoriaCruda, setCategoria] = useUrlParam("cat", "todos");
  const [ordenCrudo, setOrden] = useUrlParam("orden", "recomendados");
  const [filtrosCrudos, setFiltros] = useUrlFilterObject(ESQUEMA_FILTROS);
  const filtros = useMemo(
    () => normalizarFiltros(filtrosCrudos),
    [filtrosCrudos],
  );

  const categoria = aCategoria(categoriaCruda);
  const orden = aOrden(ordenCrudo);
  const busquedaDiferida = useDeferredValue(busqueda);
  // Los filtros también se difieren, aunque no cambien al teclear: escribir
  // en `q` reescribe la query, y `useUrlFilterObject` devuelve entonces un
  // objeto nuevo con el mismo contenido. Sin diferirlo, ese objeto nuevo
  // rompería el memo en el render urgente y la rejilla se recalcularía en
  // cada tecla a prioridad alta, que es justo lo que se quiere evitar.
  // En el render urgente `useDeferredValue` devuelve el objeto anterior.
  const filtrosDiferidos = useDeferredValue(filtros);

  const indice = useMemo(() => paquetes.map(indexarPaquete), [paquetes]);
  const opciones = useMemo(() => opcionesDisponibles(indice), [indice]);

  const filtrados = useMemo(
    () => filtrarPaquetes(indice, busquedaDiferida, filtrosDiferidos),
    [indice, busquedaDiferida, filtrosDiferidos],
  );
  const cuentas = useMemo(() => contarPorCategoria(filtrados), [filtrados]);
  const resultados = useMemo(
    () => ordenarPaquetes(filtrarPorCategoria(filtrados, categoria), orden),
    [filtrados, categoria, orden],
  );

  const numeroDeFiltros = contarFiltros(filtros);
  /** Ordenar por precio con dos monedas a la vista: hay que explicarlo. */
  const preciosSeparados =
    orden.startsWith("precio") && monedasDe(resultados).length > 1;
  /** Algo recorta la lista. Ordenar no cuenta: siguen siendo todos. */
  const acotado =
    Boolean(busqueda.trim()) || numeroDeFiltros > 0 || categoria !== "todos";
  /** Sin nada puesto: la vista de escaparate, con destacados encima. */
  const explorando = !acotado && orden === "recomendados";

  const destacados = useMemo(() => {
    if (!explorando) return { favoritos: [], ofertas: [] };
    return {
      favoritos: indice.filter((p) => p.favorito),
      ofertas: indice.filter((p) => p.enOferta),
    };
  }, [explorando, indice]);

  const limpiarTodo = useCallback(() => {
    // Las cuatro escrituras van en el mismo tick: `useUrlState` las compone
    // sobre la misma query, así que no se pisan.
    setBusqueda("");
    setCategoria("todos");
    setOrden("recomendados");
    setFiltros({});
  }, [setBusqueda, setCategoria, setOrden, setFiltros]);

  return {
    loading,
    error,
    refetch,
    total: indice.length,
    resultados,
    /** `true` mientras la rejilla todavía refleja una búsqueda anterior. */
    actualizando: busqueda !== busquedaDiferida,
    destacados,
    acotado,
    preciosSeparados,
    cuentas,
    opciones,
    busqueda,
    setBusqueda,
    categoria,
    setCategoria,
    orden,
    setOrden,
    filtros,
    setFiltros,
    numeroDeFiltros,
    limpiarTodo,
  };
};
