import { useCallback, useMemo, useState } from "react";
import { reverseGeocode } from "@/shared/services/geocodingService";
import type {
  DatosDeFormularioDePaquete,
  DestinoAdicional,
  DestinoAdicionalDetallado,
} from "@/features/admin/packageFormTypes";

/**
 * A qué campos escribe el siguiente clic en el mapa.
 *
 * `destino_<n>` apunta al enésimo destino secundario.
 */
export type ModoDeSeleccion =
  | "destino"
  | "origen"
  | "nuevo_destino"
  | `destino_${number}`;

/** Un lugar ya normalizado, venga de Google o de OSM. */
export type LugarNormalizado = {
  lat?: number | null;
  lng?: number | null;
  ciudad: string;
  estado: string;
  pais: string;
  display: string;
};

/** Lo que devuelve el buscador: Google Places o la forma de OSM. */
export type LugarCrudo = {
  geometry?: {
    location?: {
      lat?: number | (() => number);
      lng?: number | (() => number);
    };
  };
  address_components?: { types: string[]; long_name: string }[];
  formatted_address?: string;
  lat?: number | null;
  lng?: number | null;
  city?: string;
  state?: string;
  country?: string;
  address?: string;
  name?: string;
  displayName?: string;
};

/**
 * El mapa: qué se está eligiendo, qué dice el buscador y los destinos.
 *
 * Se separó de `usePackageForm` porque es la única parte del formulario
 * con un modelo propio: un modo de selección (`destino`, `origen`,
 * `nuevo_destino`, `destino_<n>`) que decide a qué campos escribe el
 * siguiente clic en el mapa. Mezclado con los otros cuarenta campos no
 * se veía que eso era una máquina de estados.
 */

/** `destino_3` → 3; cualquier otra cosa → null. */
const indiceDeModo = (modo?: ModoDeSeleccion) => {
  const coincide = /^destino_(\d+)$/.exec(modo || "");
  return coincide ? Number(coincide[1]) : null;
};

/**
 * Un lugar elegido en el buscador → coordenadas y nombres.
 *
 * Hay que aceptar dos formas: la de Google Maps (`geometry.location`,
 * que además puede traer lat/lng como funciones) y la de OSM, que es la
 * que usa el buscador actual. La de Google sigue viva porque algunos
 * hoteles llegan por Places.
 */
export const normalizarLugar = (
  place?: LugarCrudo | null,
): LugarNormalizado => {
  if (place?.geometry?.location) {
    const { location } = place.geometry;
    const lat =
      typeof location.lat === "function" ? location.lat() : location.lat;
    const lng =
      typeof location.lng === "function" ? location.lng() : location.lng;

    const componentes = place.address_components || [];
    const componente = (tipo: string) =>
      componentes.find((c) => c.types.includes(tipo))?.long_name || null;

    return {
      lat,
      lng,
      ciudad:
        componente("locality") ||
        componente("sublocality") ||
        componente("administrative_area_level_2") ||
        componente("administrative_area_level_3") ||
        "",
      estado: componente("administrative_area_level_1") || "",
      pais: componente("country") || "",
      // `.trim()` en cada trozo: sin el, "Cancun, Quintana Roo, Mexico"
      // salia como "Cancun,  Quintana Roo", con doble espacio.
      display: (place.formatted_address || "")
        .split(",")
        .slice(0, 2)
        .map((p) => p.trim())
        .join(", "),
    };
  }

  return {
    lat: place?.lat,
    lng: place?.lng,
    ciudad: place?.city || "",
    estado: place?.state || "",
    pais: place?.country || "",
    display: place?.address || place?.name || place?.displayName || "",
  };
};

/** Los campos que toca elegir un lugar, según el modo. */
const camposDeUbicacion = (
  modo: ModoDeSeleccion,
  { lat, lng, ciudad, estado, pais, display }: LugarNormalizado,
): Partial<DatosDeFormularioDePaquete> =>
  modo === "destino"
    ? {
        destino: display,
        destino_ciudad: ciudad,
        destino_estado: estado,
        destino_pais: pais,
        destino_lat: lat,
        destino_lng: lng,
      }
    : { origen: display, origen_lat: lat, origen_lng: lng };

