import type { Destino, Paquete } from "@/shared/api/schemas/paquete";
import type { ImageLikeObject } from "@/shared/utils/imageUtils";

/**
 * Las formas que la vista de detalle lee de un paquete.
 *
 * `PaqueteSchema` es un `looseObject` y declara solo lo que comparten el
 * listado y el panel. El detalle lee además el hotel, el itinerario, la
 * galería y los mayoristas, que el backend manda anidados. Van aquí,
 * explícitos y en un solo sitio, en vez de repetidos como `any` en los ocho
 * componentes que los consumen.
 */

/**
 * Una imagen de galería.
 *
 * Es la misma forma que usa `shared/utils/imageUtils` para resolver una URL:
 * tener dos habria dejado al resolvedor y a la galeria discrepando sobre si
 * `orden` puede ser `null`.
 */
export type ImagenDePaquete = ImageLikeObject;

/** El hotel del paquete. */
export type HotelDePaquete = {
  id?: string | number;
  nombre?: string | null;
  estrellas?: number | string | null;
  total_calificaciones?: number | string | null;
  isCustom?: boolean;
  imagenes?: ImagenDePaquete[] | null;
};

/** Un día del itinerario. `dia` es el nombre viejo de `dia_numero`. */
export type DiaDeItinerario = {
  id?: string | number;
  dia_numero?: number | string | null;
  dia?: number | string | null;
  descripcion?: string | null;
};

/** Un mayorista asociado al paquete. */
export type MayoristaDePaquete = {
  id?: string | number;
  nombre?: string | null;
  clave?: string | null;
  tipo_producto?: string | null;
  tipos_productos?: string[] | null;
};

/** Un destino del paquete: la forma del esquema, sin añadidos. */
export type DestinoDePaquete = Destino;

/**
 * Los campos que el backend agrega al servir el catálogo.
 *
 * No son del paquete en sí: son el resultado de aplanar sus relaciones para
 * que una tarjeta se pinte sin otra petición. El esquema no los declara.
 */
export type CamposDeCatalogo = {
  tipo_producto?: string | null;
  tipo?: string | null;
  mayoristas_tipos?: string[] | null;
  continente?: string | null;
  reservas?: number | null;
  precio_descuento?: number | string | null;
  en_oferta?: boolean | null;
  destino_pais?: string | null;
  destino_estado?: string | null;
  destino_ciudad?: string | null;
  destinos_nombres?: string | null;
  duracion_texto?: string | null;
  duracion?: string | null;
};

/** El paquete tal como lo pinta una tarjeta de listado. */
export type PaqueteDeCatalogo = Paquete & CamposDeCatalogo;

/** El paquete tal como lo consume la vista de detalle. */
export type PaqueteDetallado = Paquete &
  CamposDeCatalogo & {
    hotel?: HotelDePaquete | null;
    itinerarios?: DiaDeItinerario[] | null;
    itinerario?: DiaDeItinerario[] | null;
    imagenes?: ImagenDePaquete[] | null;
    mayoristas?: MayoristaDePaquete[] | null;
    mayoristasDetalle?: MayoristaDePaquete[] | null;
    requisitos?: string | string[] | null;
    notas?: string | null;
    incluye?: string | null;
    no_incluye?: string | null;
    origen?: string | null;
    origen_lat?: number | string | null;
    origen_lng?: number | string | null;
    destino_lat?: number | string | null;
    destino_lng?: number | string | null;
    fecha_inicio?: string | null;
    fecha_fin?: string | null;
    precio_original?: number | string | null;
    tipoAcceso?: string | null;
    usuariosAutorizados?: { id: string | number }[] | null;
    usuariosAutorizadosIds?: (string | number)[] | null;
    mayoristasIds?: (string | number)[] | null;
  };
