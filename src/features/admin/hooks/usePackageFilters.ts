import { useCallback, useDeferredValue, useEffect, useMemo } from "react";
import { useUrlParam } from "@/shared/hooks/useUrlState";
import type { Mayorista, Paquete } from "@/shared/api/schemas";
import type { FiltrosDePaquete } from "@/features/package";

/** Los cuatro campos por los que se puede ordenar la lista del panel. */
export const CAMPOS_ORDENABLES = [
  "titulo",
  "precio_total",
  "fecha_inicio",
  "activo",
] as const;

export type CampoOrdenable = (typeof CAMPOS_ORDENABLES)[number];
export type SentidoOrden = "ASC" | "DESC";

export interface Orden {
  campo: CampoOrdenable | null;
  sentido: SentidoOrden | null;
}

const SIN_ORDEN: Orden = { campo: null, sentido: null };

interface Opciones {
  paquetes: Paquete[] | null | undefined;
  mayoristas: Mayorista[] | null | undefined;
  /** Búsqueda global del backend. */
  setSearch: (valor: string) => void;
  /** Filtros que viajan al backend. */
  setFilters: (filtros?: FiltrosDePaquete | null) => void;
}

/**
 * Filtros, búsqueda y ordenamiento de `/admin/paquetes`, todo en la URL
 * (regla 2.2) y con la lista visible derivada en el render (regla 2.5).
 *
 * Tres cosas que no son obvias y vale la pena no deshacer:
 *
 * 1. **Un solo modelo de orden.** Antes había dos: un menú escribía
 *    `{sortBy, sortOrder}` (orden del backend) y otro `{key, direction}`
 *    (orden local) sobre el *mismo* estado, así que usar uno apagaba el
 *    otro en silencio. Gana el del backend: ordenar en el cliente solo
 *    reordena la página que tienes cargada, que con paginación es
 *    directamente incorrecto.
 * 2. **El precio se filtra en el cliente** porque el backend no lo
 *    soporta. Ojo con la consecuencia: filtra sobre lo que haya llegado.
 *    `getPaquetes` manda `noPagination=true` en cuanto hay *cualquier*
 *    otro filtro activo, así que con uno puesto el precio filtra sobre
 *    todo el conjunto, y sin ninguno solo sobre la página visible.
 * 3. **El mayorista viaja por nombre, no por id.** El `<select>` guarda
 *    el id —que es lo estable— y aquí se traduce, porque es lo que el
 *    backend espera.
 */
export function usePackageFilters({
  paquetes,
  mayoristas,
  setSearch,
  setFilters,
}: Opciones) {
  const [busqueda, setBusqueda] = useUrlParam<string>("q", "");
  const [estado, setEstado] = useUrlParam<string>("estado", "");
  const [mayorista, setMayorista] = useUrlParam<string>("mayorista", "");
  const [tipoProducto, setTipoProducto] = useUrlParam<string>("producto", "");
  const [soloFavoritos, setSoloFavoritos] = useUrlParam("favoritos", false);
  const [precioMin, setPrecioMin] = useUrlParam<string>("precioMin", "");
  const [precioMax, setPrecioMax] = useUrlParam<string>("precioMax", "");
  const [campoOrden, setCampoOrden] = useUrlParam<string>("orden", "");
  const [sentidoOrden, setSentidoOrden] = useUrlParam<string>("sentido", "");

  const orden = useMemo<Orden>(() => {
    const campo = CAMPOS_ORDENABLES.find((c) => c === campoOrden) ?? null;
    if (!campo) return SIN_ORDEN;
    return { campo, sentido: sentidoOrden === "DESC" ? "DESC" : "ASC" };
  }, [campoOrden, sentidoOrden]);

  /** Ciclo de un campo: sin orden -> ASC -> DESC -> sin orden. */
  const alternarOrden = useCallback(
    (campo: CampoOrdenable) => {
      if (orden.campo !== campo) {
        setCampoOrden(campo);
        setSentidoOrden("ASC");
        return;
      }
      if (orden.sentido === "ASC") {
        setSentidoOrden("DESC");
        return;
      }
      setCampoOrden("");
      setSentidoOrden("");
    },
    [orden, setCampoOrden, setSentidoOrden],
  );

  // Escribir en cada tecla dispararía una petición por letra.
  const busquedaDiferida = useDeferredValue(busqueda);
  useEffect(() => {
    setSearch(busquedaDiferida || "");
  }, [busquedaDiferida, setSearch]);

  /** Tipos de producto que existen de verdad, según los mayoristas. */
  const tiposDeProducto = useMemo(
    () =>
      [...new Set((mayoristas ?? []).map((m) => m.tipo_producto))].filter(
        (t): t is string => Boolean(t),
      ),
    [mayoristas],
  );

  const nombreDeMayorista = useMemo(() => {
    if (!mayorista) return "";
    return (
      (mayoristas ?? []).find((m) => String(m.id) === mayorista)?.nombre ?? ""
    );
  }, [mayorista, mayoristas]);

  useEffect(() => {
    const filtros: FiltrosDePaquete = {};
    if (estado) filtros.activo = estado === "activo";
    if (soloFavoritos) filtros.favorito = true;
    if (nombreDeMayorista) filtros.mayorista = nombreDeMayorista;
    if (tipoProducto) filtros.tipoProducto = tipoProducto;
    if (orden.campo && orden.sentido) {
      filtros.sortBy = orden.campo;
      filtros.sortOrder = orden.sentido;
    }
    setFilters(filtros);
  }, [
    estado,
    soloFavoritos,
    nombreDeMayorista,
    tipoProducto,
    orden,
    setFilters,
  ]);

  /** La lista que se pinta: derivada, nunca guardada en estado. */
  const paquetesVisibles = useMemo(() => {
    if (!Array.isArray(paquetes)) return [];
    if (!precioMin && !precioMax) return paquetes;

    const minimo = precioMin ? Number.parseFloat(precioMin) : 0;
    const maximo = precioMax ? Number.parseFloat(precioMax) : Number.MAX_VALUE;

    return paquetes.filter((p) => {
      const precio = Number.parseFloat(String(p.precio_total));
      return Number.isFinite(precio) && precio >= minimo && precio <= maximo;
    });
  }, [paquetes, precioMin, precioMax]);

  const limpiar = useCallback(() => {
    setBusqueda("");
    setEstado("");
    setMayorista("");
    setTipoProducto("");
    setSoloFavoritos(false);
    setPrecioMin("");
    setPrecioMax("");
    setCampoOrden("");
    setSentidoOrden("");
    setSearch("");
  }, [
    setBusqueda,
    setEstado,
    setMayorista,
    setTipoProducto,
    setSoloFavoritos,
    setPrecioMin,
    setPrecioMax,
    setCampoOrden,
    setSentidoOrden,
    setSearch,
  ]);

  const hayFiltros = Boolean(
    busqueda ||
      estado ||
      mayorista ||
      tipoProducto ||
      soloFavoritos ||
      precioMin ||
      precioMax,
  );

  return {
    busqueda,
    setBusqueda,
    estado,
    setEstado,
    mayorista,
    setMayorista,
    tipoProducto,
    setTipoProducto,
    soloFavoritos,
    setSoloFavoritos,
    precioMin,
    setPrecioMin,
    precioMax,
    setPrecioMax,
    orden,
    alternarOrden,
    tiposDeProducto,
    paquetesVisibles,
    limpiar,
    hayFiltros,
  };
}
