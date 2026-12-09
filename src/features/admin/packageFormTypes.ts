import { aTexto } from "@/shared/utils/aTexto";
import type { ImagenDeFormulario } from "@/features/admin/utils/packageImages";
import type { HotelDePaquete, MayoristaDePaquete } from "@/features/package";
import type { Destino } from "@/shared/api/schemas/paquete";

/**
 * La forma de los valores del formulario de paquete.
 *
 * `PaqueteFormSchema` valida el objeto entero en un `superRefine` y no da
 * un tipo Zod a cada campo —hay una razón, y está en `CLAUDE.md`: un tipo
 * por campo hace que una clave ausente falle en el tipo antes de llegar a
 * la comprobación, y el administrador lee "Invalid input" en vez de "La
 * fecha de inicio es obligatoria". Así que `z.infer` no sirve de nada aquí
 * y la forma se escribe una vez, en este archivo.
 *
 * Los numéricos admiten cadena porque vienen de un `<input>`, y `null`
 * porque así los deja `FORMULARIO_VACIO` cuando están vacíos.
 */

/** Lo que vale un campo de dinero o de cantidad mientras se teclea. */
export type NumeroDeFormulario = number | string | null;

/**
 * Leer uno de esos campos como número, para los cálculos.
 *
 * Reproduce exactamente lo que hacía `parseFloat(valor || 0)` repartido
 * por `PricingForm`, que era un `parseFloat` sobre un `any`: **vacío y
 * `null` dan 0, y un texto que no es número da `NaN`**, que es con lo
 * que ramifican los `isNaN` de alrededor. El `|| "0"` no es decorativo:
 * sin él, `null` daría `NaN` en vez de 0 y el total se quedaría vacío.
 */
export const aNumeroDeFormulario = (
  valor: NumeroDeFormulario | undefined,
): number => Number.parseFloat(aTexto(valor) || "0");

/** Lo mismo para una cantidad entera, como el número de personas. */
export const aEnteroDeFormulario = (
  valor: NumeroDeFormulario | undefined,
): number => Number.parseInt(aTexto(valor) || "0", 10);

/** Un destino secundario en la forma vieja, la que lee el mapa. */
export type DestinoAdicional = {
  name: string;
  lat: number;
  lng: number;
};

/** Un destino secundario en la forma nueva, la que prefiere el payload. */
export type DestinoAdicionalDetallado = {
  ciudad: string;
  estado?: string | null;
  pais?: string | null;
  name?: string | null;
  /** Sin coordenadas el destino se descarta en vez de mandarse a medias. */
  lat?: number | null;
  lng?: number | null;
  destino_lat?: NumeroDeFormulario;
  destino_lng?: NumeroDeFormulario;
};

export type DatosDeFormularioDePaquete = {
  titulo: string;
  fecha_inicio: string;
  fecha_fin: string;
  incluye: string | null;
  no_incluye: string | null;
  requisitos: string | null;
  descuento: NumeroDeFormulario;
  anticipo: NumeroDeFormulario;
  precio_total: NumeroDeFormulario;
  personas: NumeroDeFormulario;
  precio_vuelo: NumeroDeFormulario;
  precio_hospedaje: NumeroDeFormulario;
  /** Derivado: el total antes del descuento. No viaja al backend. */
  precio_original: NumeroDeFormulario;
  notas: string | null;
  itinerario_texto: string;
  activo: boolean;
  esPublico: boolean;
  tipoAcceso: string;
  usuariosAutorizadosIds: (string | number)[];
  origen: string;
  origen_lat: NumeroDeFormulario;
  origen_lng: NumeroDeFormulario;
  destino: string;
  destino_lat: NumeroDeFormulario;
  destino_lng: NumeroDeFormulario;
  destino_ciudad: string;
  destino_estado: string;
  destino_pais: string;
  additionalDestinations: DestinoAdicional[];
  additionalDestinationsDetailed: DestinoAdicionalDetallado[];
  destinos: Destino[];
  imagenes: ImagenDeFormulario[];
  hotel: HotelDePaquete | null;
  mayoristas: MayoristaDePaquete[];
  mayoristasIds: (string | number)[];
  moneda: string;
  favorito: boolean;
};

/** Un destino ya listo para el cuerpo de la petición. */
export type DestinoParaBackend = {
  ciudad: string;
  estado: string | null;
  pais: string | null;
  destino_lat: number;
  destino_lng: number;
  orden: number;
};
