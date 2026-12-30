import { useEffect, useState, type RefObject } from "react";

import { animacionesAsentadas } from "@/shared/utils/animacionesAsentadas";

/**
 * Mantiene un nodo montado mientras se anima su salida.
 *
 * El problema es el de siempre con `{abierto && <div/>}`: la entrada se ve y
 * la salida no, porque el nodo desaparece del DOM en el mismo tick en que la
 * bandera se vuelve falsa.
 *
 * Devuelve `montado` —si hay que pintar— y `cerrando` —si toca la clase de
 * salida—. El consumidor hace:
 *
 *     {montado && <div className={cn("...", cerrando ? "animate-ventana-sale" : "animate-ventana-entra")} />}
 *
 * **Hay que leer `getAnimations()` con la clase de salida ya en el DOM.** Sin ella
 * la lista trae la animacion de **entrada** —sigue ahi porque va con `both`—, que
 * ya acabo: la espera cumple en 0 ms y la salida no se ve nunca. Aqui el orden lo
 * da el ciclo de React: `cerrando` se deriva del render (`montado && !abierto`) y
 * las mutaciones se aplican antes que los efectos.
 */
export default function useCierreAnimado(
  abierto: boolean,
  nodoRef: RefObject<HTMLElement | null>,
) {
  const [montado, setMontado] = useState(abierto);
  if (abierto && !montado) {
    setMontado(true);
  }

  useEffect(() => {
    if (abierto || !montado) return;

    const nodo = nodoRef.current;
    if (!nodo) {
      setMontado(false);
      return;
    }

    let vigente = true;
    void animacionesAsentadas(nodo).then(() => {
      if (vigente) setMontado(false);
    });
    return () => {
      vigente = false;
    };
  }, [abierto, montado, nodoRef]);

  return { montado, cerrando: montado && !abierto };
}
