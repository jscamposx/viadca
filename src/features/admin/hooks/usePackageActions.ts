import { useCallback, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import api from "@/shared/api";
import { queryKeys } from "@/shared/api/queryKeys";
import { devLog } from "@/shared/utils/devLogger";
import { useNotifications } from "@/features/admin/hooks/useNotifications";
import type { Paquete } from "@/shared/api/schemas";

type IdPaquete = string | number;

interface EstadoBorrado {
  abierto: boolean;
  paqueteId: IdPaquete | null;
  titulo: string;
}

const CERRADO: EstadoBorrado = { abierto: false, paqueteId: null, titulo: "" };

interface Opciones {
  setPaquetes: (actualizar: (previos: Paquete[]) => Paquete[]) => void;
  refetch: (forzar?: boolean) => Promise<unknown>;
}

/**
 * Las tres acciones sobre un paquete de la lista del panel: mandarlo a la
 * papelera, marcarlo como favorito y refrescar la lista.
 *
 * El favorito es optimista: se pinta antes de que conteste la API y se
 * revierte si falla. Sin eso, la estrella tarda medio segundo en responder
 * y el administrador la pulsa dos veces.
 */
export function usePackageActions({ setPaquetes, refetch }: Opciones) {
  const { notify } = useNotifications();
  const queryClient = useQueryClient();
  const [borrado, setBorrado] = useState<EstadoBorrado>(CERRADO);
  const [refrescando, setRefrescando] = useState(false);
  const [favoritoCargando, setFavoritoCargando] = useState<
    Record<string, boolean>
  >({});

  const pedirBorrado = useCallback(
    (paqueteId?: IdPaquete, titulo?: string | null) => {
      if (paqueteId === undefined) return;
      setBorrado({ abierto: true, paqueteId, titulo: titulo ?? "" });
    },
    [],
  );

  const cancelarBorrado = useCallback(
    () => setBorrado((prev) => ({ ...prev, abierto: false, paqueteId: null })),
    [],
  );

  const confirmarBorrado = useCallback(async () => {
    const { paqueteId } = borrado;
    if (paqueteId === null) return;
    try {
      await notify.operation(
        async () => {
          await api.packages.deletePaquete(paqueteId);
          setPaquetes((previos) =>
            Array.isArray(previos)
              ? previos.filter((p) => p.id !== paqueteId)
              : [],
          );
          // Los totales también cambian, y con ellos cuántas páginas hay.
          void queryClient.invalidateQueries({
            queryKey: queryKeys.paquetes.all,
          });
          void queryClient.invalidateQueries({
            queryKey: queryKeys.papelera.all,
          });
        },
        {
          loadingMessage: "Moviendo paquete a la papelera...",
          successMessage:
            "Paquete movido a la papelera. Puedes restaurarlo desde la sección de papelera.",
          errorMessage:
            "No se pudo mover el paquete a la papelera. Inténtalo de nuevo.",
          loadingTitle: "Eliminando paquete",
          successTitle: "Paquete eliminado",
          errorTitle: "Error al eliminar",
        },
      );
      setBorrado((prev) => ({ ...prev, abierto: false, paqueteId: null }));
    } catch (e) {
      // notify.operation ya enseñó el error al usuario.
      devLog.error("Error al eliminar el paquete", e);
    }
  }, [borrado, notify, queryClient, setPaquetes]);

  const alternarFavorito = useCallback(
    async (paquete: Paquete) => {
      const id = paquete.id;
      if (id === undefined) return;
      const clave = String(id);
      const nuevoValor = !paquete.favorito;

      setFavoritoCargando((m) => ({ ...m, [clave]: true }));
      const pintar = (valor: boolean) =>
        setPaquetes((previos) =>
          Array.isArray(previos)
            ? previos.map((p) => (p.id === id ? { ...p, favorito: valor } : p))
            : previos,
        );

      pintar(nuevoValor);
      try {
        await api.packages.toggleFavorito(id, nuevoValor);
      } catch {
        pintar(!nuevoValor);
        notify.error(
          `No se pudo ${nuevoValor ? "marcar" : "desmarcar"} como favorito`,
        );
      } finally {
        setFavoritoCargando((m) => ({ ...m, [clave]: false }));
      }
    },
    [notify, setPaquetes],
  );

  const refrescar = useCallback(async () => {
    try {
      setRefrescando(true);
      await refetch(true);
    } catch (e) {
      // Un refresco fallido no merece una notificación: la lista anterior
      // sigue en pantalla y el usuario puede volver a pulsar.
      devLog.error("Error al actualizar la lista de paquetes", e);
    } finally {
      setRefrescando(false);
    }
  }, [refetch]);

  return {
    borrado,
    pedirBorrado,
    cancelarBorrado,
    confirmarBorrado,
    alternarFavorito,
    favoritoCargando,
    refrescar,
    refrescando,
  };
}
