import { aTexto } from "./aTexto";
import { esRegistro, comoArray, comoRegistros } from "./esRegistro";
import { isNewImage, type ImageLikeObject } from "./imageUtils";
import { sanitizeMoneda } from "./priceUtils";
import { formatDateForBackend } from "./dateHelpers";

export type AnyRecord = Record<string, unknown>;

/**
 * Tres lectores para las claves de un `AnyRecord`.
 *
 * `AnyRecord` era `Record<string, any>`, y ese unico `any` producia **98 de
 * los 287 avisos `no-unsafe-*` del repo**, el 34%, todos en este archivo.
 * No eran cerrables endureciendo los esquemas Zod, que es lo que el plan
 * daba por supuesto: aqui no se valida una respuesta, se comparan dos
 * objetos del formulario clave por clave, y la forma es generica por
 * diseño.
 *
 * Con `unknown` el compilador obliga a decir que se espera en cada lectura,
 * y "lo que no es lo esperado cuenta como vacio" es justamente lo que el
 * codigo ya hacia con `|| []` y `|| ""`.
 */
/**
 * Las imagenes. `ImageLikeObject` tiene todos sus campos opcionales, asi
 * que un registro cualquiera lo satisface en estructura; comprobar cada
 * campo de cada imagen en cada comparacion seria validar dos veces lo que
 * el esquema Zod ya mira al entrar.
 */
const comoImagenes = (valor: unknown): ImageLikeObject[] =>
  comoRegistros(valor);

export interface ImageChangeAnalysis {
  hasChanges: boolean;
  type: "NO_CHANGES" | "ORDER_ONLY" | "FULL_UPDATE";
  reason: string;
  details?: {
    hasNewImages: boolean;
    hasOrderChanges: boolean;
  };
}

export const getDifferences = (
  original: AnyRecord | null | undefined,
  current: AnyRecord,
  excludeFields: string[] = [],
): AnyRecord => {
  const differences: AnyRecord = {};

  const defaultExcludeFields = ["id", "created_at", "updated_at", "url"];
  const fieldsToExclude = [...defaultExcludeFields, ...excludeFields];

  Object.keys(current).forEach((key) => {
    if (fieldsToExclude.includes(key)) return;

    const originalValue = original?.[key];
    const currentValue = current[key];

    if (!isEqual(originalValue, currentValue)) {
      differences[key] = currentValue;
    }
  });

  return differences;
};

const isEqual = (a: unknown, b: unknown): boolean => {
  if (a === null && b === null) return true;
  if (a === undefined && b === undefined) return true;
  if (a === null && b === undefined) return true;
  if (a === undefined && b === null) return true;

  if ((a === null || a === undefined) && b !== null && b !== undefined) {
    return false;
  }
  if ((b === null || b === undefined) && a !== null && a !== undefined) {
    return false;
  }

  if (typeof a !== typeof b) return false;
  if (typeof a !== "object") return a === b;

  if (Array.isArray(a) && Array.isArray(b)) {
    if (a.length !== b.length) return false;
    return a.every((item, index) => isEqual(item, b[index]));
  }

  if (Array.isArray(a) !== Array.isArray(b)) return false;

  const objA = (a || {}) as Record<string, unknown>;
  const objB = (b || {}) as Record<string, unknown>;
  const keysA = Object.keys(objA);
  const keysB = Object.keys(objB);

  if (keysA.length !== keysB.length) return false;

  return keysA.every((key) => isEqual(objA[key], objB[key]));
};

