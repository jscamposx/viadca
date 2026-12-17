import { useState, useEffect } from "react";
import {
  MapContainer,
  TileLayer,
  Marker,
  Popup,
  Polyline,
} from "react-leaflet";
import L from "leaflet";
import type { LatLngExpression, LatLngTuple } from "leaflet";
import { FiMapPin, FiRefreshCw, FiExternalLink } from "react-icons/fi";
import type { PaqueteDetallado } from "@/features/package/packageTypes";

// Leaflet resuelve las rutas de sus iconos con esta propiedad privada, que sus
// tipos no declaran. Borrarla es el procedimiento documentado para servirlos
// desde un CDN en vez del bundle.
delete (L.Icon.Default.prototype as { _getIconUrl?: unknown })._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl:
    "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png",
  iconUrl:
    "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png",
  shadowUrl:
    "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png",
});

const createCustomIcon = (color: string, destino: string, index: number) => {
  return L.divIcon({
    className: "location-marker",
    html: `<div 
      class="location-pin"
      title="${destino}"
      style="
        width: 32px;
        height: 32px;
        background: linear-gradient(135deg, ${color}, ${color}dd);
        border: 3px solid white;
        border-radius: 50%;
        box-shadow: 0 4px 12px rgba(0,0,0,0.15);
        position: relative;
        cursor: default;
        display: flex;
        align-items: center;
        justify-content: center;
        transition: all 0.3s ease;
      "
      data-location="${destino}"
      data-index="${index + 1}"
    >
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" style="color: white;">
        <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7z" fill="currentColor"/>
        <circle cx="12" cy="9" r="2.5" fill="white"/>
      </svg>
    </div>`,
    iconSize: [32, 32],
    iconAnchor: [16, 32],
  });
};

/** Un destino ya normalizado, con las coordenadas como las trae el backend. */
type DestinoEnMapa = {
  label: string;
  destino_lat: number | string | null;
  destino_lng: number | string | null;
  descripcion?: string | null;
};

