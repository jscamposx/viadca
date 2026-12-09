import { sanitizeMoneda } from "@/shared/utils/priceUtils";
import { formatDateForBackend } from "@/shared/utils/dateHelpers";
import type {
  DatosDeFormularioDePaquete,
  DestinoParaBackend,
  NumeroDeFormulario,
} from "@/features/admin/packageFormTypes";
import type { ImagenParaBackend } from "@/features/admin/utils/packageImages";
import type { HotelDePaquete } from "@/features/package";

/**
 * Del formulario al cuerpo del POST de creación.
 *
 * Puro, y separado del hook, porque es donde más fácil se cuela un error
 * silencioso: un campo que se manda como `""` en vez de `null`, o un
 * destino sin país que el backend rechaza con un 400 poco claro.
 */

const numeroOpcional = (valor?: NumeroDeFormulario) => {
  if (valor === null || valor === undefined || valor === "") return null;
  const n = parseFloat(String(valor));
  return Number.isNaN(n) ? null : n;
};

const textoOpcional = (valor?: string | null) =>
  valor && String(valor).trim() !== "" ? valor : null;

/**
 * Parte un display tipo "Guadalajara, Jalisco, México".
 *
 * Con dos partes el segundo trozo se toma como país, no como estado:
 * "Cancún, México" es lo normal, "Cancún, Quintana Roo" sin país no.
 */
export const partirDisplay = (display?: string | null) => {
  const crudo = (display || "").trim();
  if (!crudo) return { ciudad: "", estado: null, pais: null };

  const partes = crudo
    .split(",")
    .map((p) => p.trim())
    .filter(Boolean);

  if (partes.length === 1)
    return { ciudad: partes[0] ?? "", estado: null, pais: null };
  if (partes.length === 2)
    return { ciudad: partes[0] ?? "", estado: null, pais: partes[1] ?? null };
  return {
    ciudad: partes[0] ?? "",
    estado: partes[1] || null,
    pais: partes[partes.length - 1] || null,
  };
};

/** Lo que se sabe de un destino antes de armarlo: nombres sueltos. */
type DetalleDeDestino = {
  name?: string | null;
  ciudad?: string | null;
  estado?: string | null;
  pais?: string | null;
};

const construirDestino = (
  display: string | null | undefined,
  lat: NumeroDeFormulario | undefined,
  lng: NumeroDeFormulario | undefined,
  orden: number,
  detalle?: DetalleDeDestino | null,
  paisPorDefecto?: string | null,
): DestinoParaBackend | null => {
  const latNum = numeroOpcional(lat);
  const lngNum = numeroOpcional(lng);
  if (latNum === null || lngNum === null) return null;

  const nombre = display || detalle?.name || detalle?.ciudad || "";
  const partido = partirDisplay(nombre);
  // `detalle.ciudad` a veces trae el display entero, no solo la ciudad.
  const detallePartido = detalle?.ciudad ? partirDisplay(detalle.ciudad) : null;

  return {
    ciudad:
      detalle?.ciudad ||
      detalle?.name ||
      detallePartido?.ciudad ||
      partido.ciudad ||
      "",
    estado: detalle?.estado || detallePartido?.estado || partido.estado || null,
    pais:
      detalle?.pais ||
      detallePartido?.pais ||
      partido.pais ||
      paisPorDefecto ||
      null,
    destino_lat: latNum,
    destino_lng: lngNum,
    orden,
  };
};

/**
 * Los destinos del paquete, en orden, con el principal primero.
 *
 * Devuelve también el índice del primero sin país en vez de lanzar: el
 * mensaje de error es cosa de quien tiene el `notify` a mano.
 */
export const construirDestinos = (formData: DatosDeFormularioDePaquete) => {
  const paisPorDefecto =
    (formData.destino_pais && String(formData.destino_pais).trim()) ||
    partirDisplay(formData.destino).pais ||
    null;

  const detallados = formData.additionalDestinationsDetailed || [];
  const secundarios = detallados.length
    ? detallados.map((d, i) =>
        construirDestino(
          d.ciudad || d.name,
          d.lat ?? d.destino_lat,
          d.lng ?? d.destino_lng,
          i + 2,
          d,
          paisPorDefecto,
        ),
      )
    : (formData.additionalDestinations || []).map((d, i) =>
        construirDestino(d.name, d.lat, d.lng, i + 2, d, paisPorDefecto),
      );

  const destinos = [
    construirDestino(
      formData.destino,
      formData.destino_lat,
      formData.destino_lng,
      1,
      {
        ciudad: formData.destino_ciudad,
        estado: formData.destino_estado,
        pais: formData.destino_pais,
        name: formData.destino,
      },
      paisPorDefecto,
    ),
    ...secundarios,
  ]
    // Con `Boolean` a secas el tipo se queda en `(Destino | null)[]`: un
    // destino sin coordenadas se descarta, y eso hay que decirlo.
    .filter((d): d is DestinoParaBackend => d !== null)
    .map((d, i) => ({ ...d, orden: i + 1 }));

  const sinPais = destinos.findIndex(
    (d) => !d.pais || String(d.pais).trim() === "",
  );

  return { destinos, indiceSinPais: sinPais };
};

/** Entero positivo o `null`. El backend no acepta 0 personas. */
export const personasParaBackend = (valor?: NumeroDeFormulario) => {
  const n = parseInt(String(valor ?? ""), 10);
  return Number.isNaN(n) || n <= 0 ? null : n;
};

/** El cuerpo completo del POST de creación. */
export const construirPayloadDeCreacion = ({
  formData,
  destinos,
  imagenes,
  hotel,
}: {
  formData: DatosDeFormularioDePaquete;
  destinos: DestinoParaBackend[];
  imagenes: ImagenParaBackend[];
  hotel: HotelDePaquete | null;
}) => ({
  titulo: formData.titulo,
  origen: formData.origen,
  origen_lat: parseFloat(String(formData.origen_lat)),
  origen_lng: parseFloat(String(formData.origen_lng)),
  fecha_inicio: formatDateForBackend(formData.fecha_inicio),
  fecha_fin: formatDateForBackend(formData.fecha_fin),
  incluye: textoOpcional(formData.incluye),
  no_incluye: textoOpcional(formData.no_incluye),
  requisitos: textoOpcional(formData.requisitos),
  precio_total: parseFloat(String(formData.precio_total)),
  personas: personasParaBackend(formData.personas),
  precio_vuelo: numeroOpcional(formData.precio_vuelo),
  precio_hospedaje: numeroOpcional(formData.precio_hospedaje),
  moneda: sanitizeMoneda(formData.moneda),
  descuento: numeroOpcional(formData.descuento),
  anticipo: numeroOpcional(formData.anticipo),
  notas: textoOpcional(formData.notas),
  activo: formData.activo,
  esPublico: formData.esPublico !== undefined ? formData.esPublico : true,
  tipoAcceso:
    formData.tipoAcceso || (formData.esPublico ? "publico" : "privado"),
  usuariosAutorizadosIds: formData.usuariosAutorizadosIds || [],
  mayoristasIds: formData.mayoristasIds,
  itinerario_texto: formData.itinerario_texto || "",
  destinos,
  imagenes,
  hotel,
  favorito: !!formData.favorito,
});

/** El orden visible manda: se renumera antes de enviar nada. */
export const renumerarImagenes = <T>(imagenes?: T[] | null) =>
  (imagenes || []).map((img, i) => ({ ...img, orden: i + 1 }));