export const preparePatchPayload = (
  originalPackage: AnyRecord | null | undefined,
  currentFormData: AnyRecord,
): AnyRecord => {
  const normalizedOriginal = normalizePackageData(originalPackage);
  const normalizedCurrent = normalizePackageData(currentFormData);

  const basicDifferences = getDifferences(
    normalizedOriginal,
    normalizedCurrent,
    [
      "destinos",
      "imagenes",
      "hotel",
      "mayoristasIds",
      "usuariosAutorizadosIds",
      "additionalDestinations",
      "destino",
      "destino_lat",
      "destino_lng",
      "fecha_inicio",
      "fecha_fin",
    ],
  );

  const payload: AnyRecord = { ...basicDifferences };

  if (
    Object.prototype.hasOwnProperty.call(payload, "tipoAcceso") ||
    Object.prototype.hasOwnProperty.call(payload, "esPublico")
  ) {
    if (payload.tipoAcceso) {
      payload.esPublico = payload.tipoAcceso === "publico";
    } else if (
      Object.prototype.hasOwnProperty.call(payload, "esPublico") &&
      !payload.tipoAcceso
    ) {
      const originalTipoAcceso =
        originalPackage?.tipoAcceso ||
        (originalPackage?.esPublico ? "publico" : "privado");
      const currentTipoAcceso =
        currentFormData.tipoAcceso ||
        (currentFormData.esPublico ? "publico" : "privado");
      if (originalTipoAcceso !== currentTipoAcceso) {
        payload.tipoAcceso = currentTipoAcceso;
      }
    }
  }

  if (
    payload.tipoAcceso === "privado" ||
    currentFormData.tipoAcceso === "privado"
  ) {
    const originalUsuariosIds = comoRegistros(
      originalPackage?.usuariosAutorizados,
    )
      .map((u) => u.id)
      .sort();
    const currentUsuariosIds = [
      ...comoArray(currentFormData.usuariosAutorizadosIds),
    ].sort();

    const idsChanged =
      JSON.stringify(originalUsuariosIds) !==
      JSON.stringify(currentUsuariosIds);

    if (idsChanged) {
      payload.usuariosAutorizadosIds =
        currentFormData.usuariosAutorizadosIds || [];
    }
  } else if (payload.tipoAcceso && payload.tipoAcceso !== "privado") {
    if (comoArray(originalPackage?.usuariosAutorizados).length > 0) {
      payload.usuariosAutorizadosIds = [];
    }
  }

  if (hasDestinationChanges(originalPackage, currentFormData)) {
    payload.destinos = buildDestinosPayload(currentFormData);
  }

  if (hasMayoristasChanges(originalPackage, currentFormData)) {
    payload.mayoristasIds = currentFormData.mayoristasIds || [];
  }

  const fechaInicioChanged =
    normalizedOriginal.fecha_inicio !== normalizedCurrent.fecha_inicio;
  const fechaFinChanged =
    normalizedOriginal.fecha_fin !== normalizedCurrent.fecha_fin;

  if (fechaInicioChanged || fechaFinChanged) {
    payload.fecha_inicio = normalizedCurrent.fecha_inicio;
    payload.fecha_fin = normalizedCurrent.fecha_fin;
  }

  const imageAnalysis = analyzeImageChanges(originalPackage, currentFormData);
  if (imageAnalysis.hasChanges) {
    if (imageAnalysis.type === "ORDER_ONLY") {
      payload.imagenes = "PROCESS_IMAGES_ORDER_ONLY";
    } else {
      payload.imagenes = "PROCESS_IMAGES";
    }
  }

  if (hasHotelChanges(originalPackage, currentFormData)) {
    payload.hotel = "PROCESS_HOTEL";
  }

  const originalPrecioVuelo = originalPackage?.precio_vuelo;
  const currentPrecioVuelo = currentFormData.precio_vuelo;

  if (
    originalPrecioVuelo !== null &&
    originalPrecioVuelo !== undefined &&
    originalPrecioVuelo !== "" &&
    (currentPrecioVuelo === "" ||
      currentPrecioVuelo === null ||
      currentPrecioVuelo === undefined)
  ) {
    payload.precio_vuelo = null;
  }

  const originalPrecioHospedaje = originalPackage?.precio_hospedaje;
  const currentPrecioHospedaje = currentFormData.precio_hospedaje;

  if (
    originalPrecioHospedaje !== null &&
    originalPrecioHospedaje !== undefined &&
    originalPrecioHospedaje !== "" &&
    (currentPrecioHospedaje === "" ||
      currentPrecioHospedaje === null ||
      currentPrecioHospedaje === undefined)
  ) {
    payload.precio_hospedaje = null;
  }

  const originalPersonas = originalPackage?.personas;
  const currentPersonas = currentFormData.personas;

  if (
    originalPersonas !== null &&
    originalPersonas !== undefined &&
    originalPersonas !== "" &&
    (currentPersonas === "" ||
      currentPersonas === null ||
      currentPersonas === undefined)
  ) {
    payload.personas = null;
  }

  return payload;
};

const toOptionalFloat = (value: unknown): number | null => {
  if (value === null || value === undefined || value === "") return null;
  const parsed = parseFloat(aTexto(value));
  return Number.isNaN(parsed) ? null : parsed;
};

