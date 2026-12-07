import { useCallback, useMemo } from "react";
import { useSearchParams } from "react-router-dom";

/**
 * Estado que vive en la URL en vez de en useState (regla 2.2).
 *
 * Importa porque un filtro en `useState` no sobrevive a una recarga, el
 * botón de atrás no lo deshace y la vista no se puede compartir con un
 * enlace. Eso último es lo que más se nota en un buscador de viajes.
 *
 * Lo que NO va aquí: los diálogos de confirmación. Poner "¿estás seguro?"
 * en la query hace que recargar reabra un diálogo destructivo (excepción 2
 * de CLAUDE.md).
 */

type Primitivo = string | number | boolean;

/** Un valor suelto en la query, con su valor por defecto fuera de la URL. */
export function useUrlParam<T extends Primitivo>(
  clave: string,
  porDefecto: T,
): [T, (valor: T) => void] {
  const [params, setParams] = useSearchParams();

  const valor = useMemo(() => {
    const crudo = params.get(clave);
    if (crudo === null) return porDefecto;
    if (typeof porDefecto === "number") {
      const n = Number(crudo);
      return (Number.isFinite(n) ? n : porDefecto) as T;
    }
    if (typeof porDefecto === "boolean") return (crudo === "true") as T;
    return crudo as T;
  }, [params, clave, porDefecto]);

  const asignar = useCallback(
    (nuevo: T) => {
      setParams(
        (prev) => {
          const siguiente = new URLSearchParams(prev);
          // El valor por defecto no se escribe: mantiene la URL limpia y
          // evita dos direcciones distintas para la misma vista.
          if (nuevo === porDefecto || nuevo === "" || nuevo === null) {
            siguiente.delete(clave);
          } else {
            siguiente.set(clave, String(nuevo));
          }
          return siguiente;
        },
        { replace: true },
      );
    },
    [setParams, clave, porDefecto],
  );

  return [valor, asignar];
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
      setParams(
        (prev) => {
          const siguiente = new URLSearchParams(prev);
          if (!valor) siguiente.delete(clave);
          else siguiente.set(clave, valor);
          // Cambiar un filtro siempre devuelve a la primera página: si no,
          // te quedas en la 7 de un resultado que ahora tiene 2.
          siguiente.delete("page");
          return siguiente;
        },
        { replace: true },
      );
    },
    [setParams],
  );

  const limpiarFiltros = useCallback(() => {
    setParams(
      (prev) => {
        const siguiente = new URLSearchParams(prev);
        for (const k of claves) siguiente.delete(k);
        siguiente.delete("page");
        return siguiente;
      },
      { replace: true },
    );
  }, [setParams, claves]);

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
    return out;
  }, [params, esquema]);

  const asignar = useCallback(
    (siguientes: Record<string, unknown>) => {
      setParams(
        (prev) => {
          const q = new URLSearchParams(prev);
          for (const clave of Object.keys(esquema)) {
            const v = siguientes[clave];
            const vacio =
              v == null || v === "" || (Array.isArray(v) && v.length === 0);
            if (vacio) q.delete(clave);
            else q.set(clave, Array.isArray(v) ? v.join(",") : String(v));
          }
          q.delete("page");
          return q;
        },
        { replace: true },
      );
    },
    [setParams, esquema],
  );

  return [valores, asignar] as const;
}
