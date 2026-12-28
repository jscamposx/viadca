import type { z } from "zod";
import { esRegistro } from "@/shared/utils/esRegistro";

export interface RespuestaPaginada<T = Record<string, unknown>> {
  data: T[];
  totalPages: number;
  totalItems: number;
}

/**
 * Valida una respuesta de la API SIN romper la página si el esquema no casa.
 *
 * Un `parse` estricto significa que el día que el backend añade o renombra
 * un campo, una página en vivo se va a blanco. Aquí si la validación falla
 * se reporta y se devuelve el dato crudo casteado: peor es quedarse sin página.
 */
export function reportarDesviacion(nombre: string, error: unknown): void {
  if (import.meta.env.DEV) {
    const detalle =
      error && typeof error === "object" && "issues" in error
        ? error.issues
        : error;
    console.warn(
      `[api] La respuesta de "${nombre}" no casa con su esquema.`,
      detalle,
    );
  }
}

export function parseResponse<TSchema extends z.ZodType>(
  nombre: string,
  schema: TSchema,
  data: unknown,
): z.output<TSchema> {
  const r = schema.safeParse(data);
  if (r.success) return r.data;
  reportarDesviacion(nombre, r.error);
  return data as z.output<TSchema>;
}

/**
 * Convierte cualquier error de Query/axios en un texto seguro para renderizar.
 */
/**
 * El codigo HTTP de un error de axios, sin arrastrar su tipo.
 *
 * Las paginas de sesion ramifican por 401, 403, 409 y 429, y hasta ahora
 * cada una lo leia a mano sobre un `catch (error)` sin tipo.
 */
export function estadoDeError(error: unknown): number | undefined {
  return (error as { response?: { status?: number } } | null)?.response?.status;
}

/**
 * El `message` de una respuesta correcta del backend.
 *
 * No pasa por un esquema: es el texto que la API manda para enseñarle al
 * usuario, y puede no venir.
 */
export function mensajeDeRespuesta(
  respuesta: unknown,
  porDefecto: string,
): string {
  const mensaje = (respuesta as { message?: unknown } | null)?.message;
  return typeof mensaje === "string" && mensaje.trim() ? mensaje : porDefecto;
}

/**
 * El `access_token` de una respuesta de sesion, si viene.
 *
 * Lo leen `authService.login` y el `login` de `AuthContext`, los dos sobre
 * el dato crudo. Aqui en vez de en cada sitio para que "token vacio" y "sin
 * token" signifiquen lo mismo en los dos.
 */
export function tokenDeRespuesta(respuesta: unknown): string | undefined {
  if (!esRegistro(respuesta)) return undefined;
  const token = respuesta.access_token;
  return typeof token === "string" && token ? token : undefined;
}

/**
 * El error que la página debe enseñar, sabiendo si ya tiene datos.
 *
 * Al volver a una página se pinta lo que había en memoria y se pide de nuevo por
 * detrás. Si esa petición no llega —sin red, o el servidor caído—, lo que había
 * sigue valiendo. Un 4xx sí es una respuesta: ya no existe o ya no se puede ver.
 */
export function errorVisible(error: unknown, hayDatos: boolean): unknown {
  const estado = estadoDeError(error);
  const noLlego = estado === undefined || estado >= 500;
  return hayDatos && noLlego ? null : error;
}

/** Una cabecera de la respuesta de error, por ejemplo `retry-after`. */
export function cabeceraDeError(
  error: unknown,
  nombre: string,
): string | undefined {
  const cabeceras = (
    error as { response?: { headers?: Record<string, unknown> } } | null
  )?.response?.headers;
  const valor = cabeceras?.[nombre];
  return typeof valor === "string" ? valor : undefined;
}

export function mensajeDeError(
  error: unknown,
  porDefecto = "Error al cargar los datos",
): string | null {
  if (!error) return null;
  if (typeof error === "string") return error;

  if (typeof error === "object") {
    const conRespuesta = error as {
      message?: unknown;
      response?: { data?: { message?: unknown } };
    };
    const mensajeApi = conRespuesta.response?.data?.message;
    if (typeof mensajeApi === "string" && mensajeApi.trim()) return mensajeApi;
    if (Array.isArray(mensajeApi) && mensajeApi.length > 0) {
      return mensajeApi.join(", ");
    }
    if (
      typeof conRespuesta.message === "string" &&
      conRespuesta.message.trim()
    ) {
      return conRespuesta.message;
    }
  }

  return porDefecto;
}

/**
 * Saca el array de una respuesta, sea cual sea su envoltorio.
 */
// oxlint-disable-next-line @typescript-eslint/no-explicit-any
export function desempaquetarLista<T = any>(respuesta: unknown): T[] {
  const obj =
    respuesta && typeof respuesta === "object"
      ? (respuesta as Record<string, unknown>)
      : null;
  const subData =
    obj?.data && typeof obj.data === "object" && !Array.isArray(obj.data)
      ? (obj.data as Record<string, unknown>)
      : null;

  const candidatos: unknown[] = [
    respuesta,
    obj?.data,
    subData?.data,
    obj?.items,
    subData?.items,
    obj?.paquetes,
    subData?.paquetes,
    obj?.mayoristas,
    subData?.mayoristas,
    obj?.usuarios,
    subData?.usuarios,
  ];
  const encontrado = candidatos.find(Array.isArray);
  return (encontrado as T[] | undefined) ?? [];
}

/**
 * Saca datos y paginación de una respuesta paginada.
 */
// oxlint-disable-next-line @typescript-eslint/no-explicit-any
export function desempaquetarPaginado<T = any>(
  respuesta: unknown,
  limit?: number,
): RespuestaPaginada<T> {
  const obj =
    respuesta && typeof respuesta === "object"
      ? (respuesta as Record<string, unknown>)
      : null;

  const cuerpoRaw =
    obj && !Array.isArray(obj.data) && obj.data !== undefined ? obj.data : obj;
  const cuerpo =
    cuerpoRaw && typeof cuerpoRaw === "object" && !Array.isArray(cuerpoRaw)
      ? (cuerpoRaw as Record<string, unknown>)
      : null;

  const paginacionObj =
    (cuerpo?.pagination && typeof cuerpo.pagination === "object"
      ? (cuerpo.pagination as Record<string, unknown>)
      : null) ??
    (obj?.pagination && typeof obj.pagination === "object"
      ? (obj.pagination as Record<string, unknown>)
      : null) ??
    {};

  const data = desempaquetarLista<T>(respuesta);

  const totalItemsRaw =
    paginacionObj.totalItems ?? cuerpo?.totalItems ?? cuerpo?.total;
  const totalPagesRaw = paginacionObj.totalPages ?? cuerpo?.totalPages;

  const totalItems =
    totalItemsRaw !== undefined && totalItemsRaw !== null
      ? Number(totalItemsRaw) || 0
      : data.length;
  const totalPages =
    totalPagesRaw !== undefined && totalPagesRaw !== null
      ? Number(totalPagesRaw) || 0
      : totalItems && limit
        ? Math.ceil(totalItems / limit)
        : 0;

  return {
    data,
    totalPages,
    totalItems,
  };
}