const normalizePackageData = (
  data: AnyRecord | null | undefined,
): AnyRecord => {
  if (!data) return {};

  let itinerarioTexto = aTexto(data.itinerario_texto);
  if (!itinerarioTexto) {
    const itinerarioOrdenado = comoRegistros(data.itinerarios).sort(
      (a, b) => Number(a.dia_numero) - Number(b.dia_numero),
    );

    itinerarioTexto = itinerarioOrdenado
      .map(
        (item) => `DÍA ${aTexto(item.dia_numero)}: ${aTexto(item.descripcion)}`,
      )
      .join("\n\n");
  }

  return {
    titulo: data.titulo || "",
    fecha_inicio: formatDateForBackend(aTexto(data.fecha_inicio)),
    fecha_fin: formatDateForBackend(aTexto(data.fecha_fin)),
    incluye: data.incluye || null,
    no_incluye: data.no_incluye || null,
    requisitos: data.requisitos || null,
    precio_total: parseFloat(String(data.precio_total)) || 0,
    personas:
      data.personas === null ||
      data.personas === undefined ||
      data.personas === ""
        ? null
        : (() => {
            const parsed = parseInt(aTexto(data.personas), 10);
            return Number.isNaN(parsed) || parsed <= 0 ? null : parsed;
          })(),
    precio_vuelo: toOptionalFloat(data.precio_vuelo),
    precio_hospedaje: toOptionalFloat(data.precio_hospedaje),
    descuento: data.descuento ? parseFloat(aTexto(data.descuento)) : null,
    anticipo: data.anticipo ? parseFloat(aTexto(data.anticipo)) : null,
    notas: data.notas || null,
    activo: Boolean(data.activo),
    esPublico: data.esPublico !== undefined ? Boolean(data.esPublico) : true,
    tipoAcceso: data.tipoAcceso || (data.esPublico ? "publico" : "privado"),
    usuariosAutorizadosIds: data.usuariosAutorizados
      ? comoRegistros(data.usuariosAutorizados).map((u) => u.id)
      : comoArray(data.usuariosAutorizadosIds),
    itinerario_texto: itinerarioTexto,
    moneda: sanitizeMoneda(aTexto(data.moneda)),

    origen: data.origen || "",
    origen_lat: parseFloat(String(data.origen_lat)) || null,
    origen_lng: parseFloat(String(data.origen_lng)) || null,

    destino: data.destino || "",
    destino_lat: parseFloat(String(data.destino_lat)) || null,
    destino_lng: parseFloat(String(data.destino_lng)) || null,
  };
};

/**
 * Una coordenada, como numero o `null` si no hay.
 *
 * Es la normalizacion que el destino principal ya hacia en linea
 * (`parseFloat(...) || null`); ahora esta escrita una vez y la usan los
 * dos lados. **Es lo que arregla el defecto de los destinos
 * adicionales**: ahi las coordenadas se guardaban sin parsear y se
 * comparaban con `parseFloat(a) === parseFloat(b)`, y con las dos
 * ausentes eso es `NaN === NaN`, que es `false`.
 *
 * `aTexto` en vez de `String` es equivalente aqui —las dos acaban en
 * `NaN` y por tanto en `null` para null, undefined y un objeto— y es la
 * forma correcta en este repo.
 *
 * Ojo con el `|| null`: una coordenada de **exactamente 0** cuenta como
 * ausente. Es como estaba en los dos lados antes de este cambio, asi que
 * no se toca: cambiarlo alteraria el payload de un caso que aqui no se
 * puede probar.
 */
const comoCoordenada = (valor: unknown): number | null =>
  parseFloat(aTexto(valor)) || null;

