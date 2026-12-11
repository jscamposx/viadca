import { useCallback, useEffect, useRef } from "react";

/**
 * Despliega un menu al apuntarlo, como en "Casa Inteligente".
 *
 * Tres cosas que no son obvias y que son la diferencia entre que esto se
 * sienta bien o se sienta roto:
 *
 * 1. **El cierre va con retraso y la apertura no.** Entre el boton y el
 *    popover hay un hueco —el `mt-2` del margen—, asi que al bajar el puntero
 *    se sale del elemento un instante. Sin retraso, el menu se cierra justo
 *    cuando el usuario va a entrar en el. El retraso tambien perdona el
 *    rebase: pasar por encima en diagonal camino de otra cosa.
 * 2. **Los manejadores van en el envoltorio, no en el boton.** Asi el popover
 *    queda dentro de la zona que cuenta como "apuntado" y moverse del boton a
 *    una fila del menu no dispara ningun `leave`.
 * 3. **Solo con raton.** `pointerenter` trae el tipo de puntero, y en
 *    `touch` no se abre nada: en tactil no hay hover, el primer toque seria a
 *    la vez abrir y pulsar, y el menu se abriria sin que nadie lo pida. Ahi
 *    manda el clic, que es el comportamiento que ya habia.
 *
 * El clic y el teclado siguen funcionando igual: esto se **suma** al
 * `onClick` que ya existe, no lo reemplaza.
 */
const RETRASO_DE_CIERRE_MS = 220;

export default function useMenuConHover(
  setAbierto: (abierto: boolean) => void,
) {
  const temporizador = useRef<number | null>(null);

  const cancelar = useCallback(() => {
    if (temporizador.current === null) return;
    window.clearTimeout(temporizador.current);
    temporizador.current = null;
  }, []);

  useEffect(() => cancelar, [cancelar]);

  const alApuntar = useCallback(
    (evento: React.PointerEvent) => {
      if (evento.pointerType === "touch") return;
      cancelar();
      setAbierto(true);
    },
    [cancelar, setAbierto],
  );

  const alSalir = useCallback(
    (evento: React.PointerEvent) => {
      if (evento.pointerType === "touch") return;
      cancelar();
      temporizador.current = window.setTimeout(() => {
        temporizador.current = null;
        setAbierto(false);
      }, RETRASO_DE_CIERRE_MS);
    },
    [cancelar, setAbierto],
  );

  return { onPointerEnter: alApuntar, onPointerLeave: alSalir };
}
