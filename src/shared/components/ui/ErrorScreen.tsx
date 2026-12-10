import { mensajeDeError } from "@/shared/api/parseResponse";

/**
 * El error de carga de una lista del panel, a pantalla completa.
 *
 * Estaba copiado casi igual en `AdminPackagesPage` y `AdminMayoristasPage`,
 * y faltaba del todo en `AdminUsersPage`, que por eso enseñaba el estado
 * vacío ("no hay usuarios") cuando la petición fallaba. Copiar un tercero
 * era la salida obvia y la equivocada.
 *
 * De las dos copias se queda la de paquetes, que era la mejor: lleva
 * `type="button"` y reintenta con el `refetch` de la consulta. La de
 * mayoristas recargaba la página entera con `window.location.reload()`
 * teniendo el `refetch` ya desestructurado dos líneas arriba, y llevaba un
 * `hover:bg-destructive-bg` igual al fondo base, así que el hover no
 * pintaba nada.
 *
 * `message` acepta tanto el texto ya formado que devuelven los hooks del
 * panel como un error crudo, igual que `ErrorState` — que es la variante
 * en tarjeta, para cuando el resto de la pantalla sí sirve de algo.
 */
const ErrorScreen = ({
  title,
  message,
  onRetry,
}: {
  title: string;
  message?: unknown;
  onRetry?: () => void;
}) => (
  <div className="flex min-h-screen flex-col items-center justify-center bg-window p-4">
    <div className="max-w-md rounded-card bg-destructive/10 p-6 text-center">
      <div className="mb-3 text-5xl text-destructive">⚠️</div>
      <h2 className="mb-2 text-xl font-bold text-destructive">{title}</h2>
      <p className="mb-4 text-destructive">
        {mensajeDeError(message, "Ha ocurrido un error inesperado")}
      </p>
      {onRetry && (
        <button
          type="button"
          className="transform rounded-control bg-destructive-bg px-4 py-2 font-medium text-white transition hover:-translate-y-0.5"
          onClick={onRetry}
        >
          Intentar de nuevo
        </button>
      )}
    </div>
  </div>
);

export default ErrorScreen;
