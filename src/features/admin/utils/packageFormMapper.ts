import { sanitizeMoneda } from "@/shared/utils/priceUtils";
import { formatDateForInput } from "@/shared/utils/dateHelpers";
import type {
  DatosDeFormularioDePaquete,
  NumeroDeFormulario,
} from "@/features/admin/packageFormTypes";
import type { ImagenDeFormulario } from "@/features/admin/utils/packageImages";
import type {
  DiaDeItinerario,
  ImagenDePaquete,
  PaqueteDetallado,
} from "@/features/package";
import { clonarPorJson } from "@/shared/utils/jsonSeguro";

/**
 * Traducción entre el paquete que manda el backend y el formulario.
 *
 * Es una función pura a propósito: era un `useEffect` de 178 líneas
 * dentro de `usePackageForm`, donde no se podía probar ni leer sin
 * cargar el hook entero. Aquí se puede hacer lo uno y lo otro.
 *
 * Las claves se quedan en español porque son las del cable (excepción 6
 * de CLAUDE.md).
 */

export const FORMULARIO_VACIO: DatosDeFormularioDePaquete = {
  titulo: "",
  fecha_inicio: "",
  fecha_fin: "",
  incluye: null,
  no_incluye: null,
  requisitos: null,
  descuento: "",
  anticipo: null,
  precio_total: "",
  personas: "",
  precio_vuelo: "",
  precio_hospedaje: "",
  precio_original: "",
  notas: null,
  itinerario_texto: "",
  activo: true,
  esPublico: true,
  tipoAcceso: "publico",
  usuariosAutorizadosIds: [],
  origen: "Durango, México",
  origen_lat: 24.0277,
  origen_lng: -104.6532,
  destino: "",
  destino_lat: null,
  destino_lng: null,
  destino_ciudad: "",
  destino_estado: "",
  destino_pais: "",
  // `additionalDestinations` es la forma vieja ({name,lat,lng}); la
  // `...Detailed` la nueva. Conviven porque el mapa sigue leyendo la
  // primera y el payload prefiere la segunda.
  additionalDestinations: [],
  additionalDestinationsDetailed: [],
  destinos: [],
  imagenes: [],
  hotel: null,
  mayoristas: [],
  mayoristasIds: [],
  moneda: "MXN",
  favorito: false,
};

/** Los itinerarios llegan como filas y se editan como un solo textarea. */
export const itinerarioATexto = (itinerarios?: DiaDeItinerario[] | null) => {
  if (!Array.isArray(itinerarios) || itinerarios.length === 0) return "";
  return [...itinerarios]
    .sort((a, b) => Number(a.dia_numero ?? 0) - Number(b.dia_numero ?? 0))
    .map((item) => `DÍA ${item.dia_numero}: ${item.descripcion}`)
    .join("\n\n");
};

/** Una imagen del backend, con la URL ya resuelta para pintarla. */
const imagenDelBackend = (
  img: ImagenDePaquete,
  indice: number,
): ImagenDeFormulario => {
  let url;
  if (img.cloudinary_url) {
    url = img.cloudinary_url;
  } else if (img.contenido?.startsWith("http")) {
    url = img.contenido;
  } else {
    url = `${import.meta.env.VITE_API_URL}/uploads/${img.contenido}`;
  }

  return {
    id: img.id || `img-${indice}`,
    url,
    orden: img.orden || indice + 1,
    tipo: img.tipo || (img.cloudinary_url ? "cloudinary" : "url"),
    isUploaded: img.tipo === "cloudinary",
    file: null,
    cloudinary_public_id: img.cloudinary_public_id || null,
    cloudinary_url:
      img.cloudinary_url || (img.tipo === "cloudinary" ? url : null),
    // Hace falta para comparar contra el original al armar el PATCH.
    originalContent: img.contenido,
  };
};

/** Entero positivo o cadena vacía; nunca `NaN` ni `0`. */
const personasDelBackend = (valor?: NumeroDeFormulario) => {
  const n = parseInt(String(valor ?? ""), 10);
  return Number.isNaN(n) || n <= 0 ? "" : String(n);
};

/** Número o cadena vacía, conservando el 0 (que sí es un precio válido). */
const numeroOVacio = (valor?: NumeroDeFormulario) =>
  valor === null || valor === undefined ? "" : String(valor);

/**
 * El precio antes del descuento. No viaja por el cable: se reconstruye
 * sumando el descuento al total, que es lo que el backend guardó.
 */
const precioOriginal = (paquete: PaqueteDetallado) => {
  const descuento = parseFloat(String(paquete.descuento ?? ""));
  if (!descuento || descuento <= 0) return paquete.precio_total || "";
  return (
    parseFloat(String(paquete.precio_total ?? 0)) +
    parseFloat(String(paquete.descuento ?? 0))
  ).toString();
};

