import {
  createContext,
  useContext,
  useEffect,
  useLayoutEffect,
  useState,
} from "react";
import type { RefObject } from "react";

/** Cómo se dejó una página: lo desplegado y lo deslizado, cada cosa por su nombre. */
export type Recuerdos = Record<string, unknown>;

/**
 * Los de la página que se ve. Hay uno por entrada del historial y lo pone la
 * app, que es quien sabe en cuál está. Sin él, no se recuerda nada.
 */
export const RecuerdosContext = createContext<Recuerdos | undefined>(undefined);

/**
 * Un `useState` que, al volver a la página, sigue como se dejó.
 *
 * Volver monta la página de cero. Si lo que se había desplegado sale recogido,
 * la página mide menos y la posición guardada cae en otro sitio. `nombre` tiene
 * que ser único en la página, y el valor, caber en un JSON.
 */
export const useRecordado = <T>(nombre: string, inicial: T) => {
  const recuerdos = useContext(RecuerdosContext);
  const leer = () => {
    const guardado = recuerdos?.[nombre];
    return typeof guardado === typeof inicial ? (guardado as T) : inicial;
  };
  const [valor, setValor] = useState<T>(leer);

  // El historial también salta de una visita a otra de la misma página, y ahí no
  // se monta de nuevo: sin leer otra vez, la de antes salía con lo de esta.
  const [leidos, setLeidos] = useState(recuerdos);
  if (leidos !== recuerdos) {
    setLeidos(recuerdos);
    setValor(leer);
  }

  useEffect(() => {
    if (recuerdos) recuerdos[nombre] = valor;
  }, [recuerdos, nombre, valor]);

  return [valor, setValor] as const;
};

/** Lo mismo para una fila que se desliza a lo ancho: vuelve a su tarjeta. */
export const useFilaRecordada = (
  fila: RefObject<HTMLElement | null>,
  nombre: string,
) => {
  const recuerdos = useContext(RecuerdosContext);

  // De layout, porque su limpieza corre con la fila aún en el documento: fuera
  // de él, `scrollLeft` ya es 0.
  useLayoutEffect(() => {
    const el = fila.current;
    if (!el || !recuerdos) return;
    const guardado = recuerdos[nombre];
    // También el principio: al saltar entre dos visitas de la misma página, la fila
    // no se monta de nuevo y sigue donde la dejó la otra.
    const left = typeof guardado === "number" ? guardado : 0;
    if (left !== el.scrollLeft) el.scrollTo({ left, behavior: "instant" });
    return () => {
      recuerdos[nombre] = el.scrollLeft;
    };
  }, [fila, nombre, recuerdos]);
};
