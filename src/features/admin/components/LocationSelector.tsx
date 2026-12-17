import { useState, useEffect, useRef } from "react";
import { useFormContext } from "react-hook-form";
import {
  MapContainer,
  TileLayer,
  Marker,
  useMapEvents,
  useMap,
} from "react-leaflet";
import { divIcon } from "leaflet";
import "leaflet/dist/leaflet.css";
import {
  FiMapPin,
  FiTarget,
  FiPlus,
  FiCheck,
  FiX,
  FiTrash2,
} from "react-icons/fi";
import LocationSearch from "./LocationSearch";
import FieldError from "./FieldError";
import { reverseGeocode } from "@/shared/services/geocodingService";
import type { LatLngExpression, Marker as MarcadorLeaflet } from "leaflet";
import type { DivIcon } from "leaflet";
import type { ReactNode } from "react";
import type {
  DatosDeFormularioDePaquete,
  DestinoAdicional,
} from "@/features/admin/packageFormTypes";
import type {
  ModoDeSeleccion,
  usePackageDestinations,
} from "@/features/admin/hooks/usePackageDestinations";

/**
 * Los callbacks del widget son, literalmente, los del hook: tomar sus
 * tipos de ahi evita que las dos firmas se separen.
 */
type Destinos = ReturnType<typeof usePackageDestinations>;
import type { LugarElegido } from "./LocationSearch";

/** Un punto del mapa, con nombre si se pudo geocodificar. */
type PuntoDelMapa = {
  lat?: number | null;
  lng?: number | null;
  name?: string | null;
  address?: string | null;
  displayName?: string | null;
  city?: string | null;
  state?: string | null;
  country?: string | null;
};

/** Lo que el marcador devuelve al soltarse. */
type ArrastreDeMarcador = PuntoDelMapa & { lat: number; lng: number };

const center: LatLngExpression = [23.6345, -102.5528];

const isValidLatLng = (
  coord?: PuntoDelMapa | null,
): coord is PuntoDelMapa & { lat: number; lng: number } =>
  !!coord &&
  typeof coord.lat === "number" &&
  typeof coord.lng === "number" &&
  !isNaN(coord.lat) &&
  !isNaN(coord.lng);

// Helper component to handle map clicks
const MapEvents = ({
  onMapClick,
}: {
  onMapClick?: (latLng: { lat: number; lng: number }) => void;
}) => {
  useMapEvents({
    click: (e) => {
      if (onMapClick) {
        onMapClick(e.latlng);
      }
    },
  });
  return null;
};

// Helper component to recenter map
const Recenter = ({ center }: { center?: [number, number] | null }) => {
  const map = useMap();

  useEffect(() => {
    if (center && center[0] && center[1]) {
      map.setView(center, map.getZoom());
    }
  }, [center, map]);

  return null;
};

