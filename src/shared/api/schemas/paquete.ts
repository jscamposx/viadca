import { z } from "zod";

/**
 * Esquemas del dominio Paquete (claves en español tal como viajan por el cable).
 *
 * Ojo con las columnas `numeric`/`decimal` de Postgres: el backend las manda a
 * veces como número y a veces como string ("15999.00").
 */
const idFlexible = z.union([z.string(), z.number()]);
const numeroOCadena = z.union([z.number(), z.string()]).nullable().optional();

export const DestinoSchema = z.looseObject({
  id: idFlexible.optional(),
  ciudad: z.string().nullable().optional(),
  estado: z.string().nullable().optional(),
  pais: z.string().nullable().optional(),
  destino: z.string().nullable().optional(),
  orden: z.number().nullable().optional(),
  lat: numeroOCadena,
  lng: numeroOCadena,
  // Los nombres con prefijo son los que escribe el formulario de paquete y
  // los que lee el mapa; el backend devuelve unos u otros segun el endpoint.
  destino_lat: numeroOCadena,
  destino_lng: numeroOCadena,
});

export const PaqueteSchema = z.looseObject({
  id: idFlexible.optional(),
  codigoUrl: z.string().nullable().optional(),
  titulo: z.string().nullable().optional(),
  activo: z.boolean().optional(),
  esPublico: z.boolean().optional(),
  favorito: z.boolean().optional(),
  moneda: z.string().nullable().optional(),
  precio_total: numeroOCadena,
  precio_vuelo: numeroOCadena,
  precio_hospedaje: numeroOCadena,
  descuento: numeroOCadena,
  anticipo: numeroOCadena,
  duracion_dias: numeroOCadena,
  duracion_noches: numeroOCadena,
  destino: z.string().nullable().optional(),
  personas: numeroOCadena,
  primera_imagen: z.string().nullable().optional(),
  destinos: z.array(DestinoSchema).nullable().optional(),
});

export const ListaPaquetesSchema = z.array(PaqueteSchema);

export const PaquetesStatsSchema = z.looseObject({
  total: z.number().nullable().optional(),
  paquetes: z.number().nullable().optional(),
  activos: z.number().nullable().optional(),
  inactivos: z.number().nullable().optional(),
});

export type Destino = z.infer<typeof DestinoSchema>;
export type Paquete = z.infer<typeof PaqueteSchema>;
export type PaquetesStats = z.infer<typeof PaquetesStatsSchema>;