const hasDestinationChanges = (
  original: AnyRecord | null | undefined,
  current: AnyRecord,
): boolean => {
  const origFirst: AnyRecord = comoRegistros(original?.destinos)[0] ?? {};
  const originalDestino = {
    ciudad: origFirst.ciudad || origFirst.destino || original?.destino || "",
    estado: origFirst.estado || null,
    pais: origFirst.pais || null,
    destino_lat: comoCoordenada(origFirst.destino_lat ?? original?.destino_lat),
    destino_lng: comoCoordenada(origFirst.destino_lng ?? original?.destino_lng),
  };
  const currentDestino = {
    ciudad: current.destino_ciudad || current.destino || "",
    estado: current.destino_estado || null,
    pais: current.destino_pais || null,
    destino_lat: comoCoordenada(current.destino_lat),
    destino_lng: comoCoordenada(current.destino_lng),
  };
  if (!isEqual(originalDestino, currentDestino)) return true;

  const originalAdditional = comoRegistros(original?.destinos)
    .slice(1)
    .map((d) => ({
      ciudad: d.ciudad || d.destino || "",
      estado: d.estado || null,
      pais: d.pais || null,
      lat: comoCoordenada(d.destino_lat),
      lng: comoCoordenada(d.destino_lng),
    }));
  const detallados = comoRegistros(current.additionalDestinationsDetailed);
  const currentAdditionalSource: AnyRecord[] = detallados.length
    ? detallados
    : comoRegistros(current.additionalDestinations);
  const currentAdditionalRaw = currentAdditionalSource.map((d) => ({
    ciudad: d.ciudad || d.name || "",
    estado: d.estado || null,
    pais: d.pais || null,
    lat: comoCoordenada(d.lat),
    lng: comoCoordenada(d.lng),
  }));

  // Con las coordenadas ya normalizadas, esto es el mismo `isEqual` que
  // usa el destino principal cuatro lineas arriba, en vez de una
  // comparacion campo por campo escrita a mano. `isEqual` ya compara la
  // longitud de los dos arrays, asi que la comprobacion aparte sobraba.
  return !isEqual(originalAdditional, currentAdditionalRaw);
};

const buildDestinosPayload = (formData: AnyRecord): AnyRecord[] => {
  const parseDisplay = (
    display?: string | null,
  ): { ciudad: string; estado: string | null; pais: string | null } => {
    if (!display) return { ciudad: "", estado: null, pais: null };
    const parts = display.split(",").map((p) => p.trim());
    const en = (i: number) => parts[i] ?? null;
    if (parts.length === 1) {
      return {
        ciudad: parts[0] ?? "",
        estado: null,
        pais: aTexto(formData.destino_pais) || null,
      };
    }
    if (parts.length === 2) {
      return { ciudad: parts[0] ?? "", estado: null, pais: en(1) };
    }
    return {
      ciudad: parts[0] ?? "",
      estado: en(1),
      pais: en(parts.length - 1),
    };
  };

  const mostrado = aTexto(formData.destino);
  const first = {
    ciudad: aTexto(formData.destino_ciudad) || parseDisplay(mostrado).ciudad,
    estado: aTexto(formData.destino_estado) || parseDisplay(mostrado).estado,
    pais: aTexto(formData.destino_pais) || parseDisplay(mostrado).pais,
    destino_lat: parseFloat(String(formData.destino_lat)) || null,
    destino_lng: parseFloat(String(formData.destino_lng)) || null,
    orden: 1,
  };

  const detallados = comoRegistros(formData.additionalDestinationsDetailed);
  const additionalSource: AnyRecord[] = detallados.length
    ? detallados
    : comoRegistros(formData.additionalDestinations);

  const additional = additionalSource.map((d, idx) => ({
    ciudad: d.ciudad || d.name || "",
    estado: d.estado || null,
    pais:
      d.pais ||
      aTexto(formData.destino_pais) ||
      parseDisplay(mostrado).pais ||
      null,
    destino_lat: parseFloat(String(d.lat)) || null,
    destino_lng: parseFloat(String(d.lng)) || null,
    orden: idx + 2,
  }));
  return [first, ...additional];
};

const hasMayoristasChanges = (
  original: AnyRecord | null | undefined,
  current: AnyRecord,
): boolean => {
  if (!original && comoArray(current.mayoristasIds).length > 0) {
    return true;
  }

  const originalIds = comoRegistros(original?.mayoristas)
    .map((m) => m.id)
    .sort();
  const currentIds = [...comoArray(current.mayoristasIds)].sort();

  return !isEqual(originalIds, currentIds);
};

