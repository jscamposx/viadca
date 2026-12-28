/**
 * Corre `tarea` cuando el navegador no tenga nada que hacer, o como mucho a los
 * tres segundos. Devuelve cómo cancelarla.
 */
export const enRatoLibre = (tarea: () => void) => {
  // Safari no tiene `requestIdleCallback`.
  if (typeof window.requestIdleCallback !== "function") {
    const plazo = window.setTimeout(tarea, 1000);
    return () => window.clearTimeout(plazo);
  }
  const aviso = window.requestIdleCallback(() => tarea(), { timeout: 3000 });
  return () => window.cancelIdleCallback(aviso);
};
