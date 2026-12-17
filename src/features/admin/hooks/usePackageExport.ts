import { useCallback, useState } from "react";
import api from "@/shared/api";
import { descargarBlob, slugify } from "@/shared/utils/downloadUtils";
import { useNotifications } from "@/features/admin/hooks/useNotifications";
import type { Paquete } from "@/shared/api/schemas";

interface EstadoDialogo {
  abierto: boolean;
  paqueteId: string | number | null;
  titulo: string;
}

const CERRADO: EstadoDialogo = { abierto: false, paqueteId: null, titulo: "" };

/**
 * Exportación de un paquete a Excel o PDF, con su diálogo de elección.
 *
 * El diálogo es efímero y destructivo-adyacente, así que no va a la URL
 * (excepción 2 de CLAUDE.md): recargar no debe reabrirlo.
 */
export function usePackageExport(paquetes: Paquete[] | null | undefined) {
  const { notify } = useNotifications();
  const [dialogo, setDialogo] = useState<EstadoDialogo>(CERRADO);

  const tituloDe = useCallback(
    (id: string | number | null) =>
      (paquetes ?? []).find((p) => p.id === id)?.titulo || `paquete-${id}`,
    [paquetes],
  );

  const abrir = useCallback(
    (paqueteId?: string | number | null) => {
      if (paqueteId === undefined || paqueteId === null) return;
      setDialogo({
        abierto: true,
        paqueteId,
        titulo: tituloDe(paqueteId) || "Paquete",
      });
    },
    [tituloDe],
  );

  const cerrar = useCallback(
    () => setDialogo((prev) => ({ ...prev, abierto: false, paqueteId: null })),
    [],
  );

  const exportar = useCallback(
    async (formato: "excel" | "pdf") => {
      const { paqueteId } = dialogo;
      if (paqueteId === null) return;

      const nombre = slugify(tituloDe(paqueteId), "paquete");
      setDialogo((prev) => ({ ...prev, abierto: false, paqueteId: null }));

      const esExcel = formato === "excel";
      await notify.operation(
        async () => {
          const respuesta = esExcel
            ? await api.packages.exportToExcel(paqueteId)
            : await api.packages.exportToPdf(paqueteId);
          descargarBlob(
            respuesta.data,
            esExcel ? `${nombre}.xlsx` : `cotizacion_${nombre}.pdf`,
          );
        },
        esExcel
          ? {
              loadingMessage: "Generando Excel...",
              successMessage: "Archivo Excel generado.",
              errorMessage: "No ha sido posible exportar el archivo.",
              loadingTitle: "Exportando",
              successTitle: "Exportación lista",
              errorTitle: "Error al exportar",
            }
          : {
              loadingMessage: "Generando PDF...",
              successMessage: "Cotización PDF generada.",
              errorMessage: "No ha sido posible generar el PDF.",
              loadingTitle: "Generando cotización",
              successTitle: "PDF listo",
              errorTitle: "Error al generar PDF",
            },
      );
    },
    [dialogo, notify, tituloDe],
  );

  return { dialogo, abrir, cerrar, exportar };
}