export const analyzeImageChanges = (
  original: AnyRecord | null | undefined,
  current: AnyRecord,
): ImageChangeAnalysis => {
  const originalImages = comoImagenes(original?.imagenes);
  const currentImages = comoImagenes(current.imagenes);

  if (originalImages.length !== currentImages.length) {
    return {
      hasChanges: true,
      type: "FULL_UPDATE",
      reason: "Cantidad de imágenes diferente",
    };
  }

  if (originalImages.length === 0 && currentImages.length === 0) {
    return {
      hasChanges: false,
      type: "NO_CHANGES",
      reason: "Sin imágenes",
    };
  }

  const allHaveOriginalContent = currentImages.every(
    (img) => img.originalContent,
  );
  if (
    allHaveOriginalContent &&
    originalImages.length === currentImages.length
  ) {
    const exactMatch = originalImages.every((origImg, index) => {
      const currImg = currentImages[index];
      if (!currImg) return false;
      return (
        origImg.id === currImg.id &&
        origImg.contenido === currImg.originalContent &&
        (origImg.orden || index + 1) === (currImg.orden || index + 1)
      );
    });

    if (exactMatch) {
      return {
        hasChanges: false,
        type: "NO_CHANGES",
        reason: "Coincidencia exacta con originalContent",
      };
    }
  }

  const originalIds = originalImages.map((img) => img.id);
  const currentIds = currentImages.map((img) => img.id);
  const hasOrderChanges = !isEqual(originalIds, currentIds);

  let hasNewImages = false;
  const imageComparisons = currentImages.map((currImg) => {
    if (isNewImage(currImg)) {
      hasNewImages = true;
      return { isNew: true, orderChanged: false, contentChanged: false };
    }
    return {
      isNew: false,
      orderChanged: hasOrderChanges,
      contentChanged: false,
    };
  });

  if (hasNewImages) {
    return {
      hasChanges: true,
      type: "FULL_UPDATE",
      reason: "Hay imágenes nuevas",
      details: { hasNewImages, hasOrderChanges },
    };
  }

  if (hasOrderChanges) {
    return {
      hasChanges: true,
      type: "ORDER_ONLY",
      reason: "Solo cambios de orden",
      details: { hasNewImages: false, hasOrderChanges: true },
    };
  }

  const hasContentChanges = imageComparisons.some(
    (comp) => comp.contentChanged,
  );
  if (hasContentChanges) {
    return {
      hasChanges: true,
      type: "FULL_UPDATE",
      reason: "Cambios en contenido de imágenes existentes",
    };
  }

  return {
    hasChanges: false,
    type: "NO_CHANGES",
    reason: "Sin cambios detectados",
  };
};

const hasHotelChanges = (
  original: AnyRecord | null | undefined,
  current: AnyRecord,
): boolean => {
  const originalHotel = esRegistro(original?.hotel)
    ? original.hotel
    : undefined;
  const currentHotel = esRegistro(current.hotel) ? current.hotel : undefined;

  if (!originalHotel && !currentHotel) return false;
  if (Boolean(originalHotel) !== Boolean(currentHotel)) return true;

  const originalBasic = {
    place_id: originalHotel?.place_id || originalHotel?.id,
    nombre: originalHotel?.nombre,
    estrellas: originalHotel?.estrellas,
  };
  const currentBasic = {
    place_id: currentHotel?.place_id || currentHotel?.id,
    nombre: currentHotel?.nombre,
    estrellas: currentHotel?.estrellas,
  };
  if (!isEqual(originalBasic, currentBasic)) return true;

  const origImgs = comoImagenes(originalHotel?.imagenes);
  const currImgs = comoImagenes(currentHotel?.imagenes);
  if (origImgs.length !== currImgs.length) return true;

  const originalKeys = new Set(
    origImgs.map(
      (img) =>
        img.cloudinary_public_id ||
        img.contenido ||
        img.url ||
        `idx-${img.orden}`,
    ),
  );
  for (const img of currImgs) {
    const key =
      img.cloudinary_public_id ||
      img.contenido ||
      img.url ||
      `idx-${img.orden}`;
    const hasFilePending = Boolean(img.file) && !img.cloudinary_public_id;
    if (hasFilePending) return true;
    if (!originalKeys.has(key)) return true;
  }
  return false;
};

export const hasChanges = (payload: AnyRecord): boolean => {
  return Object.keys(payload).length > 0;
};

export const formatPayloadForLogging = (payload: AnyRecord): AnyRecord => {
  const formatted: AnyRecord = { ...payload };

  if (formatted.imagenes === "PROCESS_IMAGES") {
    formatted.imagenes = "[IMAGES_MODIFIED]";
  }
  if (formatted.imagenes === "PROCESS_IMAGES_ORDER_ONLY") {
    formatted.imagenes = "[IMAGES_ORDER_ONLY]";
  }
  if (formatted.hotel === "PROCESS_HOTEL") {
    formatted.hotel = "[HOTEL_MODIFIED]";
  }
  if (Array.isArray(formatted.destinos)) {
    formatted.destinos = `[${formatted.destinos.length} destinations]`;
  }

  return formatted;
};
