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

/** Una foto de Pexels. Solo los campos que esta app lee. */
export const PexelsPhotoSchema = z.looseObject({
  id: z.union([z.string(), z.number()]),
  width: z.number().optional(),
  height: z.number().optional(),
  url: z.string().optional(),
  photographer: z.string().optional(),
  alt: z.string().optional(),
  src: z
    .looseObject({
      original: z.string().optional(),
      large2x: z.string().optional(),
      large: z.string().optional(),
      medium: z.string().optional(),
      small: z.string().optional(),
      landscape: z.string().optional(),
      tiny: z.string().optional(),
    })
    .catch({}),
});

export const PexelsBusquedaSchema = z.looseObject({
  photos: z.array(PexelsPhotoSchema).catch([]),
});

/**
 * Una lectura de OpenWeather, igual para el tiempo actual y para cada
 * entrada del pronóstico. `main` y `weather` llevan `.catch()` porque la
 * ficha de paquete los pinta sin preguntar: un cambio ahí dejaba la
 * pantalla en blanco, no sin clima.
 */
export const OpenWeatherReadingSchema = z.looseObject({
  dt: z.number().catch(0),
  main: z
    .looseObject({
      temp: z.number().catch(0),
      humidity: z.number().catch(0),
      pressure: z.number().catch(0),
      feels_like: z.number().optional(),
      temp_min: z.number().optional(),
      temp_max: z.number().optional(),
    })
    .catch({ temp: 0, humidity: 0, pressure: 0 }),
  weather: z
    .array(
      z.looseObject({
        id: z.number().optional(),
        main: z.string().optional(),
        description: z.string().catch(""),
        icon: z.string().catch(""),
      }),
    )
    .catch([]),
  wind: z
    .looseObject({ speed: z.number().catch(0), deg: z.number().optional() })
    .optional(),
  visibility: z.number().optional(),
  name: z.string().optional(),
  sys: z.looseObject({ country: z.string().optional() }).optional(),
});

export const OpenWeatherForecastSchema = z.looseObject({
  list: z.array(OpenWeatherReadingSchema).catch([]),
});

export type CloudinaryUpload = z.infer<typeof CloudinaryUploadSchema>;
export type NominatimItem = z.infer<typeof NominatimItemSchema>;
export type PexelsPhoto = z.infer<typeof PexelsPhotoSchema>;
export type OpenWeatherReading = z.infer<typeof OpenWeatherReadingSchema>;
