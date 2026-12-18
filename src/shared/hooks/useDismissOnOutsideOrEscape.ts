import { useEffect, useEffectEvent, type RefObject } from "react";

export type DismissOptions = {
  closeOnEscape?: boolean;
};

/**
 * Cierra un popover o menú flotante al hacer clic fuera de las referencias
 * indicadas o al pulsar `Escape`.
 */
export function useDismissOnOutsideOrEscape(
  enabled: boolean,
  refs: ReadonlyArray<RefObject<Node | null>>,
  onDismiss: () => void,
  options?: DismissOptions,
): void {
  const closeOnEscape = options?.closeOnEscape ?? true;

  const alPulsarFuera = useEffectEvent((evento: MouseEvent) => {
    if (!(evento.target instanceof Node)) return;
    const objetivo = evento.target;
    const dentro = refs.some((r) => r.current?.contains(objetivo));
    if (!dentro) {
      onDismiss();
    }
  });

  const alTeclear = useEffectEvent((evento: KeyboardEvent) => {
    if (closeOnEscape && evento.key === "Escape") {
      onDismiss();
    }
  });

  useEffect(() => {
    if (!enabled || typeof document === "undefined") return;

    const onMouseDown = (evento: MouseEvent) => alPulsarFuera(evento);
    const onKeyDown = (evento: KeyboardEvent) => alTeclear(evento);

    document.addEventListener("mousedown", onMouseDown);
    if (closeOnEscape) {
      document.addEventListener("keydown", onKeyDown);
    }

    return () => {
      document.removeEventListener("mousedown", onMouseDown);
      if (closeOnEscape) {
        document.removeEventListener("keydown", onKeyDown);
      }
    };
  }, [enabled, closeOnEscape]);
}