/** Solo los destinos secundarios que tienen coordenadas sirven en el mapa. */
const destinosSecundarios = (paquete: PaqueteDetallado) =>
  (paquete.destinos || [])
    .slice(1)
    .filter((d) => d.destino_lat && d.destino_lng);

/** El nombre que se enseña del primer destino, si el backend no manda uno. */
export const displayDeDestino = (paquete: PaqueteDetallado) => {
  const primero = paquete.destinos?.[0] || {};
  return (
    primero.destino ||
    [primero.ciudad, primero.estado, primero.pais].filter(Boolean).join(", ") ||
    paquete.destino ||
    ""
  );
};

/** Paquete del backend → valores del formulario. */
export const paqueteAFormulario = (
  paquete?: PaqueteDetallado | null,
): DatosDeFormularioDePaquete => {
  if (!paquete) return { ...FORMULARIO_VACIO };

  const primerDestino = paquete.destinos?.[0] || {};
  const secundarios = destinosSecundarios(paquete);

  return {
    ...FORMULARIO_VACIO,
    titulo: paquete.titulo || "",
    fecha_inicio: formatDateForInput(paquete.fecha_inicio),
    fecha_fin: formatDateForInput(paquete.fecha_fin),
    incluye: paquete.incluye || "",
    no_incluye: paquete.no_incluye || "",
    requisitos: Array.isArray(paquete.requisitos)
      ? paquete.requisitos.join("\n")
      : paquete.requisitos || "",
    descuento: paquete.descuento || "",
    anticipo: paquete.anticipo || "",
    precio_total: paquete.precio_total || "",
    personas: personasDelBackend(paquete.personas),
    precio_vuelo: numeroOVacio(paquete.precio_vuelo),
    precio_hospedaje: numeroOVacio(paquete.precio_hospedaje),
    precio_original: precioOriginal(paquete),
    notas: paquete.notas || "",
    itinerario_texto: itinerarioATexto(paquete.itinerarios),
    activo: paquete.activo !== undefined ? paquete.activo : true,
    esPublico: paquete.esPublico !== undefined ? paquete.esPublico : true,
    tipoAcceso:
      paquete.tipoAcceso || (paquete.esPublico ? "publico" : "privado"),
    usuariosAutorizadosIds: paquete.usuariosAutorizados
      ? paquete.usuariosAutorizados.map((u) => u.id)
      : paquete.usuariosAutorizadosIds || [],
    origen: paquete.origen || FORMULARIO_VACIO.origen,
    origen_lat: paquete.origen_lat || FORMULARIO_VACIO.origen_lat,
    origen_lng: paquete.origen_lng || FORMULARIO_VACIO.origen_lng,
    destino: displayDeDestino(paquete),
    destino_lat: primerDestino.destino_lat || paquete.destino_lat || null,
    destino_lng: primerDestino.destino_lng || paquete.destino_lng || null,
    destino_ciudad: primerDestino.ciudad || "",
    destino_estado: primerDestino.estado || "",
    destino_pais: primerDestino.pais || "",
    additionalDestinations: secundarios.map((d) => ({
      name:
        d.destino ||
        d.ciudad ||
        [d.ciudad, d.estado].filter(Boolean).join(", ") ||
        "Destino",
      lat: parseFloat(String(d.destino_lat)),
      lng: parseFloat(String(d.destino_lng)),
    })),
    additionalDestinationsDetailed: secundarios.map((d) => ({
      ciudad: d.ciudad || d.destino || "",
      estado: d.estado || "",
      pais: d.pais || "",
      lat: parseFloat(String(d.destino_lat)),
      lng: parseFloat(String(d.destino_lng)),
    })),
    destinos: paquete.destinos || [],
    imagenes: (paquete.imagenes || []).map(imagenDelBackend),
    hotel: paquete.hotel || null,
    mayoristas: paquete.mayoristas || [],
    mayoristasIds: paquete.mayoristas
      ? paquete.mayoristas
          .map((m) => m.id)
          .filter((id): id is string | number => id != null)
      : paquete.mayoristasIds || [],
    moneda: sanitizeMoneda(paquete.moneda),
    favorito: !!paquete.favorito,
  };
};

/**
 * La copia contra la que se compara al armar el PATCH.
 *
 * Lleva el itinerario ya aplanado a texto porque el formulario lo edita
 * así; si no, cada guardado vería un cambio donde no lo hay.
 */
export const paqueteOriginalParaPatch = (paquete: PaqueteDetallado) =>
  clonarPorJson({
    ...paquete,
    itinerario_texto:
      itinerarioATexto(paquete.itinerarios) || paquete.itinerario_texto || "",
  });
