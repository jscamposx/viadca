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
 * **Por que aqui no hace falta `flushSync`**, que `LightboxModal` si necesita:
 * alli el cierre lo dispara un manejador que lee `getAnimations()` en la misma
 * vuelta, antes de que React haya pintado la clase de salida. Aqui `cerrando`
 * se deriva del render (`montado && !abierto`), asi que cuando el efecto corre
 * el DOM **ya** lleva la clase puesta — React aplica las mutaciones antes de
 * los efectos. El orden lo garantiza el ciclo, no una llamada explicita.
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