export function usePackageDestinations({
  formData,
  setFormData,
}: {
  formData: DatosDeFormularioDePaquete;
  setFormData: (
    actualizacion:
      | Partial<DatosDeFormularioDePaquete>
      | ((
          previo: DatosDeFormularioDePaquete,
        ) => Partial<DatosDeFormularioDePaquete>),
  ) => void;
}) {
  const [selectionMode, setSelectionMode] =
    useState<ModoDeSeleccion>("destino");
  const [searchValue, setSearchValue] = useState("");

  // El buscador enseña lo que ya hay elegido para el modo actual, así que
  // cambiar de modo rellena la caja en vez de dejarla con el texto del
  // anterior.
  const valorDelModo = (() => {
    if (selectionMode === "destino") return formData.destino || "";
    if (selectionMode === "origen") return formData.origen || "";
    if (selectionMode === "nuevo_destino") return "";
    const indice = indiceDeModo(selectionMode);
    return indice !== null
      ? formData.additionalDestinations?.[indice]?.name || ""
      : null;
  })();

  const [prevModo, setPrevModo] = useState(selectionMode);
  const [prevValorDelModo, setPrevValorDelModo] = useState(valorDelModo);
  if (selectionMode !== prevModo || valorDelModo !== prevValorDelModo) {
    setPrevModo(selectionMode);
    setPrevValorDelModo(valorDelModo);
    if (valorDelModo !== null) {
      setSearchValue(valorDelModo);
    }
  }

  const handlePlaceSelected = useCallback(
    (place?: LugarCrudo | null) => {
      const lugar = normalizarLugar(place);
      if (!lugar.lat || !lugar.lng) return;
      setFormData((prev) => ({
        ...prev,
        ...camposDeUbicacion(selectionMode, lugar),
      }));
    },
    [selectionMode, setFormData],
  );

  const onMapClick = useCallback(
    async (
      latLng?: { lat: number; lng: number } | null,
      modo: ModoDeSeleccion = selectionMode,
      datosDelLugar: {
        lat?: number | null;
        lng?: number | null;
        city?: string;
        state?: string;
        country?: string;
        displayName?: string;
        name?: string;
      } | null = null,
    ) => {
      if (!latLng) return;

      // Un clic en el mapa no trae nombre: hay que preguntarle a Nominatim
      // qué hay ahí, salvo que quien llama ya lo sepa.
      const resultado =
        datosDelLugar || (await reverseGeocode(latLng.lat, latLng.lng, true));
      if (!resultado) return;

      setFormData((prev) => ({
        ...prev,
        ...camposDeUbicacion(modo, {
          lat: resultado.lat,
          lng: resultado.lng,
          ciudad: resultado.city || "",
          estado: resultado.state || "",
          pais: resultado.country || "",
          display:
            resultado.displayName ||
            ("name" in resultado ? resultado.name : "") ||
            "",
        }),
      }));
    },
    [selectionMode, setFormData],
  );

  /** Añade un destino secundario. `false` si ya estaba. */
  const handleAddDestination = useCallback(
    (destino: DestinoAdicional) => {
      const repetido =
        formData.destino === destino.name ||
        (formData.additionalDestinations || []).some(
          (d) => d.name === destino.name,
        );
      if (repetido) return false;

      setFormData((prev) => ({
        ...prev,
        additionalDestinations: [
          ...(prev.additionalDestinations || []),
          destino,
        ],
        additionalDestinationsDetailed: [
          ...(prev.additionalDestinationsDetailed || []),
          {
            ciudad: destino.name || "",
            estado: "",
            pais: "",
            lat: destino.lat,
            lng: destino.lng,
          },
        ],
      }));
      return true;
    },
    [formData.destino, formData.additionalDestinations, setFormData],
  );

  const handleRemoveDestination = useCallback(
    (indice: number) => {
      setFormData((prev) => ({
        ...prev,
        additionalDestinations: (prev.additionalDestinations || []).filter(
          (_, i) => i !== indice,
        ),
        additionalDestinationsDetailed: (
          prev.additionalDestinationsDetailed || []
        ).filter((_, i) => i !== indice),
      }));
    },
    [setFormData],
  );

  /** Las dos listas se mantienen en paralelo o el payload sale incoherente. */
  const handleUpdateDestination = useCallback(
    (
      indice: number,
      destino: DestinoAdicional & {
        city?: string;
        ciudad?: string;
        state?: string;
        estado?: string;
        country?: string;
        pais?: string;
      },
    ) => {
      setFormData((prev) => {
        const nombres = [...(prev.additionalDestinations || [])];
        nombres[indice] = destino;

        const detallados = [...(prev.additionalDestinationsDetailed || [])];
        const anterior: Partial<DestinoAdicionalDetallado> =
          detallados[indice] ?? {};
        const ciudad =
          destino.city ||
          destino.ciudad ||
          destino.name ||
          anterior.ciudad ||
          "";

        detallados[indice] = {
          ...anterior,
          name: destino.name || anterior.name || ciudad,
          ciudad,
          estado: destino.state || destino.estado || anterior.estado || null,
          pais:
            destino.country ||
            destino.pais ||
            anterior.pais ||
            prev.destino_pais ||
            null,
          lat: destino.lat,
          lng: destino.lng,
        };

        return {
          ...prev,
          additionalDestinations: nombres,
          additionalDestinationsDetailed: detallados,
        };
      });
    },
    [setFormData],
  );

  const origin = useMemo(
    () => ({
      lat: parseFloat(String(formData.origen_lat)) || null,
      lng: parseFloat(String(formData.origen_lng)) || null,
      name: formData.origen,
    }),
    [formData.origen_lat, formData.origen_lng, formData.origen],
  );

  const destination = useMemo(
    () => ({
      lat: parseFloat(String(formData.destino_lat)) || null,
      lng: parseFloat(String(formData.destino_lng)) || null,
      name: formData.destino,
    }),
    [formData.destino_lat, formData.destino_lng, formData.destino],
  );

  return {
    selectionMode,
    setSelectionMode,
    searchValue,
    setSearchValue,
    origin,
    destination,
    handlePlaceSelected,
    onMapClick,
    handleAddDestination,
    handleRemoveDestination,
    handleUpdateDestination,
  };
}