const RouteMap = ({ paquete }: { paquete?: PaqueteDetallado | null }) => {
  const [mapKey, setMapKey] = useState(0);
  const MAPTILER_KEY = import.meta.env.VITE_MAPTILER_KEY;
  const ES_TILE_URL = import.meta.env.VITE_ES_TILE_URL; // Permite inyectar un tile provider en español

  // Centro de México por defecto (Ciudad de México)
  const MEXICO_CENTER: LatLngTuple = [23.6345, -102.5528]; // Centro geográfico de México

  // Función para validar si las coordenadas son válidas (cualquier ubicación mundial)
  const isValidCoordinate = (
    lat?: number | string | null,
    lng?: number | string | null,
  ) => {
    if (lat == null || lng == null) return false;
    const latitude = parseFloat(String(lat));
    const longitude = parseFloat(String(lng));

    if (isNaN(latitude) || isNaN(longitude)) return false;

    // Verificar que estén dentro de los rangos válidos globales
    return (
      latitude >= -90 && latitude <= 90 && longitude >= -180 && longitude <= 180
    );
  };

  // Selección de proveedor de tiles priorizando español
  let tileUrl = "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png";
  let tileAttribution =
    '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors';
  let tileMaxZoom = 18;

  if (ES_TILE_URL) {
    tileUrl = ES_TILE_URL;
    tileAttribution += " | Fuente personalizada ES";
  } else if (MAPTILER_KEY) {
    // MapTiler Streets con idioma español; requiere clave gratuita en VITE_MAPTILER_KEY
    tileUrl = `https://api.maptiler.com/maps/streets-v2/256/{z}/{x}/{y}.png?key=${MAPTILER_KEY}&lang=es`;
    tileAttribution =
      '<a href="https://www.maptiler.com/copyright/" target="_blank" rel="noopener">&copy; MapTiler</a> & <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a>';
    tileMaxZoom = 20;
  }

  const destinos: DestinoEnMapa[] = (paquete?.destinos || []).map((d) => {
    const suelto = d as Record<string, unknown>;
    const cadena = (clave: string) => {
      const valor = suelto[clave];
      return typeof valor === "string" && valor ? valor : "";
    };
    const label = d.ciudad || d.destino || cadena("nombre") || "";
    const composed = [d.ciudad, d.estado, d.pais].filter(Boolean).join(", ");
    return {
      label: composed || label,
      destino_lat: d.destino_lat || d.lat || cadena("latitude") || null,
      destino_lng: d.destino_lng || d.lng || cadena("longitude") || null,
      descripcion: cadena("descripcion"),
    };
  });

  useEffect(() => {
    // Carga diferida del CSS de Leaflet sólo cuando el mapa se monta
    let cancelled = false;
    void (async () => {
      try {
        await import("leaflet/dist/leaflet.css");
      } catch (e) {
        if (!cancelled)
          console.warn(
            "No se pudo cargar el CSS de Leaflet de forma diferida",
            e,
          );
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      const locationPins = document.querySelectorAll(".location-pin");

      locationPins.forEach((nodo) => {
        const pin = nodo as HTMLElement;
        const location = pin.getAttribute("data-location");
        const index = pin.getAttribute("data-index");

        pin.addEventListener("mouseenter", () => {
          pin.style.transform = "scale(1.2)";
          pin.style.zIndex = "1000";
          pin.style.boxShadow = "0 6px 20px rgba(0,0,0,0.25)";
        });

        pin.addEventListener("mouseleave", () => {
          pin.style.transform = "scale(1)";
          pin.style.zIndex = "auto";
          pin.style.boxShadow = "0 4px 12px rgba(0,0,0,0.15)";
        });

        // Título siempre en español, sin emojis
        pin.title = `Destino ${index}: ${location}`;
      });
    }, 1000);

    return () => clearTimeout(timer);
  }, [mapKey, destinos]);

  const destinosConCoordenadas = destinos.filter(
    (dest) =>
      dest.destino_lat &&
      dest.destino_lng &&
      isValidCoordinate(dest.destino_lat, dest.destino_lng),
  );

  // Si no hay coordenadas válidas, intentar obtener del primer destino del paquete
  if (destinosConCoordenadas.length === 0 && paquete?.destinos?.length) {
    const primerDestino = paquete.destinos[0] ?? {};

    // Intentar diferentes campos de coordenadas
    const lat =
      primerDestino.destino_lat || primerDestino.lat || paquete.destino_lat;
    const lng =
      primerDestino.destino_lng || primerDestino.lng || paquete.destino_lng;

    if (lat && lng && isValidCoordinate(lat, lng)) {
      const label =
        [primerDestino.ciudad, primerDestino.estado, primerDestino.pais]
          .filter(Boolean)
          .join(", ") ||
        primerDestino.destino ||
        "Destino principal";

      destinosConCoordenadas.push({
        label,
        destino_lat: lat,
        destino_lng: lng,
        descripcion: "",
      });
    }
  }

  if (destinosConCoordenadas.length === 0) {
    return (
      <div className="flex h-full items-center justify-center">
        <div className="p-6 text-center">
          <FiMapPin className="mx-auto mb-4 h-12 w-12 text-muted" />
          <h4 className="mb-2 text-lg font-medium text-fg">
            Mapa no disponible
          </h4>
          <p className="text-muted">
            Este paquete aún no tiene coordenadas geográficas configuradas.
          </p>
        </div>
      </div>
    );
  }

  const calculateMapCenter = (): LatLngTuple => {
    if (destinosConCoordenadas.length === 0) {
      return MEXICO_CENTER; // Siempre mostrar México si no hay coordenadas válidas
    }

    if (destinosConCoordenadas.length === 1) {
      return [
        parseFloat(String(destinosConCoordenadas[0]?.destino_lat)),
        parseFloat(String(destinosConCoordenadas[0]?.destino_lng)),
      ];
    }

    const latSum = destinosConCoordenadas.reduce(
      (sum, dest) => sum + parseFloat(String(dest.destino_lat)),
      0,
    );
    const lngSum = destinosConCoordenadas.reduce(
      (sum, dest) => sum + parseFloat(String(dest.destino_lng)),
      0,
    );

    return [
      latSum / destinosConCoordenadas.length,
      lngSum / destinosConCoordenadas.length,
    ];
  };

  const calculateZoom = () => {
    if (destinosConCoordenadas.length === 0) {
      return 5; // Zoom para ver todo México
    }

    if (destinosConCoordenadas.length === 1) {
      return 10;
    }

    const lats = destinosConCoordenadas.map((dest) =>
      parseFloat(String(dest.destino_lat)),
    );
    const lngs = destinosConCoordenadas.map((dest) =>
      parseFloat(String(dest.destino_lng)),
    );

    const latRange = Math.max(...lats) - Math.min(...lats);
    const lngRange = Math.max(...lngs) - Math.min(...lngs);
    const maxRange = Math.max(latRange, lngRange);

    if (maxRange > 10) return 4;
    if (maxRange > 5) return 5;
    if (maxRange > 2) return 6;
    if (maxRange > 1) return 7;
    if (maxRange > 0.5) return 8;
    if (maxRange > 0.1) return 9;
    return 10;
  };

  // Función para abrir en Google Maps
  const openInGoogleMaps = () => {
    if (destinosConCoordenadas.length === 0) return;

    if (destinosConCoordenadas.length === 1) {
      // Un solo destino: abrir ubicación directa
      const dest = destinosConCoordenadas[0];
      const lat = parseFloat(String(dest?.destino_lat));
      const lng = parseFloat(String(dest?.destino_lng));
      const url = `https://www.google.com/maps/search/?api=1&query=${lat},${lng}`;
      window.open(url, "_blank", "noopener,noreferrer");
    } else {
      // Múltiples destinos: crear ruta
      const origin = destinosConCoordenadas[0];
      const destination =
        destinosConCoordenadas[destinosConCoordenadas.length - 1];
      const waypoints = destinosConCoordenadas
        .slice(1, -1)
        .map(
          (d) =>
            `${parseFloat(String(d.destino_lat))},${parseFloat(String(d.destino_lng))}`,
        )
        .join("|");

      let url = `https://www.google.com/maps/dir/?api=1&origin=${parseFloat(String(origin?.destino_lat))},${parseFloat(String(origin?.destino_lng))}&destination=${parseFloat(String(destination?.destino_lat))},${parseFloat(String(destination?.destino_lng))}`;

      if (waypoints) {
        url += `&waypoints=${waypoints}`;
      }

      window.open(url, "_blank", "noopener,noreferrer");
    }
  };

  const mapCenter = calculateMapCenter();
  const mapZoom = calculateZoom();

  const routeCoordinates: LatLngExpression[] = destinosConCoordenadas.map(
    (dest) => [
      parseFloat(String(dest.destino_lat)),
      parseFloat(String(dest.destino_lng)),
    ],
  );

  return (
    <div className="relative h-full">
      <MapContainer
        key={mapKey}
        center={mapCenter}
        zoom={mapZoom}
        style={{ height: "100%", width: "100%" }}
        className="z-10"
        scrollWheelZoom={true}
      >
        <TileLayer
          attribution={tileAttribution}
          url={tileUrl}
          maxZoom={tileMaxZoom}
        />

        {destinosConCoordenadas.map((dest, index) => {
          const lat = parseFloat(String(dest.destino_lat));
          const lng = parseFloat(String(dest.destino_lng));
          const markerLabel = dest.label.trim() || `Destino ${index + 1}`;
          const customIcon = createCustomIcon("#3b82f6", dest.label, index);

          return (
            <Marker
              key={index}
              position={[lat, lng]}
              icon={customIcon}
              title={markerLabel}
            >
              <Popup>
                <div className="p-2 text-center">
                  <div className="mb-3 flex items-center gap-2">
                    <div className="flex h-8 w-8 items-center justify-center rounded-full bg-accent-bg">
                      <span className="text-sm font-bold text-white">
                        {index + 1}
                      </span>
                    </div>
                    <h3 className="font-bold text-fg">Destino {index + 1}</h3>
                  </div>

                  <p className="mb-2 text-base font-medium text-accent">
                    {dest.label}
                  </p>

                  {dest.descripcion && (
                    <p className="text-sm leading-relaxed text-muted">
                      {dest.descripcion}
                    </p>
                  )}
                </div>
              </Popup>
            </Marker>
          );
        })}

        {destinosConCoordenadas.length > 1 && (
          <Polyline
            positions={routeCoordinates}
            color="#3b82f6"
            weight={4}
            opacity={0.8}
            dashArray="10, 10"
          />
        )}
      </MapContainer>

      <div className="absolute top-4 right-4 z-20 flex flex-col gap-2">
        {/* Botón para abrir en Google Maps */}
        {destinosConCoordenadas.length > 0 && (
          <button
            onClick={openInGoogleMaps}
            className="group flex min-h-[44px] min-w-[44px] items-center justify-center rounded-control bg-card p-3 backdrop-blur transition-colors hover:bg-card"
            aria-label="Abrir en Google Maps"
            title="Abrir en Google Maps"
          >
            <FiExternalLink
              className="h-5 w-5 text-success group-hover:text-success"
              aria-hidden="true"
            />
          </button>
        )}

        {/* Botón refrescar mapa */}
        <button
          onClick={() => setMapKey((prev) => prev + 1)}
          className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-control bg-card p-3 backdrop-blur transition-colors hover:bg-card"
          aria-label="Actualizar mapa"
          title="Actualizar mapa"
        >
          <FiRefreshCw className="h-5 w-5 text-accent" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
};

export default RouteMap;
