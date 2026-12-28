import { useCallback, useDeferredValue, useMemo } from "react";
import { useSearchParams } from "react-router-dom";

/**
 * Estado que vive en la URL en vez de en useState (regla 2.2).
 *
 * Importa porque un filtro en `useState` no sobrevive a una recarga, se
 * pierde al ir a una ficha y volver, y la vista no se puede compartir con un
 * enlace. Eso último es lo que más se nota en un buscador de viajes.
 *
 * Se escribe con `replace`: filtrar no deja una entrada en el historial por
 * cada letra, y "atrás" sale de la página en vez de deshacer el filtro.
 *
 * Lo que NO va aquí: los diálogos de confirmación. Poner "¿estás seguro?"
 * en la query hace que recargar reabra un diálogo destructivo (excepción 2
 * de CLAUDE.md).
 */

type Primitivo = string | number | boolean;

/**
 * La página de una lista. Cambiar un filtro devuelve a la primera: si no, te
 * quedas en la 7 de un resultado que ahora tiene 2.
 *
 * Con `conservaPagina`, no. Es para lo que filtra u ordena en el cliente, que
 * solo mira la página que ya está cargada: en la 1 no está lo que se veía.
 */
const PAGINA = "page";

/**
 * El valor por defecto fija el tipo del parámetro, pero no debe fijar su
 * literal: `useUrlParam("q", "")` tiene que aceptar cualquier cadena en el
 * setter, no solo `""`.
 */
type Ensanchado<T> = T extends string
  ? string
  : T extends number
    ? number
    : T extends boolean
      ? boolean
      : T;

/**
 * Escrituras encadenadas dentro del mismo manejador.
 *
 * `setSearchParams` no es un `setState`: por dentro llama a `navigate`, y
 * la función que se le pasa recibe los parámetros **del render actual**,
 * no los de la escritura anterior. Así que
 *
 *     limpiar() { setBusqueda(""); setEstado(""); setMayorista(""); }
 *
 * dejaba solo la última: las dos primeras partían de la misma base y la
 * tercera las sobrescribía. En la práctica "Limpiar filtros" no limpiaba
 * y los botones de filtro rápido perdían la mitad de lo que ponían.
 *
 * El acumulador compone todas las escrituras de un mismo tick sobre la
 * misma `URLSearchParams` y se vacía en el siguiente microtask, que es
 * justo el final del manejador.
 */
let acumulado: URLSearchParams | null = null;

const componer = (
  actuales: URLSearchParams,
  aplicar: (q: URLSearchParams) => void,
): URLSearchParams => {
  if (!acumulado) {
    acumulado = new URLSearchParams(actuales);
    queueMicrotask(() => {
      acumulado = null;
    });
  }
  aplicar(acumulado);
  return new URLSearchParams(acumulado);
};

/** Un valor suelto en la query, con su valor por defecto fuera de la URL. */
export function useUrlParam<T extends Primitivo>(
  clave: string,
  porDefecto: T,
  { conservaPagina = false }: { conservaPagina?: boolean } = {},
): [Ensanchado<T>, (valor: Ensanchado<T>) => void] {
  const [params, setParams] = useSearchParams();

  const valor = useMemo(() => {
    const crudo = params.get(clave);
    if (crudo === null) return porDefecto as Ensanchado<T>;
    if (typeof porDefecto === "number") {
      const n = Number(crudo);
      return (Number.isFinite(n) ? n : porDefecto) as Ensanchado<T>;
    }
    if (typeof porDefecto === "boolean") {
      return (crudo === "true") as Ensanchado<T>;
    }
    return crudo as Ensanchado<T>;
  }, [params, clave, porDefecto]);

  const asignar = useCallback(
    (nuevo: Ensanchado<T>) => {
      const siguiente = componer(params, (q) => {
        // El valor por defecto no se escribe: mantiene la URL limpia y
        // evita dos direcciones distintas para la misma vista.
        if (nuevo === porDefecto || nuevo === "" || nuevo === null) {
          q.delete(clave);
        } else {
          q.set(clave, String(nuevo));
        }
        if (clave !== PAGINA && !conservaPagina) q.delete(PAGINA);
      });
      setParams(siguiente, { replace: true });
    },
    [params, setParams, clave, porDefecto, conservaPagina],
  );

  return [valor, asignar];
}