// Invalida el tamaño del mapa cuando su contenedor cambia (p. ej. al abrir/cerrar sidebar)
const MapResizeObserver = () => {
  const map = useMap();

  useEffect(() => {
    const container = map.getContainer();
    if (typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(() => {
      map.invalidateSize();
    });
    observer.observe(container);
    return () => observer.disconnect();
  }, [map]);

  return null;
};

// Draggable marker component with reverse geocoding
const DraggableMarker = ({
  position,
  icon,
  onDragEnd,
}: {
  position: [number, number];
  icon: DivIcon;
  onDragEnd?: (punto: ArrastreDeMarcador) => void;
}) => {
  const [markerPosition, setMarkerPosition] =
    useState<[number, number]>(position);
  const markerRef = useRef<MarcadorLeaflet | null>(null);

  useEffect(() => {
    setMarkerPosition(position);
  }, [position]);

  const eventHandlers = {
    dragend: async () => {
      const marker = markerRef.current;
      if (marker != null) {
        const newPos = marker.getLatLng();
        setMarkerPosition([newPos.lat, newPos.lng]);

        if (onDragEnd) {
          // Reverse geocode to get address
          try {
            const geocodeResult = await reverseGeocode(
              newPos.lat,
              newPos.lng,
              true,
            );
            onDragEnd({
              lat: newPos.lat,
              lng: newPos.lng,
              name: geocodeResult?.displayName || "Ubicación",
              displayName: geocodeResult?.displayName,
              city: geocodeResult?.city,
              state: geocodeResult?.state,
              country: geocodeResult?.country,
            });
          } catch (error) {
            console.error("Error en geocodificación inversa:", error);
            onDragEnd({ lat: newPos.lat, lng: newPos.lng, name: "Ubicación" });
          }
        }
      }
    },
  };

  return (
    <Marker
      position={markerPosition}
      icon={icon}
      draggable={true}
      eventHandlers={eventHandlers}
      ref={markerRef}
    />
  );
};

// Custom marker icons
const createMarkerIcon = (color: string) => {
  const svgIcon = `
    <svg width="32" height="40" viewBox="0 0 32 40" xmlns="http://www.w3.org/2000/svg">
      <path d="M16 0C7.163 0 0 7.163 0 16c0 8.836 16 24 16 24s16-15.164 16-24C32 7.163 24.837 0 16 0z" 
            fill="${color}" 
            stroke="#fff" 
            stroke-width="2"/>
      <circle cx="16" cy="16" r="5" fill="#fff"/>
    </svg>
  `;

  return divIcon({
    html: svgIcon,
    className: "custom-marker-icon",
    iconSize: [32, 40],
    iconAnchor: [16, 40],
    popupAnchor: [0, -40],
  });
};

const originIcon = createMarkerIcon("#2563eb");
const destinationIcon = createMarkerIcon("#22c55e");
const newDestinationIcon = createMarkerIcon("#f59e0b");
const additionalDestinationIcon = createMarkerIcon("#a855f7");

const LocationSelector = ({
  onMapClick,
  origin,
  destination,
  onPlaceSelected,
  searchValue,
  onSearchValueChange,
  selectionMode,
  setSelectionMode,
  additionalDestinations = [],
  onAddDestination,
  onRemoveDestination,
  onUpdateDestination,
}: {
  onMapClick?: (latLng: { lat: number; lng: number }) => void;
  origin?: PuntoDelMapa | null;
  destination?: PuntoDelMapa | null;
  onPlaceSelected: Destinos["handlePlaceSelected"];
  searchValue: string;
  onSearchValueChange: (valor: string) => void;
  selectionMode: ModoDeSeleccion;
  setSelectionMode: (modo: ModoDeSeleccion) => void;
  additionalDestinations?: DestinoAdicional[];
  onAddDestination?: (destino: DestinoAdicional) => boolean | void;
  onRemoveDestination?: (indice: number) => void;
  onUpdateDestination?: Destinos["handleUpdateDestination"];
}) => {
  // No registra campos: las coordenadas las escribe el mapa por sus
  // callbacks. Mira los errores porque es donde toca enseñar que falta
  // elegir el origen o el destino, que antes solo salía en el banner.
  const {
    formState: { errors },
  } = useFormContext<DatosDeFormularioDePaquete>();
  const [isAddingDestination, setIsAddingDestination] = useState(false);
  const [tempDestination, setTempDestination] =
    useState<DestinoAdicional | null>(null);
  const [message, setMessage] = useState<{
    type: "success" | "error";
    text: ReactNode;
  } | null>(null);
  const [newDestinationSearch, setNewDestinationSearch] = useState("");
  const [editingDestinationIndex, setEditingDestinationIndex] = useState<
    number | null
  >(null);

  useEffect(() => {
    if (!destination) {
      setSelectionMode("destino");
    }
    // `setSelectionMode` es el setter de un `useState` de
    // `usePackageDestinations`, y React garantiza que un setter es estable:
    // entra en las dependencias sin cambiar cuando corre el efecto.
  }, [destination, setSelectionMode]);

  const handleAddNewDestination = () => {
    setIsAddingDestination(true);
    setTempDestination(null);
    setMessage(null);
    setNewDestinationSearch("");
    setSelectionMode("nuevo_destino");
  };

  const handleConfirmNewDestination = () => {
    if (tempDestination && onAddDestination) {
      const success = onAddDestination(tempDestination);
      if (success !== false) {
        setIsAddingDestination(false);
        setTempDestination(null);
        setSelectionMode("destino");
        setMessage({
          type: "success",
          text: `Destino "${tempDestination.name}" agregado correctamente`,
        });
      } else {
        setMessage({
          type: "error",
          text: `El destino "${tempDestination.name}" ya existe`,
        });
      }

      setTimeout(() => setMessage(null), 3000);
    }
  };

  const handleCancelNewDestination = () => {
    setIsAddingDestination(false);
    setTempDestination(null);
    setNewDestinationSearch("");
    setSelectionMode("destino");
  };

  const handlePlaceSelected = (place: PuntoDelMapa & Partial<LugarElegido>) => {
    if (selectionMode === "nuevo_destino") {
      const { lat, lng, name, displayName, city, state } = place;
      if (lat && lng) {
        const addressName =
          name ||
          displayName ||
          [city, state].filter(Boolean).join(", ") ||
          "Ubicación";
        const simplifiedAddress = addressName.split(",").slice(0, 2).join(", ");

        setTempDestination({
          name: simplifiedAddress,
          lat: lat,
          lng: lng,
        });
        setNewDestinationSearch(simplifiedAddress);
      }
    } else if (editingDestinationIndex !== null) {
      // Editando un destino adicional existente
      if (onUpdateDestination && place.lat && place.lng) {
        const addressName = place.name || place.displayName || "Ubicación";
        onUpdateDestination(editingDestinationIndex, {
          name: addressName,
          lat: place.lat,
          lng: place.lng,
          city: place.city,
          state: place.state,
          country: place.country,
        });
        setEditingDestinationIndex(null);
        setSelectionMode("destino");
      }
    } else {
      // Pasar los datos correctamente formateados
      onPlaceSelected({
        lat: place.lat,
        lng: place.lng,
        address:
          place.name || place.displayName || place.address || "Ubicación",
        city: place.city,
        state: place.state,
        country: place.country,
      });
    }
  };

  const handleSearchChange = (value: string) => {
    if (selectionMode === "nuevo_destino") {
      setNewDestinationSearch(value);
    } else {
      onSearchValueChange(value);
    }
  };

  const handleMapClick = async (latLng: { lat: number; lng: number }) => {
    if (selectionMode === "nuevo_destino") {
      try {
        const geocodeResult = await reverseGeocode(
          latLng.lat,
          latLng.lng,
          true,
        );
        const addressName =
          geocodeResult?.displayName || "Ubicación sin nombre";
        const simplifiedAddress = addressName.split(",").slice(0, 2).join(", ");

        setTempDestination({
          name: simplifiedAddress,
          lat: latLng.lat,
          lng: latLng.lng,
        });
        setNewDestinationSearch(simplifiedAddress);
      } catch (error) {
        console.error("Error en geocodificación inversa:", error);
        setTempDestination({
          name: "Ubicación sin nombre",
          lat: latLng.lat,
          lng: latLng.lng,
        });
      }
    } else if (editingDestinationIndex !== null) {
      // Editando un destino adicional existente
      try {
        const geocodeResult = await reverseGeocode(
          latLng.lat,
          latLng.lng,
          true,
        );
        if (onUpdateDestination) {
          onUpdateDestination(editingDestinationIndex, {
            name: geocodeResult?.displayName || "Ubicación sin nombre",
            lat: latLng.lat,
            lng: latLng.lng,
            city: geocodeResult?.city,
            state: geocodeResult?.state,
            country: geocodeResult?.country,
          });
          setEditingDestinationIndex(null);
          setSelectionMode("destino");
        }
      } catch (error) {
        console.error("Error en geocodificación inversa:", error);
      }
    } else {
      // `onMapClick` recibe el punto, no un evento: iba envuelto en
      // `{detail:{latLng}}` y `usePackageDestinations` lee `latLng.lat`
      // directo, asi que un clic en el mapa para poner origen o destino
      // no hacia nada.
      onMapClick?.({ lat: latLng.lat, lng: latLng.lng });
    }
  };

  const handleMarkerDragEnd = (
    locationData: ArrastreDeMarcador,
    type: "origin" | "destination" | "newDestination",
  ) => {
    if (type === "origin") {
      onPlaceSelected({
        lat: locationData.lat,
        lng: locationData.lng,
        address: locationData.name || "Ubicación sin nombre",
      });
      setSelectionMode("origen");
    } else if (type === "destination") {
      onPlaceSelected({
        lat: locationData.lat,
        lng: locationData.lng,
        address: locationData.name || "Ubicación sin nombre",
      });
      setSelectionMode("destino");
    } else if (type === "newDestination") {
      setTempDestination({
        name: locationData.name || "Ubicación sin nombre",
        lat: locationData.lat,
        lng: locationData.lng,
      });
      setNewDestinationSearch(locationData.name || "");
    }
  };

  // Calculate map center based on markers
  const getMapCenter = (): [number, number] => {
    for (const punto of [tempDestination, destination, origin]) {
      if (isValidLatLng(punto)) return [punto.lat, punto.lng];
    }
    return center as [number, number];
  };

  return (
    <div className="space-y-6">
      <div>
        <h3 className="mb-2 text-xl font-semibold text-fg">
          Configuración de ubicaciones
        </h3>
        <p className="text-muted">
          Selecciona el origen, destino principal y destinos adicionales del
          paquete
        </p>
      </div>

      <div className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap sm:gap-3">
        <button
          type="button"
          onClick={() => setSelectionMode("origen")}
          className={`flex items-center justify-center gap-2 rounded-card px-3 py-3 text-sm font-medium whitespace-nowrap transition-all sm:flex-1 sm:px-4 sm:py-4 sm:text-base ${
            selectionMode === "origen"
              ? "border-2 border-accent/25 bg-accent/10 text-accent"
              : "border-2 border-border-subtle bg-card text-muted hover:border-border-subtle hover:bg-window"
          }`}
        >
          <FiMapPin className="h-4 w-4 shrink-0 sm:h-5 sm:w-5" />
          <span className="hidden sm:inline">Seleccionar Origen</span>
          <span className="sm:hidden">Origen</span>
        </button>

        <button
          type="button"
          onClick={() => setSelectionMode("destino")}
          className={`flex items-center justify-center gap-2 rounded-card px-3 py-3 text-sm font-medium whitespace-nowrap transition-all sm:flex-1 sm:px-4 sm:py-4 sm:text-base ${
            selectionMode === "destino"
              ? "border-2 border-success/25 bg-success/10 text-success"
              : "border-2 border-border-subtle bg-card text-muted hover:border-border-subtle hover:bg-window"
          }`}
        >
          <FiTarget className="h-4 w-4 shrink-0 sm:h-5 sm:w-5" />
          <span className="hidden sm:inline">Seleccionar Destino</span>
          <span className="sm:hidden">Destino</span>
        </button>

        {isAddingDestination && (
          <button
            type="button"
            onClick={() => setSelectionMode("nuevo_destino")}
            className={`col-span-2 flex items-center justify-center gap-2 rounded-card px-3 py-3 text-sm font-medium whitespace-nowrap transition-all sm:col-span-1 sm:flex-1 sm:px-4 sm:py-4 sm:text-base ${
              selectionMode === "nuevo_destino"
                ? "border-2 border-warning/25 bg-warning/10 text-warning"
                : "border-2 border-border-subtle bg-card text-muted hover:border-border-subtle hover:bg-window"
            }`}
          >
            <FiPlus className="h-4 w-4 shrink-0 sm:h-5 sm:w-5" />
            <span className="hidden sm:inline">Nuevo Destino</span>
            <span className="sm:hidden">+ Destino</span>
          </button>
        )}
      </div>

      {message && (
        <div
          className={`rounded-card border p-3 text-sm sm:p-4 sm:text-base ${
            message.type === "success"
              ? "border-success/25 bg-success/10 text-success"
              : "border-destructive/25 bg-destructive/10 text-destructive"
          }`}
        >
          <p className="font-medium break-words">{message.text}</p>
        </div>
      )}

      <div className="grid grid-cols-1 gap-3 sm:gap-4 md:grid-cols-2">
        <div className="rounded-card border border-accent/25 bg-accent/10 p-3 sm:p-4">
          <div className="mb-1 flex items-center gap-2 sm:mb-2">
            <FiMapPin className="h-4 w-4 text-accent" />
            <span className="text-sm font-semibold text-accent sm:text-base">
              Origen
            </span>
          </div>
          <p className="truncate text-sm font-medium text-accent sm:text-base">
            {origin?.name || "No seleccionado"}
          </p>
          <FieldError error={errors.origen} />
        </div>

        <div className="rounded-card border border-success/25 bg-success/10 p-3 sm:p-4">
          <div className="mb-1 flex items-center gap-2 sm:mb-2">
            <FiTarget className="h-4 w-4 text-success" />
            <span className="text-sm font-semibold text-success sm:text-base">
              Destino principal
            </span>
          </div>
          <p className="truncate text-sm font-medium text-success sm:text-base">
            {destination?.name || "No seleccionado"}
          </p>
          <FieldError error={errors.destino} />
        </div>
      </div>

      {isAddingDestination && tempDestination && (
        <div className="rounded-card border border-warning/25 bg-warning/10 p-3 sm:p-4">
          <div className="flex flex-col items-start justify-between gap-3 sm:flex-row sm:items-center">
            <div className="w-full min-w-0 flex-1">
              <div className="mb-1 flex items-center gap-2 sm:mb-2">
                <FiPlus className="h-4 w-4 shrink-0 text-warning" />
                <span className="text-sm font-semibold text-warning sm:text-base">
                  Nuevo destino
                </span>
              </div>
              <p className="truncate text-sm font-medium text-warning sm:text-base">
                {tempDestination.name}
              </p>
            </div>
            <div className="flex w-full gap-2 sm:w-auto">
              <button
                type="button"
                onClick={handleConfirmNewDestination}
                className="flex flex-1 items-center justify-center gap-2 rounded-control bg-success-bg px-3 py-2 text-xs font-medium text-success-fg transition-colors hover:bg-success-bg sm:flex-initial sm:px-4 sm:text-sm"
              >
                <FiCheck className="h-3 w-3 sm:h-4 sm:w-4" />
                Confirmar
              </button>
              <button
                type="button"
                onClick={handleCancelNewDestination}
                className="flex flex-1 items-center justify-center gap-2 rounded-control bg-destructive-bg px-3 py-2 text-xs font-medium text-white transition-colors hover:bg-destructive-bg sm:flex-initial sm:px-4 sm:text-sm"
              >
                <FiX className="h-3 w-3 sm:h-4 sm:w-4" />
                Cancelar
              </button>
            </div>
          </div>
        </div>
      )}

      {additionalDestinations && additionalDestinations.length > 0 && (
        <div className="space-y-2 sm:space-y-3">
          <h4 className="flex items-center gap-2 text-xs font-semibold text-fg sm:text-sm">
            <FiPlus className="h-3 w-3 sm:h-4 sm:w-4" />
            Destinos adicionales
          </h4>
          <div className="space-y-2">
            {additionalDestinations.map((dest, index) => (
              <div
                key={index}
                className={`flex items-center justify-between gap-2 rounded-card border p-2 transition-all sm:p-3 ${
                  editingDestinationIndex === index
                    ? "border-accent/25 bg-accent/10"
                    : "border-warning/25 bg-warning/10"
                }`}
              >
                <span className="min-w-0 flex-1 truncate text-sm font-semibold text-warning sm:text-base">
                  {dest.name}
                </span>
                <div className="flex shrink-0 items-center gap-1.5">
                  {editingDestinationIndex === index ? (
                    <button
                      type="button"
                      onClick={() => {
                        setEditingDestinationIndex(null);
                        setSelectionMode("destino");
                      }}
                      className="flex shrink-0 items-center gap-1 rounded-control px-2.5 py-1.5 text-xs font-medium whitespace-nowrap text-accent transition-colors hover:bg-accent/10 hover:text-accent sm:text-sm"
                    >
                      <FiX className="h-3 w-3 shrink-0 sm:h-4 sm:w-4" />
                      Cancelar
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => {
                        setEditingDestinationIndex(index);
                        setSelectionMode(`destino_${index}`);
                        if (onSearchValueChange)
                          onSearchValueChange(dest?.name || "");
                      }}
                      className="flex shrink-0 items-center gap-1 rounded-control px-2.5 py-1.5 text-xs font-medium whitespace-nowrap text-accent transition-colors hover:bg-accent/10 hover:text-accent sm:text-sm"
                    >
                      <FiMapPin className="h-3 w-3 shrink-0 sm:h-4 sm:w-4" />
                      Editar
                    </button>
                  )}
                  <button
                    type="button"
                    aria-label="Eliminar destino adicional"
                    onClick={() =>
                      onRemoveDestination && onRemoveDestination(index)
                    }
                    className="flex shrink-0 items-center gap-1 rounded-control p-2.5 text-destructive transition-colors hover:bg-destructive/10 hover:text-destructive"
                  >
                    <FiTrash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {!isAddingDestination && onAddDestination && (
        <button
          type="button"
          onClick={handleAddNewDestination}
          className="flex w-full items-center justify-center gap-2 rounded-card border-2 border-dashed border-warning px-3 py-3 text-sm font-semibold text-warning transition-all hover:border-warning hover:bg-warning/10 sm:px-4 sm:py-4 sm:text-base"
        >
          <FiPlus className="h-4 w-4 sm:h-5 sm:w-5" />
          <span className="hidden sm:inline">Agregar destino adicional</span>
          <span className="sm:hidden">+ Destino adicional</span>
        </button>
      )}

      {/* Instrucciones para nuevo destino */}
      {isAddingDestination && !tempDestination && (
        <div className="rounded-card border border-warning/25 bg-warning/10 p-3 sm:p-4">
          <div className="mb-2 flex items-center gap-2">
            <FiTarget className="h-4 w-4 text-warning sm:h-5 sm:w-5" />
            <span className="text-sm font-semibold text-warning sm:text-base">
              Selecciona un nuevo destino
            </span>
          </div>
          <p className="mb-2 text-xs font-medium text-warning sm:mb-3 sm:text-sm">
            Haz clic en el mapa o busca en la barra de búsqueda para agregar un
            destino adicional.
          </p>
          <button
            type="button"
            onClick={handleCancelNewDestination}
            className="text-xs font-semibold text-warning underline hover:text-warning sm:text-sm"
          >
            Cancelar
          </button>
        </div>
      )}

      <div className="relative isolate z-0 h-[300px] w-full overflow-hidden rounded-card border border-border-subtle sm:h-[420px] lg:h-[500px]">
        <div className="absolute top-2 right-2 left-14 z-[1000] sm:top-4 sm:right-4 sm:left-14 md:right-auto md:left-1/2 md:w-3/4 md:-translate-x-1/2 lg:w-1/2">
          <LocationSearch
            onPlaceSelected={handlePlaceSelected}
            searchValue={
              selectionMode === "nuevo_destino"
                ? newDestinationSearch
                : searchValue
            }
            onSearchValueChange={handleSearchChange}
            placeholder={
              selectionMode === "origen"
                ? "Buscar origen..."
                : selectionMode === "nuevo_destino"
                  ? "Buscar nuevo destino..."
                  : editingDestinationIndex !== null
                    ? `Editar destino adicional ${editingDestinationIndex + 1}...`
                    : "Buscar destino principal..."
            }
          />
        </div>
        <MapContainer
          center={center}
          zoom={5}
          style={{ width: "100%", height: "100%", zIndex: 0 }}
          zoomControl={true}
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />

          <MapEvents onMapClick={handleMapClick} />
          <Recenter center={getMapCenter()} />
          <MapResizeObserver />

          {isValidLatLng(origin) && (
            <DraggableMarker
              position={[origin.lat, origin.lng]}
              icon={originIcon}
              onDragEnd={(data) => handleMarkerDragEnd(data, "origin")}
            />
          )}

          {isValidLatLng(destination) && (
            <DraggableMarker
              position={[destination.lat, destination.lng]}
              icon={destinationIcon}
              onDragEnd={(data) => handleMarkerDragEnd(data, "destination")}
            />
          )}

          {isValidLatLng(tempDestination) && (
            <DraggableMarker
              position={[tempDestination.lat, tempDestination.lng]}
              icon={newDestinationIcon}
              onDragEnd={(data) => handleMarkerDragEnd(data, "newDestination")}
            />
          )}

          {additionalDestinations &&
            additionalDestinations.length > 0 &&
            additionalDestinations.map((dest, index) => {
              if (!dest || !isValidLatLng(dest)) return null;
              const isEditing = editingDestinationIndex === index;
              return (
                <DraggableMarker
                  key={`additional-${index}-${dest.lat}-${dest.lng}`}
                  position={[dest.lat, dest.lng]}
                  icon={
                    isEditing ? newDestinationIcon : additionalDestinationIcon
                  }
                  onDragEnd={(data) => {
                    if (onUpdateDestination) {
                      // Actualizar el destino adicional con los nuevos datos
                      onUpdateDestination(index, {
                        name: data.name || data.displayName || dest.name,
                        lat: data.lat,
                        lng: data.lng,
                      });
                    }
                  }}
                />
              );
            })}
        </MapContainer>
      </div>
    </div>
  );
};

export default LocationSelector;
