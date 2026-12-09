import { z } from "zod";

/**
 * Las respuestas de las APIs que no son nuestras.
 *
 * Aquí no se puede "endurecer un esquema que ya existe", que es lo que
 * decía el plan para los avisos `no-unsafe-*`: **para estas no había
 * ninguno**. Y la causa de los `any` no era `parseResponse` sino
 * `response.json()`, que el DOM tipa como `Promise<any>`.
 *
 * Siguen la misma convención que los esquemas del backend propio:
 * `looseObject` y casi todo opcional, porque un campo nuevo o ausente en
 * Cloudinary o en Nominatim no debe dejar sin imagen ni sin mapa a nadie
 * (excepción 7 de CLAUDE.md). Lo que aportan no es rechazar respuestas:
 * es que el consumidor lea campos con tipo en vez de `any`.
 */

/** La respuesta de subida de Cloudinary. */
export const CloudinaryUploadSchema = z.looseObject({
  secure_url: z.string().nullable().optional(),
  url: z.string().nullable().optional(),
  public_id: z.string().nullable().optional(),
  format: z.string().nullable().optional(),
  bytes: z.number().nullable().optional(),
  width: z.number().nullable().optional(),
  height: z.number().nullable().optional(),
});

/**
 * Un resultado de Nominatim. `lat`/`lon` llegan como **texto**, no como
 * número, y por eso el consumidor les pasa un `parseFloat`.
 */
export const NominatimItemSchema = z.looseObject({
  lat: z.string().nullable().optional(),
  lon: z.string().nullable().optional(),
  display_name: z.string().nullable().optional(),
  place_id: z.union([z.string(), z.number()]).nullable().optional(),
  address: z.record(z.string(), z.string().optional()).nullable().optional(),
});

export const NominatimListaSchema = z.array(NominatimItemSchema);

export type CloudinaryUpload = z.infer<typeof CloudinaryUploadSchema>;
export type NominatimItem = z.infer<typeof NominatimItemSchema>;
