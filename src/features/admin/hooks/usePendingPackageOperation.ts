import { useEffect, useRef } from "react";
import { useLocation } from "react-router-dom";
import {
  clearOperation,
  getOperation,
} from "@/features/admin/utils/operationBus";
import { useNotifications } from "@/features/admin/hooks/useNotifications";
import { mensajeDeError } from "@/shared/api/parseResponse";
import { esRegistro } from "@/shared/utils/esRegistro";
import { banderaDeEstado, textoDeEstado } from "@/shared/utils/estadoDeRuta";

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

export type OpcionesOperacionPendiente = {
  refetch: (forzar?: boolean) => Promise<unknown>;
  forceRefetch?: boolean;
  entityLabel: string;
  entityNameKey: string;
  fallbackEntityName?: string;
};

/**
 * Recoge lo que una pantalla de creación/edición dejó en `location.state` al
 * navegar de vuelta: un aviso ya resuelto, una operación que sigue corriendo,
 * o una promesa viva guardada en el bus de operaciones.
 *
 * Ese bus existe porque la operación puede tardar más que la navegación: la
 * página que la lanza se desmonta, y sin un sitio donde dejar la promesa el
 * resultado se perdería. Si al llegar aquí la promesa ya no está (recarga
 * dura, pestaña nueva), se cae a sondear `refetch` hasta 20 s.
 *
 * Una navegación se procesa una sola vez, marcada por `location.key`: sin
 * eso, cada re-render volvería a lanzar el aviso.
 */
export function usePendingEntityOperation({
  refetch,
  forceRefetch = false,
  entityLabel,
  entityNameKey,
  fallbackEntityName,
}: OpcionesOperacionPendiente) {
  const location = useLocation();
  const { notify } = useNotifications();
  const claveProcesada = useRef<string | null>(null);

  const estado = location.state as Record<string, unknown> | null;
  const hayAviso = Boolean(estado?.showNotification);
  const haySegundoPlano = Boolean(estado?.backgroundOperation);
  const hayPendiente = Boolean(estado?.pendingOperation);

  useEffect(() => {
    if (!hayAviso && !haySegundoPlano && !hayPendiente) return;
    if (location.key === claveProcesada.current) return;
    claveProcesada.current = location.key;

    let activo = true;
    let pollTimer: ReturnType<typeof setTimeout> | null = null;
    const tituloEntidad =
      entityLabel.charAt(0).toUpperCase() + entityLabel.slice(1);
    const nombreEntidad =
      textoDeEstado(location.state, entityNameKey) ??
      fallbackEntityName ??
      `El ${entityLabel}`;

    if (hayAviso || haySegundoPlano) {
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
            ? `La actualización de "${nombreEntidad}" continúa en segundo plano`
            : `La creación de "${nombreEntidad}" continúa en segundo plano`,
        );
      }
    }

    if (hayPendiente) {
      const operationType = textoDeEstado(location.state, "operationType");
      const opKey = textoDeEstado(location.state, "opKey");
      const esActualizacion = operationType === "update";

      const idCarga = notify.loading(
        esActualizacion
          ? `Actualizando "${nombreEntidad}"...`
          : `Creando "${nombreEntidad}"...`,
        {
          title: esActualizacion
            ? `Actualizando ${entityLabel}`
            : `Creando ${entityLabel}`,
          persistent: true,
        },
      );

      const terminarBien = () =>
        notify.updateLoadingNotification(
          idCarga,
          "success",
          esActualizacion
            ? `"${nombreEntidad}" actualizado exitosamente`
            : `"${nombreEntidad}" creado exitosamente`,
          {
            title: esActualizacion
              ? `${tituloEntidad} actualizado`
              : `${tituloEntidad} creado`,
            duration: 5000,
          },
        );

      const terminarMal = (err: unknown) =>
        notify.updateLoadingNotification(
          idCarga,
          "error",
          `Error: ${mensajeDeError(err, "Ocurrió un error")}`,
          {
            title: esActualizacion ? "Error al actualizar" : "Error al crear",
            duration: 5000,
          },
        );

      const promesa = opKey ? getOperation(opKey) : null;
      const refrescarLista = () => (forceRefetch ? refetch(true) : refetch());

      if (promesa && typeof promesa.then === "function") {
        promesa
          .then(async () => {
            await refrescarLista();
            terminarBien();
          })
          .catch(terminarMal)
          .finally(() => {
            if (opKey) clearOperation(opKey);
          });
      } else if (banderaDeEstado(location.state, "pendingOperation")) {
        const inicio = Date.now();
        const sondear = async () => {
          try {
            await refrescarLista();
            terminarBien();
          } catch (err) {
            if (!activo) return;
            if (Date.now() - inicio < ESPERA_MAXIMA) {
              pollTimer = setTimeout(sondear, INTERVALO);
            } else {
              terminarMal(err);
            }
          }
        };
        void sondear();
      }
    }

    // El state viaja en el historial, así que hay que borrarlo o reaparece
    // al volver atrás. Solo `usr`, que es el state: `key` e `idx` son del
    // router, y sin ellos pierde la cuenta de en qué página va.
    const limpiarTimer = setTimeout(() => {
      const estado: unknown = window.history.state;
      const delRouter = esRegistro(estado) ? estado : {};
      window.history.replaceState({ ...delRouter, usr: null }, "");
    }, 100);

    return () => {
      activo = false;
      clearTimeout(limpiarTimer);
      if (pollTimer) clearTimeout(pollTimer);
    };
  }, [
    hayAviso,
    haySegundoPlano,
    hayPendiente,
    location.key,
    location.state,
    notify,
    refetch,
    forceRefetch,
    entityLabel,
    entityNameKey,
    fallbackEntityName,
  ]);
}

export function usePendingPackageOperation(
  refetch: (forzar?: boolean) => Promise<unknown>,
) {
  usePendingEntityOperation({
    refetch,
    forceRefetch: true,
    entityLabel: "paquete",
    entityNameKey: "packageTitle",
    fallbackEntityName: "El paquete",
  });
}
