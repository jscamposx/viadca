import { useEffect, useRef } from "react";
import { useLocation } from "react-router-dom";
import {
  clearOperation,
  getOperation,
} from "@/features/admin/utils/operationBus";
import { useNotifications } from "@/features/admin/hooks/useNotifications";

const ESPERA_MAXIMA = 20000;
const INTERVALO = 1500;

/**
 * Los unicos tipos de aviso que `location.state` puede pedir.
 *
 * Antes se comprobaba `typeof notify[tipo] === "function"`, que deja pasar
 * `notify.operation` y `notify.confirm`: llamarlas con un string se
 * comporta de forma rara en vez de fallar.
 */
const TIPOS_DE_AVISO = ["success", "error", "warning", "info"] as const;
type TipoDeAviso = (typeof TIPOS_DE_AVISO)[number];

const esTipoDeAviso = (valor: unknown): valor is TipoDeAviso =>
  typeof valor === "string" &&
  (TIPOS_DE_AVISO as readonly string[]).includes(valor);

/**
 * Recoge lo que `NewPackagePage` dejó en `location.state` al navegar de
 * vuelta: un aviso ya resuelto, una operación que sigue corriendo, o una
 * promesa viva guardada en el bus de operaciones.
 *
 * Ese bus existe porque la creación de un paquete puede tardar más que la
 * navegación: la página que la lanza se desmonta, y sin un sitio donde
 * dejar la promesa el resultado se perdería. Si al llegar aquí la promesa
 * ya no está (recarga dura, pestaña nueva), se cae a sondear `refetch`
 * hasta 20 s.
 *
 * Una navegación se procesa una sola vez, marcada por `location.key`: sin
 * eso, cada re-render volvería a lanzar el aviso.
 */
export function usePendingPackageOperation(
  refetch: (forzar?: boolean) => Promise<unknown>,
) {
  const location = useLocation();
  const { notify } = useNotifications();
  const claveProcesada = useRef<string | null>(null);

  const estado = location.state as Record<string, unknown> | null;
  const hayAviso = Boolean(estado?.showNotification);
  const haySegundoPlano = Boolean(estado?.backgroundOperation);
  const hayPendiente = Boolean(estado?.pendingOperation);

  // El state viaja en el historial, así que hay que borrarlo o reaparece
  // al volver atrás.
  const limpiarEstado = () => {
    setTimeout(() => {
      window.history.replaceState({}, document.title);
    }, 100);
  };

  useEffect(() => {
    if (!hayAviso && !haySegundoPlano) return;
    if (location.key === claveProcesada.current) return;
    claveProcesada.current = location.key;

    const s = location.state as Record<string, string | boolean>;

    if (hayAviso) {
      const tipo = s.notificationType;
      const mensaje = s.notificationMessage as string;
      if (esTipoDeAviso(tipo)) notify[tipo](mensaje);
      else notify.info(mensaje);
      if (s.shouldRefresh && refetch) void refetch();
    }

    if (haySegundoPlano) {
      notify.info(
        s.operationType === "update"
          ? `La actualización de "${s.packageTitle}" continúa en segundo plano`
          : `La creación de "${s.packageTitle}" continúa en segundo plano`,
      );
    }

    limpiarEstado();
  }, [
    hayAviso,
    haySegundoPlano,
    location.key,
    location.state,
    notify,
    refetch,
  ]);

  useEffect(() => {
    if (!hayPendiente) return;
    if (location.key === claveProcesada.current) return;
    claveProcesada.current = location.key;

    const { operationType, packageTitle, opKey } = location.state as {
      operationType?: string;
      packageTitle?: string;
      opKey?: string;
    };
    const esActualizacion = operationType === "update";

    const idCarga = notify.loading(
      esActualizacion
        ? `Actualizando "${packageTitle}"...`
        : `Creando "${packageTitle}"...`,
      {
        title: esActualizacion ? "Actualizando paquete" : "Creando paquete",
        persistent: true,
      },
    );

    const terminarBien = () =>
      notify.updateLoadingNotification(
        idCarga,
        "success",
        esActualizacion
          ? `"${packageTitle}" actualizado exitosamente`
          : `"${packageTitle}" creado exitosamente`,
        {
          title: esActualizacion ? "Paquete actualizado" : "Paquete creado",
          duration: 5000,
        },
      );

    const terminarMal = (err: unknown) =>
      notify.updateLoadingNotification(
        idCarga,
        "error",
        `Error: ${
          (err as { response?: { data?: { message?: string } } })?.response
            ?.data?.message ||
          (err as Error)?.message ||
          "Ocurrió un error"
        }`,
        {
          title: esActualizacion ? "Error al actualizar" : "Error al crear",
          duration: 5000,
        },
      );

    const promesa = opKey ? getOperation(opKey) : null;

    if (promesa && typeof promesa.then === "function") {
      promesa
        .then(async () => {
          await refetch(true);
          terminarBien();
        })
        .catch(terminarMal)
        .finally(() => {
          if (opKey) clearOperation(opKey);
        });
    } else {
      const inicio = Date.now();
      const sondear = async () => {
        try {
          await refetch(true);
          terminarBien();
        } catch (err) {
          if (Date.now() - inicio < ESPERA_MAXIMA)
            setTimeout(sondear, INTERVALO);
          else terminarMal(err);
        }
      };
      void sondear();
    }

    limpiarEstado();
  }, [hayPendiente, location.key, location.state, notify, refetch]);
}
