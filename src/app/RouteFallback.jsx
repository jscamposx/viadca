/**
 * Fallback de Suspense mientras carga el chunk de una ruta.
 *
 * Neutro a propósito: antes aquí estaba FaqPageSkeleton, que pintaba un
 * esqueleto con forma de página de preguntas frecuentes en CUALQUIER ruta.
 * Cada página con esqueleto propio lo pone dentro de sí misma.
 */
const RouteFallback = () => (
  <div
    role="status"
    aria-live="polite"
    className="flex min-h-screen items-center justify-center bg-window"
  >
    <span className="sr-only">Cargando…</span>
    <span
      aria-hidden="true"
      className="h-8 w-8 animate-spin rounded-full border-2 border-border-subtle border-t-accent"
    />
  </div>
);

export default RouteFallback;
