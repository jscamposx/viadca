import { useEffect } from "react";

export type BodyScrollLockOptions = {
  compensateScrollbar?: boolean;
};

/**
 * Bloquea el scroll del `<body>` mientras `locked` es verdadero y restaura
 * los estilos previos al liberar o desmontar. Se mantiene aislado en un
 * efecto dedicado para evitar que cambios en handlers externos recapturen
 * `"hidden"` como valor original.
 */
export function useBodyScrollLock(
  locked: boolean,
  options?: BodyScrollLockOptions,
): void {
  const compensateScrollbar = Boolean(options?.compensateScrollbar);

  useEffect(() => {
    if (!locked || typeof document === "undefined") return;

    const prevOverflow = document.body.style.overflow;
    const prevPaddingRight = compensateScrollbar
      ? document.body.style.paddingRight
      : "";

    const sbw = compensateScrollbar
      ? window.innerWidth - document.documentElement.clientWidth
      : 0;

    document.body.style.overflow = "hidden";
    if (compensateScrollbar && sbw > 0) {
      document.body.style.paddingRight = `${sbw}px`;
    }

    return () => {
      document.body.style.overflow = prevOverflow;
      if (compensateScrollbar) {
        document.body.style.paddingRight = prevPaddingRight;
      }
    };
  }, [locked, compensateScrollbar]);
}
