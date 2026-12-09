import { useCallback, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import api from "@/shared/api";
import { ROUTES } from "@/app/routes";
import { devLog } from "@/shared/utils/devLogger";
import { mensajeDeError } from "@/shared/api/parseResponse";
import { esRegistro } from "@/shared/utils/esRegistro";
import { hasChanges, preparePatchPayload } from "@/shared/utils/patchHelper";
import { logPatchOperation } from "@/shared/utils/patchLogger";

/** El `id` que devuelve el backend al crear, si viene reconocible. */
const idDeRespuesta = (cuerpo: unknown): string | number | null => {
  if (!esRegistro(cuerpo)) return null;
  const id = cuerpo.id;
  return typeof id === "string" || typeof id === "number" ? id : null;
};
import {
  PaqueteEdicionSchema,
  PaqueteFormSchema,
} from "@/features/admin/schemas";
import {
  prepararImagenes,
  prepararReordenamiento,
} from "@/features/admin/utils/packageImages";
import {
  construirDestinos,
  construirPayloadDeCreacion,
  renumerarImagenes,
} from "@/features/admin/utils/packagePayload";
import type { MutableRefObject } from "react";
import type { ZodIssue } from "zod";
import type { DatosDeFormularioDePaquete } from "@/features/admin/packageFormTypes";
import type { HotelDePaquete, PaqueteDetallado } from "@/features/package";
import type {
  ImagenDeFormulario,
  ImagenParaBackend,
} from "@/features/admin/utils/packageImages";
import type { AnyRecord } from "@/shared/utils/patchHelper";

/** El error de validación, con la lista y el mapa que pinta la pantalla. */
export type ErrorDeValidacion = Error & {
  isValidationError: true;
  validationErrors: string[];
  validationMap: Record<string, string>;
};

/** Lo que devuelve un guardado, según haya sido alta o edición. */
type ResultadoDeGuardado =
  | { hasChanges: false }
  | {
      hasChanges: true;
      fieldsModified: number;
      responseTime: number;
      packageId?: string | number;
      packageTitle?: string | null;
    }
  | {
      packageId: string | number | null;
      packageTitle?: string | null;
      created: true;
    };

/** El aviso que el hook usa para hablar con la pantalla. */
type Avisar = (mensaje: string, tipo?: string) => void;

/**
 * Guardar el paquete: validar, procesar imágenes y hotel, y mandar POST
 * o PATCH.
 *
 * El formulario sirve para dos cosas distintas con una sola pantalla:
 *
 * - **Crear** manda el paquete entero y exige los nueve campos
 *   obligatorios.
 * - **Editar** manda un PATCH con *solo lo que cambió*, comparando
 *   contra la copia original que guarda `originalDataRef`. Por eso la
 *   validación de edición es mínima: exigir todos los campos para
 *   cambiar el título bloquearía cualquier paquete viejo al que le falte
 *   alguno.
 */

/** Los campos de coordenada se enseñan bajo el campo al que pertenecen. */
const CAMPO_VISIBLE: Record<string, string> = {
  origen_lat: "origen",
  origen_lng: "origen",
  destino_lat: "destino",
  destino_lng: "destino",
};

/**
 * Los fallos de Zod, en la forma que espera `NewPackagePage`: la lista
 * de mensajes que se enseña arriba y el mapa campo→mensaje que marca
 * cada input. Se quitan los repetidos, porque latitud y longitud dan el
 * mismo mensaje y enseñarlo dos veces no ayuda a nadie.
 */
const errorDeValidacion = (issues: ZodIssue[]): ErrorDeValidacion => {
  const mapa: Record<string, string> = {};
  const mensajes: string[] = [];

  for (const issue of issues) {
    const clave = String(issue.path[0] ?? "");
    const campo = CAMPO_VISIBLE[clave] || clave;
    if (!mapa[campo]) mapa[campo] = issue.message;
    if (!mensajes.includes(issue.message)) mensajes.push(issue.message);
  }

  const error = new Error(mensajes.join(", ")) as ErrorDeValidacion;
  error.isValidationError = true;
  error.validationErrors = mensajes;
  error.validationMap = mapa;
  return error;
};

/** Ninguna imagen a medio subir puede colarse en el payload. */
const errorDeImagenes = (imagenes: ImagenDeFormulario[] = []) => {
  const subiendo = imagenes.filter((i) => i.status === "uploading");
  if (subiendo.length > 0) {
    return `Espera a que terminen de subir ${subiendo.length} imagen(es).`;
  }
  const falladas = imagenes.filter((i) => i.status === "error");
  if (falladas.length > 0) {
    return `Hay ${falladas.length} imagen(es) con error. Elimínalas o reintenta antes de continuar.`;
  }
  return null;
};

export function usePackageSubmit({
  formData,
  initialPackageData,
  originalDataRef,
  procesarHotel,
}: {
  formData: DatosDeFormularioDePaquete;
  initialPackageData: PaqueteDetallado | null;
  originalDataRef: MutableRefObject<PaqueteDetallado | null>;
  procesarHotel: (
    hotel?: HotelDePaquete | null,
  ) => Promise<Record<string, unknown> | null>;
}) {
  const navigate = useNavigate();
  const esEdicion = !!initialPackageData;

  /**
   * PATCH: solo los campos que cambiaron.
   *
   * `preparePatchPayload` marca las imágenes y el hotel con un centinela
   * (`"PROCESS_IMAGES"`, `"PROCESS_HOTEL"`) en vez de incluirlos, porque
   * procesarlos cuesta subidas a Cloudinary y solo se hace si de verdad
   * cambiaron. Aquí se resuelven esos centinelas.
   */
  const actualizar = useCallback(
    async (avisar?: Avisar): Promise<ResultadoDeGuardado> => {
      const inicio = performance.now();
      logPatchOperation("start", {
        originalId: initialPackageData?.id,
        originalTitle: initialPackageData?.titulo,
      });

      const cambios = preparePatchPayload(originalDataRef.current, formData);

      if (!hasChanges(cambios)) {
        logPatchOperation("no-changes");
        avisar?.("No se detectaron cambios para actualizar.", "info");
        return { hasChanges: false };
      }

      logPatchOperation("changes-detected", {
        count: Object.keys(cambios).length,
        changes: cambios,
      });

      const payload = { ...cambios };
      // El orden visible manda, y se renumera antes de decidir qué mandar.
      const imagenes = renumerarImagenes(formData.imagenes);

      if (cambios.imagenes === "PROCESS_IMAGES") {
        payload.imagenes = prepararImagenes(imagenes);
      } else if (cambios.imagenes === "PROCESS_IMAGES_ORDER_ONLY") {
        payload.imagenes = prepararReordenamiento(imagenes);
      }
      if (cambios.hotel === "PROCESS_HOTEL") {
        payload.hotel = await procesarHotel(formData.hotel);
      }

      logPatchOperation("sending", {
        fieldCount: Object.keys(payload).length,
        mayoristasIncluded: "mayoristasIds" in payload,
      });

      await api.packages.updatePaquete(
        initialPackageData?.id as string | number,
        payload,
      );

      // Sin esto, el siguiente guardado volvería a ver como "cambio" lo
      // que acaba de guardarse y mandaría un PATCH idéntico.
      originalDataRef.current = aplicarAlOriginal(
        originalDataRef.current,
        payload,
        formData,
      );

      const tiempo = Math.round(performance.now() - inicio);
      logPatchOperation("success", {
        fieldCount: Object.keys(payload).length,
        responseTime: tiempo,
      });

      return {
        hasChanges: true,
        fieldsModified: Object.keys(payload).length,
        responseTime: tiempo,
        packageId: initialPackageData?.id,
        packageTitle: formData.titulo,
      };
    },
    [formData, initialPackageData, originalDataRef, procesarHotel],
  );

  /** POST: el paquete entero. */
  const crear = useCallback(
    async (avisar?: Avisar): Promise<ResultadoDeGuardado> => {
      logPatchOperation("create-mode");

      const imagenes = prepararImagenes(renumerarImagenes(formData.imagenes));
      const hotel = await procesarHotel(formData.hotel);
      const { destinos, indiceSinPais } = construirDestinos(formData);

      if (indiceSinPais !== -1) {
        const msg = `El país no puede estar vacío (destino #${indiceSinPais + 1}). Selecciona la ubicación desde el buscador o especifica un país.`;
        avisar?.(msg, "error");
        throw new Error(msg);
      }

      const payload = construirPayloadDeCreacion({
        formData,
        destinos,
        imagenes,
        hotel,
      });
      const respuesta = await api.packages.createPaquete(payload);
      logPatchOperation("create-success");

      return {
        packageId: idDeRespuesta(respuesta.data),
        packageTitle: formData.titulo,
        created: true,
      };
    },
    [formData, procesarHotel],
  );

  const handleSubmit = useCallback(
    async (
      event: { preventDefault: () => void },
      addNotification?: Avisar,
      backgroundMode = false,
    ) => {
      event.preventDefault();

      const problemaDeImagenes = errorDeImagenes(formData.imagenes);
      if (problemaDeImagenes) {
        addNotification?.(
          problemaDeImagenes,
          problemaDeImagenes.includes("con error") ? "error" : "warning",
        );
        throw new Error(problemaDeImagenes);
      }

      const esquema = esEdicion ? PaqueteEdicionSchema : PaqueteFormSchema;
      const validacion = esquema.safeParse(formData);
      if (!validacion.success) {
        const error = errorDeValidacion(validacion.error.issues);
        addNotification?.(error.message, "error");
        // En edición solo falta el mapa: se avisa y se queda donde está,
        // sin lanzar, que es como se comportaba antes.
        if (esEdicion) return;
        throw error;
      }

      try {
        // Durante el guardado solo interesan los errores: los avisos de
        // éxito los da la navegación de vuelta, o el bus de operaciones.
        const soloErrores = (mensaje: string, tipo?: string) => {
          if (tipo === "error") addNotification?.(mensaje, tipo);
        };

        if (backgroundMode) {
          return {
            operation: esEdicion ? actualizar(soloErrores) : crear(soloErrores),
            isEdit: esEdicion,
            packageTitle: formData.titulo,
          };
        }

        if (esEdicion) await actualizar(soloErrores);
        else await crear(soloErrores);

        void navigate(ROUTES.adminPackages, {
          state: {
            showNotification: true,
            notificationType: "success",
            notificationMessage: esEdicion
              ? "Paquete actualizado exitosamente"
              : "Paquete creado exitosamente",
            shouldRefresh: true,
          },
        });
      } catch (error) {
        if (esEdicion) logPatchOperation("error", { error });
        addNotification?.(
          `Error: ${mensajeDeError(error, "Ocurrió un error inesperado.")}`,
          "error",
        );
        // No se navega: el administrador tiene que poder ver el error y
        // corregir sin perder lo que llevaba escrito.
        throw error;
      }
    },
    [actualizar, crear, esEdicion, formData, navigate],
  );

  /** Lo que se mandaría ahora mismo. Alimenta la vista previa del PATCH. */
  const currentPatchPayload = useMemo(() => {
    if (!originalDataRef.current) return null;
    try {
      return preparePatchPayload(originalDataRef.current, formData);
    } catch (error) {
      devLog.error("No se pudo calcular el payload del PATCH", error);
      return null;
    }
  }, [formData, originalDataRef]);

  return { handleSubmit, currentPatchPayload };
}

/**
 * La copia original, con el PATCH ya aplicado.
 *
 * Las imágenes y el hotel se copian del formulario, no del payload: ahí
 * van centinelas o payloads ya traducidos al cable, y comparar contra
 * eso daría un cambio falso en el siguiente guardado.
 */
const aplicarAlOriginal = (
  original: PaqueteDetallado | null,
  payload: AnyRecord,
  formData: DatosDeFormularioDePaquete,
): PaqueteDetallado => {
  const actualizado = { ...original } as PaqueteDetallado & AnyRecord;

  for (const clave of Object.keys(payload)) {
    const esCentinela = typeof payload[clave] === "string";

    if (clave === "imagenes") {
      actualizado.imagenes = esCentinela
        ? [...(formData.imagenes || [])]
        : (payload.imagenes as ImagenParaBackend[]);
    } else if (clave === "hotel") {
      if (esCentinela) actualizado.hotel = formData.hotel;
      else actualizado.hotel = payload.hotel as HotelDePaquete;
    } else if (clave === "mayoristasIds") {
      actualizado.mayoristas = formData.mayoristas || [];
      actualizado.mayoristasIds = formData.mayoristasIds || [];
    } else if (clave === "usuariosAutorizadosIds") {
      actualizado.usuariosAutorizadosIds =
        formData.usuariosAutorizadosIds || [];
    } else {
      actualizado[clave] = payload[clave];
    }
  }

  return actualizado;
};