/** Lo que recibe un hook que pagina cuando la página se la llevan por fuera. */
export type PaginaControlada = {
  page: number;
  onPageChange: (pagina: number) => void;
};

/** La página de una lista, en la URL: al volver a la lista se sigue en ella. */
export function useUrlPage(): PaginaControlada {
  const [enUrl, onPageChange] = useUrlParam(PAGINA, 1);
  // En una dirección se puede escribir cualquier cosa.
  const page = Math.max(1, Math.trunc(enUrl));
  // Diferida como la búsqueda, que cambia con ella: si no, al buscar desde la
  // 3 se pediría antes la 1 de lo que había.
  return { page: useDeferredValue(page), onPageChange };
}

/**
 * Una bolsa de filtros en la query. Devuelve solo los que están puestos,
 * así que `Object.keys(filtros).length` ya dice si hay alguno activo.
 */
export function useUrlFilters(claves: readonly string[]) {
  const [params, setParams] = useSearchParams();

  const filtros = useMemo(() => {
    const out: Record<string, string> = {};
    for (const k of claves) {
      const v = params.get(k);
      if (v) out[k] = v;
    }
    return out;
  }, [params, claves]);

  const asignarFiltro = useCallback(
    (clave: string, valor: string | null | undefined) => {
      const siguiente = componer(params, (q) => {
        if (!valor) q.delete(clave);
        else q.set(clave, valor);
        q.delete(PAGINA);
      });
      setParams(siguiente, { replace: true });
    },
    [params, setParams],
  );

  const limpiarFiltros = useCallback(() => {
    const siguiente = componer(params, (q) => {
      for (const k of claves) q.delete(k);
      q.delete(PAGINA);
    });
    setParams(siguiente, { replace: true });
  }, [params, setParams, claves]);

  return {
    filtros,
    asignarFiltro,
    limpiarFiltros,
    hayFiltros: Object.keys(filtros).length > 0,
    numeroDeFiltros: Object.keys(filtros).length,
  };
}

/**
 * Un objeto de filtros con arrays y números, serializado en la query.
 *
 * Los arrays van separados por comas (`tipos=playa,crucero`) en vez de
 * repetir la clave: es más corto de leer y de pegar, que es de lo que
 * trata tener esto en la URL.
 */
export type EsquemaFiltro = Record<string, "texto" | "numero" | "lista">;

/** Lo que cada tipo del esquema produce al leerse de la query. */
type ValorDeFiltro<T> = T extends "lista"
  ? string[]
  : T extends "numero"
    ? number
    : string;

/**
 * Los filtros leidos, con el tipo que dice el esquema clave por clave.
 *
 * Todas son opcionales: un filtro que no esta en la query no esta en el
 * objeto, que es lo que hace que `Object.keys(filtros).length` sirva de
 * "hay filtros".
 */
export type FiltrosDe<T extends EsquemaFiltro> = {
  [K in keyof T]?: ValorDeFiltro<T[K]>;
};

export function useUrlFilterObject<T extends EsquemaFiltro>(esquema: T) {
  const [params, setParams] = useSearchParams();

  const valores = useMemo(() => {
    const out: Record<string, string | number | string[]> = {};
    for (const [clave, tipo] of Object.entries(esquema)) {
      const crudo = params.get(clave);
      if (!crudo) continue;
      if (tipo === "lista") out[clave] = crudo.split(",").filter(Boolean);
      else if (tipo === "numero") {
        const n = Number(crudo);
        if (Number.isFinite(n)) out[clave] = n;
      } else out[clave] = crudo;
    }
    return out as FiltrosDe<T>;
  }, [params, esquema]);

  const asignar = useCallback(
    (siguientes: Partial<Record<keyof T, unknown>>) => {
      const resultado = componer(params, (q) => {
        for (const clave of Object.keys(esquema) as (keyof T)[]) {
          const v = siguientes[clave];
          const vacio =
            v == null || v === "" || (Array.isArray(v) && v.length === 0);
          if (vacio) q.delete(String(clave));
          else q.set(String(clave), Array.isArray(v) ? v.join(",") : String(v));
        }
        q.delete(PAGINA);
      });
      setParams(resultado, { replace: true });
    },
    [params, setParams, esquema],
  );

  return [valores, asignar] as const;
}
