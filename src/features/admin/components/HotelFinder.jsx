import { useId, useState, useEffect, useCallback, useRef } from "react";
import StarRating from "./StarRating";
import { getImageUrl } from "@/shared/utils/imageUtils";
import OptimizedImage from "@/shared/components/ui/OptimizedImage";
import api from "@/shared/api";

const HotelFinder = ({ destination, onHotelSelect, selectedHotel }) => {
  const fieldId = useId();
  const places = null;
  const [allHotels, setAllHotels] = useState([]);
  const [customHotels, setCustomHotels] = useState([]);
  const [loading, setLoading] = useState(false);
  const [loadingCustom, setLoadingCustom] = useState(false);
  const [error, setError] = useState(null);
  const [currentPage, setCurrentPage] = useState(0);
  const [searchTerm, setSearchTerm] = useState("");
  const [sourceTab, setSourceTab] = useState("custom");
  const [isManualFormVisible, setIsManualFormVisible] = useState(false);
  const [isLoadingHotelImages, setIsLoadingHotelImages] = useState(false);
  const [customHotel, setCustomHotel] = useState({
    nombre: "",
    estrellas: 3,
    images: [],
  });

  // Ref para evitar condiciones de carrera
  const isAddingSelectedHotel = useRef(false);

  // Utilidad local para normalizar nombres (dedupe por nombre cuando no hay placeId)
  const slugifyName = (str) =>
    (str || "")
      .toString()
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "");

  useEffect(() => {
    if (!selectedHotel) {
      isAddingSelectedHotel.current = false;
      return;
    }

    // Evitar condiciones de carrera
    if (isAddingSelectedHotel.current) {
      console.log("⚠️ Ya se está agregando un hotel, evitando duplicación");
      return;
    }

    // Caso 1: No hay hoteles cargados y no estamos cargando - agregar el hotel seleccionado inmediatamente
    if (allHotels.length === 0 && !loading) {
      console.log(
        "🎯 Inicializando con hotel seleccionado para edición:",
        selectedHotel.nombre,
      );
      isAddingSelectedHotel.current = true;
      setAllHotels([selectedHotel]);
      setTimeout(() => {
        isAddingSelectedHotel.current = false;
      }, 100);
      return;
    }

    // Caso 2: Ya hay hoteles cargados - verificar si el seleccionado existe
    if (allHotels.length > 0) {
      const existingHotel = hotelExistsInList(selectedHotel, allHotels);

      if (!existingHotel) {
        console.log(
          "🏨 Agregando hotel seleccionado que no existe en la lista:",
          selectedHotel.nombre,
        );
        isAddingSelectedHotel.current = true;
        setAllHotels((prev) => {
          // Triple verificación antes de agregar
          if (!hotelExistsInList(selectedHotel, prev)) {
            console.log("✅ Hotel agregado exitosamente");
            setTimeout(() => {
              isAddingSelectedHotel.current = false;
            }, 100);
            return [selectedHotel, ...prev];
          }
          console.log(
            "⚠️ Hotel ya existía al momento de agregar - evitando duplicado",
          );
          isAddingSelectedHotel.current = false;
          return prev;
        });
      } else {
        console.log("ℹ️ Hotel ya existe en la lista:", selectedHotel.nombre);
      }
    } else if (loading) {
      console.log(
        "🔄 Esperando que se carguen los hoteles para verificar duplicados",
      );
    }
  }, [
    selectedHotel?.id,
    selectedHotel?.place_id,
    selectedHotel?.nombre,
    allHotels.length,
    loading,
  ]); // Agregar loading como dependencia

  const itemsPerPage = 3;

  // Función utilitaria para verificar si un hotel ya existe en la lista
  const hotelExistsInList = (hotelToCheck, hotelsList) => {
    const found = hotelsList.find((hotel) => {
      // Para hoteles personalizados, comparar por nombre
      if (hotel.isCustom && hotelToCheck.isCustom) {
        const match = hotel.nombre === hotelToCheck.nombre;
        if (match)
          console.log("🔍 Match encontrado por nombre (custom):", hotel.nombre);
        return match;
      }

      // Para hoteles de Google Places, comparar por place_id primero
      if (!hotel.isCustom && !hotelToCheck.isCustom) {
        // Si ambos tienen place_id, compararlos
        if (hotel.place_id && hotelToCheck.place_id) {
          const match = hotel.place_id === hotelToCheck.place_id;
          if (match)
            console.log(
              "🔍 Match encontrado por place_id (Google):",
              hotel.place_id,
              "=",
              hotelToCheck.place_id,
            );
          return match;
        }

        // Si no tienen place_id o no coinciden, comparar por nombre como fallback
        // Esto es importante para hoteles que vienen del servidor vs Google Places
        const nameMatch = hotel.nombre === hotelToCheck.nombre;
        if (nameMatch)
          console.log(
            "🔍 Match encontrado por nombre (Google fallback):",
            hotel.nombre,
          );
        return nameMatch;
      }

      return false;
    });

    console.log("🔍 Verificando duplicados:", {
      hotel: hotelToCheck.nombre,
      isCustom: hotelToCheck.isCustom,
      place_id: hotelToCheck.place_id,
      id: hotelToCheck.id,
      listaSize: hotelsList.length,
      encontrado: !!found,
    });

    return found;
  };

  const fetchHotels = useCallback(
    async (lat, lng) => {
      if (!places) return;
      setLoading(true);
      setError(null);
      setAllHotels([]);
      try {
        const originalWarn = console.warn;
        console.warn = (...args) => {
          const message = args[0];
          if (
            typeof message === "string" &&
            (message.includes(
              "google.maps.places.PlacesService is not available to new customers",
            ) ||
              message.includes(
                "google.maps.places.Autocomplete is not available to new customers",
              ))
          ) {
            return;
          }
          originalWarn.apply(console, args);
        };

        const service = new places.PlacesService(document.createElement("div"));

        console.warn = originalWarn;

        const request = {
          location: { lat, lng },
          radius: "5000",
          type: "lodging",
          fields: [
            "name",
            "rating",
            "user_ratings_total",
            "photos",
            "place_id",
          ],
        };

        const results = await new Promise((resolve, reject) => {
          service.nearbySearch(request, (results, status) => {
            if (status === places.PlacesServiceStatus.OK) {
              resolve(results || []);
            } else if (status === places.PlacesServiceStatus.ZERO_RESULTS) {
              resolve([]);
            } else {
              reject(new Error(`Error fetching hotels: ${status}`));
            }
          });
        });

        const formattedHotels = results.map((place) => ({
          id: place.place_id,
          place_id: place.place_id,
          nombre: place.name,
          estrellas: place.rating || 0,
          total_calificaciones: place.user_ratings_total || 0,
          previewImageUrl:
            place.photos && place.photos.length > 0
              ? place.photos[0].getUrl({ maxWidth: 800 })
              : null,
          googlePhotos: place.photos || [],
          totalPhotos: place.photos ? place.photos.length : 0,
          images: null,
          isCustom: false,
        }));

        console.log("🔍 Hoteles encontrados:", formattedHotels.length);
        console.log(
          "🔄 Hotel seleccionado actual:",
          selectedHotel?.nombre || "Ninguno",
        );
        setAllHotels(formattedHotels);
        setCurrentPage(0);
      } catch (err) {
        console.error("Error fetching hotels:", err);
        setError("No se pudieron cargar los hoteles. Inténtalo de nuevo.");
      } finally {
        setLoading(false);
      }
    },
    [places],
  );

  // Cargar hoteles custom desde backend (admin)
  const fetchCustomHotels = useCallback(async () => {
    setLoadingCustom(true);
    try {
      const { data } = await api.packages.getCustomHotelsFull();
      // Normalizar y agrupar por hotel (dedupe). Mantener lista de paquetes asociados
      const groups = new Map();
      (data || []).forEach((item, idx) => {
        const h = item.hotel || item;
        const key =
          h.placeId ||
          h.place_id ||
          (h.nombre
            ? `name:${slugifyName(h.nombre)}`
            : h.id || `custom-${idx}`);
        const normalizedHotel = {
          id: h.id || `custom-${idx}`,
          place_id: h.placeId || h.place_id || null,
          nombre: h.nombre,
          estrellas: h.estrellas || 0,
          total_calificaciones: h.total_calificaciones || 0,
          imagenes: (h.imagenes || []).map((img, i) => ({
            orden: img.orden || i + 1,
            tipo: img.tipo || (img.cloudinary_url ? "cloudinary" : "url"),
            contenido: img.contenido || img.cloudinary_url || img.url,
            cloudinary_public_id: img.cloudinary_public_id,
            cloudinary_url: img.cloudinary_url,
            mime_type: img.mime_type || "image/jpeg",
            nombre: img.nombre || `hotel-${i + 1}.jpg`,
          })),
          isCustom: true,
          paquetes: [],
        };

        const pkg = item.paquete || null;
        if (!groups.has(key)) {
          normalizedHotel.paquetes = pkg ? [pkg] : [];
          groups.set(key, normalizedHotel);
        } else {
          const existing = groups.get(key);
          if (pkg) existing.paquetes.push(pkg);
        }
      });
      setCustomHotels(Array.from(groups.values()));
    } catch (e) {
      console.error("Error cargando hoteles custom:", e);
    } finally {
      setLoadingCustom(false);
    }
  }, []);

  useEffect(() => {
    if (destination?.lat && destination?.lng) {
      fetchHotels(destination.lat, destination.lng);
    } else {
      setAllHotels([]);
    }
  }, [destination, fetchHotels]);

  // Cargar custom al montar (solo una vez)
  useEffect(() => {
    fetchCustomHotels();
  }, [fetchCustomHotels]);

  const handleSelectHotel = async (hotel) => {
    // Verificar si el hotel ya está seleccionado usando la función utilitaria
    if (selectedHotel) {
      const isSameHotel = hotelExistsInList(hotel, [selectedHotel]);

      if (isSameHotel) {
        // Si es el mismo hotel, deseleccionarlo
        console.log("🔄 Deseleccionando hotel:", hotel.nombre);
        onHotelSelect(null);
        setIsManualFormVisible(false);
        return;
      }
    }

    console.log(
      "🏨 Seleccionando hotel:",
      hotel.nombre,
      hotel.isCustom ? "(Personalizado)" : "(Google Places)",
    );
    setIsLoadingHotelImages(true);
    let hotelWithImages = { ...hotel };

    if (!hotel.isCustom && hotel.place_id) {
      try {
        const service = new places.PlacesService(document.createElement("div"));

        const placeDetails = await new Promise((resolve, reject) => {
          service.getDetails(
            {
              placeId: hotel.place_id,
              fields: ["photos", "name", "rating", "user_ratings_total"],
            },
            (place, status) => {
              if (status === places.PlacesServiceStatus.OK) {
                resolve(place);
              } else {
                reject(new Error(`Error fetching place details: ${status}`));
              }
            },
          );
        });

        const photosToUse = placeDetails.photos || hotel.googlePhotos || [];

        if (photosToUse.length > 0) {
          const imageUrls = [];

          for (let i = 0; i < Math.min(photosToUse.length, 10); i++) {
            try {
              const photo = photosToUse[i];

              const sizes = [
                { maxWidth: 800, maxHeight: 600 },
                { maxWidth: 600, maxHeight: 400 },
                { maxWidth: 400, maxHeight: 300 },
              ];

              let photoUrl = null;
              for (const size of sizes) {
                try {
                  photoUrl = photo.getUrl(size);
                  if (photoUrl) break;
                } catch (sizeError) {
                  console.warn(
                    `Error with size ${size.maxWidth}x${size.maxHeight}:`,
                    sizeError,
                  );
                }
              }

              if (photoUrl) {
                imageUrls.push({
                  orden: i + 1,
                  tipo: "google_places_url",
                  contenido: photoUrl,
                  mime_type: "image/jpeg",
                  nombre: `hotel-${hotel.nombre.toLowerCase().replace(/\s+/g, "-")}-${i + 1}.jpg`,
                });
              }
            } catch (photoError) {
              console.error(`Error processing photo ${i}:`, photoError);
            }
          }

          hotelWithImages = {
            ...hotel,
            imagenes: imageUrls,
            googlePhotos: undefined,
            previewImageUrl: null,
          };
        } else {
          hotelWithImages = {
            ...hotel,
            imagenes: [],
            googlePhotos: undefined,
          };
        }
      } catch (error) {
        if (hotel.googlePhotos && hotel.googlePhotos.length > 0) {
          try {
            const fallbackImages = [];

            for (let i = 0; i < Math.min(hotel.googlePhotos.length, 10); i++) {
              try {
                const photo = hotel.googlePhotos[i];
                const photoUrl = photo.getUrl({
                  maxWidth: 800,
                  maxHeight: 600,
                });

                if (photoUrl) {
                  fallbackImages.push({
                    orden: i + 1,
                    tipo: "google_places_url",
                    contenido: photoUrl,
                    mime_type: "image/jpeg",
                    nombre: `hotel-${hotel.nombre.toLowerCase().replace(/\s+/g, "-")}-${i + 1}.jpg`,
                  });
                }
              } catch (individualPhotoError) {
                // Error silencioso para fotos individuales
              }
            }

            hotelWithImages = {
              ...hotel,
              imagenes: fallbackImages,
              googlePhotos: undefined,
              previewImageUrl: null,
            };
          } catch (fallbackError) {
            console.error("Error con imágenes de fallback:", fallbackError);
            hotelWithImages = {
              ...hotel,
              imagenes: [],
              googlePhotos: undefined,
              previewImageUrl: null,
            };
          }
        } else {
          hotelWithImages = {
            ...hotel,
            imagenes: [],
            googlePhotos: undefined,
            previewImageUrl: null,
          };
        }
      }
    } else if (hotel.isCustom && hotel.images) {
      hotelWithImages = {
        ...hotel,
        imagenes: hotel.images.map((img, index) => ({
          orden: index + 1,
          tipo: img.file ? "file" : "url",
          contenido: img.url,
          mime_type: img.file ? img.file.type : "image/jpeg",
          nombre: img.file ? img.file.name : `custom-hotel-${index + 1}.jpeg`,
          file: img.file,
        })),
        images: undefined,
      };
    }

    setIsLoadingHotelImages(false);
    onHotelSelect(hotelWithImages);
    setIsManualFormVisible(false);
  };

  const handleShowManualForm = () => {
    console.log(
      "📝 Mostrando formulario manual - deseleccionando hotel actual",
    );
    onHotelSelect(null); // Deseleccionar hotel actual
    setIsManualFormVisible(true);
  };

  const handleAddCustomHotel = () => {
    if (!customHotel.nombre.trim()) {
      setError("Por favor, ingresa el nombre del hotel.");
      return;
    }
    setError(null);

    const newHotel = {
      id: `custom-${Date.now()}`,
      nombre: customHotel.nombre,
      estrellas: customHotel.estrellas,
      imagenes: customHotel.images.map((img, index) => ({
        orden: index + 1,
        tipo: img.file ? "file" : "url",
        contenido: img.url,
        mime_type: img.file ? img.file.type : "image/jpeg",
        nombre: img.file ? img.file.name : `custom-hotel-${index + 1}.jpeg`,
        file: img.file,
      })),
      isCustom: true,
      total_calificaciones: null,
    };

    // Agregar el nuevo hotel al inicio de la lista
    setAllHotels((prev) => [newHotel, ...prev]);

    // Seleccionar el nuevo hotel (esto deselecciona automáticamente cualquier hotel anterior)
    onHotelSelect(newHotel);

    // Limpiar el formulario
    setCustomHotel({ nombre: "", estrellas: 3, images: [] });
    setIsManualFormVisible(false);

    console.log(
      "✅ Hotel personalizado creado y seleccionado:",
      newHotel.nombre,
    );
  };

  const handleCustomHotelChange = (e) => {
    const { name, value } = e.target;
    setCustomHotel((prev) => ({ ...prev, [name]: value }));
  };

  const handleCustomHotelImagesChange = async (e) => {
    const files = Array.from(e.target.files);
    const imageUrls = files.map((file) => ({
      url: URL.createObjectURL(file),
      file,
    }));
    setCustomHotel((prev) => ({
      ...prev,
      images: [...prev.images, ...imageUrls],
    }));
  };

  const filterHotelsByName = (hotels, term) => {
    if (!term.trim()) return hotels;
    return hotels.filter((hotel) =>
      hotel.nombre.toLowerCase().includes(term.toLowerCase()),
    );
  };

  let sourceHotels = [];
  if (sourceTab === "google") {
    sourceHotels = allHotels;
  } else if (sourceTab === "custom") {
    sourceHotels = customHotels;
  } else {
    // Combinar sin duplicados, priorizando custom sobre google/manual
    const map = new Map();
    // Primero custom
    for (const h of customHotels) {
      const key = h.place_id || `name:${slugifyName(h.nombre)}` || h.id;
      map.set(key, h);
    }
    // Luego Google/otros si no existen
    for (const h of allHotels) {
      const key = h.place_id || `name:${slugifyName(h.nombre)}` || h.id;
      if (!map.has(key)) map.set(key, h);
    }
    sourceHotels = Array.from(map.values());
  }
  const filteredHotels = filterHotelsByName(sourceHotels, searchTerm);
  const totalPages = Math.ceil(filteredHotels.length / itemsPerPage);
  const getCurrentHotels = () => {
    const startIndex = currentPage * itemsPerPage;
    return filteredHotels.slice(startIndex, startIndex + itemsPerPage);
  };

  const nextPage = () =>
    setCurrentPage((prev) => Math.min(prev + 1, totalPages - 1));
  const prevPage = () => setCurrentPage((prev) => Math.max(prev - 1, 0));
  const handleSearchChange = (e) => {
    setSearchTerm(e.target.value);
    setCurrentPage(0);
  };
  const clearSearch = () => {
    setSearchTerm("");
    setCurrentPage(0);
  };

  return (
    <div className="overflow-hidden rounded-control bg-card">
      <div className="p-6">
        {!destination?.lat ? (
          <div className="py-12 text-center">
            <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-accent/10">
              <svg
                className="h-8 w-8 text-accent"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={1.5}
                  d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"
                />
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={1.5}
                  d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"
                />
              </svg>
            </div>
            <h4 className="mb-2 text-lg font-semibold text-fg">
              Destino requerido
            </h4>
            <p className="mx-auto max-w-sm text-muted">
              Selecciona un destino en el mapa para buscar hoteles cercanos y
              completar tu paquete de viaje.
            </p>
          </div>
        ) : (
          <>
            {/* Tabs de fuente */}
            <div className="mb-4">
              <div className="inline-flex rounded-control border border-border-subtle bg-window p-1">
                {[
                  { key: "google", label: "Google" },
                  { key: "custom", label: "Personalizados" },
                  { key: "todos", label: "Todos" },
                ].map((tab) => (
                  <button
                    key={tab.key}
                    type="button"
                    onClick={() => {
                      setSourceTab(tab.key);
                      setCurrentPage(0);
                    }}
                    className={`rounded-control px-3 py-1.5 text-sm transition-colors ${
                      sourceTab === tab.key
                        ? "bg-card text-accent"
                        : "text-muted hover:text-fg"
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
              {sourceTab === "custom" && loadingCustom && (
                <span className="ml-3 text-sm text-muted">Cargando...</span>
              )}
            </div>

            {/* Barra de búsqueda mejorada */}
            <div className="mb-6">
              <label
                htmlFor="hotelSearch"
                className="mb-2 block text-sm font-medium text-fg"
              >
                Buscar hotel por nombre
              </label>
              <div className="group relative">
                <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-4">
                  <svg
                    className="h-5 w-5 text-muted transition-colors group-focus-within:text-accent"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                    />
                  </svg>
                </div>
                <input
                  id="hotelSearch"
                  type="text"
                  placeholder="Escribe el nombre del hotel que buscas..."
                  value={searchTerm}
                  onChange={handleSearchChange}
                  onKeyDown={(e) => e.key === "Enter" && e.preventDefault()}
                  className="w-full rounded-control border border-border-subtle bg-card py-3 pr-12 pl-12 text-fg placeholder-muted transition-all duration-200 focus:border-accent focus:ring-2 focus:ring-accent/30"
                />
                {searchTerm && (
                  <button
                    type="button"
                    onClick={clearSearch}
                    className="group absolute inset-y-0 right-0 flex items-center pr-4 text-muted transition-colors hover:text-muted"
                  >
                    <div className="flex h-8 w-8 items-center justify-center rounded-control bg-divider transition-colors group-hover:bg-divider">
                      <svg
                        className="h-4 w-4"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M6 18L18 6M6 6l12 12"
                        />
                      </svg>
                    </div>
                  </button>
                )}
              </div>
            </div>

            {/* Estados de carga y error mejorados */}
            <div className="mb-6">
              {loading ? (
                <div className="rounded-control border border-accent/25 bg-accent/10 p-8 text-center">
                  <div className="relative mb-4">
                    <div className="mx-auto h-12 w-12">
                      <div className="absolute inset-0 animate-ping rounded-full border-4 border-accent/25"></div>
                      <div className="relative h-12 w-12 animate-spin rounded-full border-4 border-accent border-t-transparent"></div>
                    </div>
                  </div>
                  <h4 className="text-md mb-1 font-medium text-accent">
                    Buscando hoteles
                  </h4>
                  <p className="text-sm text-accent">
                    Encontrando opciones cerca de {destination?.name}...
                  </p>
                </div>
              ) : error && !isManualFormVisible ? (
                <div className="rounded-control border border-destructive/25 bg-destructive/10 p-6">
                  <div className="flex items-start gap-3">
                    <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-control bg-destructive/10">
                      <svg
                        className="h-5 w-5 text-destructive"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                        />
                      </svg>
                    </div>
                    <div className="flex-1">
                      <h4 className="text-md mb-2 font-medium text-destructive">
                        Error al cargar hoteles
                      </h4>
                      <p className="mb-3 text-sm text-destructive">{error}</p>
                      <button
                        type="button"
                        onClick={() =>
                          destination?.lat &&
                          fetchHotels(destination.lat, destination.lng)
                        }
                        className="inline-flex items-center gap-2 rounded-control bg-destructive-bg px-3 py-2 text-sm font-medium text-white transition-colors hover:bg-destructive-bg"
                      >
                        <svg
                          className="h-4 w-4"
                          fill="none"
                          viewBox="0 0 24 24"
                          stroke="currentColor"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
                          />
                        </svg>
                        Intentar de nuevo
                      </button>
                    </div>
                  </div>
                </div>
              ) : filteredHotels.length > 0 ? (
                <div className="relative">
                  {/* Grid de hoteles mejorado */}
                  <div className="grid grid-cols-1 gap-4 lg:grid-cols-2 xl:grid-cols-3">
                    {getCurrentHotels().map((hotel) => {
                      // Determinar si el hotel está seleccionado usando la función utilitaria
                      const isSelected = (() => {
                        if (!selectedHotel) return false;
                        const selKey =
                          selectedHotel.place_id ||
                          `name:${slugifyName(selectedHotel.nombre)}` ||
                          selectedHotel.id;
                        const cardKey =
                          hotel.place_id ||
                          `name:${slugifyName(hotel.nombre)}` ||
                          hotel.id;
                        return selKey === cardKey;
                      })();

                      // Obtener la URL de la imagen usando las utilidades
                      let imageUrl = null;
                      if (hotel.isCustom) {
                        // Para hoteles personalizados, usar la primera imagen (preferir cloudinary/url
                        const firstImage =
                          hotel.imagenes?.[0] || hotel.images?.[0];
                        if (firstImage) {
                          if (firstImage.file) {
                            imageUrl = URL.createObjectURL(firstImage.file);
                          } else if (
                            firstImage.cloudinary_url ||
                            firstImage.cloudinary_public_id
                          ) {
                            imageUrl = getImageUrl(
                              firstImage.cloudinary_url || firstImage,
                            );
                          } else {
                            imageUrl = getImageUrl(
                              firstImage.contenido || firstImage.url,
                            );
                          }
                        }
                      } else {
                        // Para hoteles de Google Places
                        if (hotel.imagenes?.[0]?.contenido) {
                          imageUrl = getImageUrl(hotel.imagenes[0].contenido);
                        } else if (hotel.previewImageUrl) {
                          imageUrl = hotel.previewImageUrl;
                        }
                      }

                      return (
                        <div
                          key={hotel.id}
                          className={`group relative transform cursor-pointer overflow-hidden rounded-control bg-card transition-all duration-200 hover:-translate-y-1 ${
                            isSelected
                              ? "border-2 border-success bg-success/10 ring-4 ring-success/30"
                              : "border border-border-subtle hover:border-accent/25"
                          }`}
                        >
                          {/* Imagen del hotel */}
                          {imageUrl ? (
                            <div className="relative h-48 overflow-hidden">
                              <img
                                src={imageUrl}
                                alt={hotel.nombre}
                                className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                              />

                              {/* Badge de tipo de hotel */}
                              <div className="absolute top-3 left-3">
                                {hotel.isCustom ? (
                                  <span className="flex items-center gap-1 rounded-full bg-accent-bg px-2 py-1 text-xs font-medium text-white">
                                    <svg
                                      className="h-3 w-3"
                                      fill="none"
                                      viewBox="0 0 24 24"
                                      stroke="currentColor"
                                    >
                                      <path
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        strokeWidth={2}
                                        d="M5.121 17.804A13.937 13.937 0 0112 16c2.5 0 4.847.655 6.879 1.804M15 10a3 3 0 11-6 0 3 3 0 016 0zm6 2a9 9 0 11-18 0 9 9 0 0118 0z"
                                      />
                                    </svg>
                                    Personalizado
                                  </span>
                                ) : (
                                  <span className="flex items-center gap-1 rounded-full bg-success-bg px-2 py-1 text-xs font-medium text-white">
                                    <svg
                                      className="h-3 w-3"
                                      fill="none"
                                      viewBox="0 0 24 24"
                                      stroke="currentColor"
                                    >
                                      <path
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        strokeWidth={2}
                                        d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"
                                      />
                                      <path
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        strokeWidth={2}
                                        d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"
                                      />
                                    </svg>
                                    Google Places
                                  </span>
                                )}
                              </div>

                              {/* Badge de selección */}
                              {isSelected && (
                                <div className="absolute top-3 right-3 flex items-center gap-1 rounded-full bg-success-bg px-2 py-1 text-xs font-medium text-white">
                                  <svg
                                    className="h-3 w-3"
                                    fill="none"
                                    stroke="currentColor"
                                    viewBox="0 0 24 24"
                                  >
                                    <path
                                      strokeLinecap="round"
                                      strokeLinejoin="round"
                                      strokeWidth={2}
                                      d="M5 13l4 4L19 7"
                                    />
                                  </svg>
                                  Seleccionado
                                </div>
                              )}

                              {/* Badge de fotos */}
                              {!hotel.isCustom && hotel.totalPhotos > 1 && (
                                <div className="absolute bottom-3 left-3 flex items-center gap-1 rounded-control bg-black/70 px-2 py-1 text-xs text-white">
                                  <svg
                                    className="h-3 w-3"
                                    fill="none"
                                    viewBox="0 0 24 24"
                                    stroke="currentColor"
                                  >
                                    <path
                                      strokeLinecap="round"
                                      strokeLinejoin="round"
                                      strokeWidth={2}
                                      d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 002 2z"
                                    />
                                  </svg>
                                  <span>{Math.min(hotel.totalPhotos, 3)}</span>
                                </div>
                              )}

                              {/* Indicador de calidad */}
                              {hotel.estrellas >= 4.5 && (
                                <div className="absolute right-3 bottom-3 flex items-center gap-1 rounded-control bg-warning-bg px-2 py-1 text-xs text-white">
                                  <svg
                                    className="h-3 w-3"
                                    fill="currentColor"
                                    viewBox="0 0 24 24"
                                  >
                                    <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
                                  </svg>
                                  Destacado
                                </div>
                              )}
                            </div>
                          ) : (
                            <div className="flex h-48 flex-col items-center justify-center bg-divider">
                              <div className="mb-2 flex h-12 w-12 items-center justify-center rounded-control bg-divider">
                                <svg
                                  className="h-6 w-6 text-muted"
                                  fill="none"
                                  stroke="currentColor"
                                  viewBox="0 0 24 24"
                                >
                                  <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    strokeWidth={1.5}
                                    d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-4m-5 0H9m0 0H7m2 0v-5a2 2 0 012-2h2a2 2 0 012 2v5m-6 0V9a2 2 0 012-2h2a2 2 0 012 2v12"
                                  />
                                </svg>
                              </div>
                              <p className="text-sm text-muted">Sin imagen</p>
                            </div>
                          )}

                          {/* Contenido de la tarjeta */}
                          <div className="p-4">
                            <div className="mb-2">
                              <h4 className="truncate text-lg font-semibold text-fg">
                                {hotel.nombre}
                              </h4>
                              {hotel.isCustom && (
                                <p className="text-xs text-accent">
                                  Hotel personalizado
                                </p>
                              )}
                              {Array.isArray(hotel.paquetes) &&
                                hotel.paquetes.length > 0 && (
                                  <p className="text-[11px] text-muted">
                                    {hotel.paquetes.length === 1 ? (
                                      <>
                                        Paquete: {hotel.paquetes[0].titulo} (
                                        {hotel.paquetes[0].codigoUrl})
                                      </>
                                    ) : (
                                      <>
                                        Usado en {hotel.paquetes.length}{" "}
                                        paquetes
                                      </>
                                    )}
                                  </p>
                                )}
                            </div>

                            {/* Rating y reseñas */}
                            <div className="mb-3 flex items-center justify-between">
                              <div className="flex items-center gap-2">
                                <StarRating
                                  rating={hotel.estrellas}
                                  size="sm"
                                />
                                <div className="flex flex-col">
                                  <span className="text-sm font-medium text-fg">
                                    {hotel.estrellas.toFixed(1)}
                                  </span>
                                  {hotel.total_calificaciones &&
                                    hotel.total_calificaciones > 0 && (
                                      <span className="text-xs text-muted">
                                        {hotel.total_calificaciones} reseñas
                                      </span>
                                    )}
                                </div>
                              </div>

                              {/* Indicador de calidad */}
                              {hotel.estrellas >= 4.5 ? (
                                <div className="rounded-control bg-warning/10 px-2 py-1 text-xs font-medium text-warning">
                                  Excelente
                                </div>
                              ) : hotel.estrellas >= 4.0 ? (
                                <div className="rounded-control bg-success/10 px-2 py-1 text-xs font-medium text-success">
                                  Muy bueno
                                </div>
                              ) : hotel.estrellas >= 3.0 ? (
                                <div className="rounded-control bg-accent/10 px-2 py-1 text-xs font-medium text-accent">
                                  Bueno
                                </div>
                              ) : null}
                            </div>

                            {/* Botón de selección */}
                            <button
                              type="button"
                              aria-pressed={isSelected}
                              onClick={() => handleSelectHotel(hotel)}
                              className={`flex w-full items-center justify-center gap-2 rounded-control px-3 py-2 font-medium text-white transition-all duration-200 ${
                                isSelected
                                  ? "bg-success-bg hover:bg-success-bg"
                                  : "bg-accent-bg hover:bg-accent-bg"
                              } ${isLoadingHotelImages ? "cursor-wait opacity-75" : ""}`}
                              disabled={isLoadingHotelImages}
                            >
                              {isLoadingHotelImages ? (
                                <>
                                  <svg
                                    className="h-4 w-4 animate-spin text-white"
                                    xmlns="http://www.w3.org/2000/svg"
                                    fill="none"
                                    viewBox="0 0 24 24"
                                  >
                                    <circle
                                      className="opacity-25"
                                      cx="12"
                                      cy="12"
                                      r="10"
                                      stroke="currentColor"
                                      strokeWidth="4"
                                    ></circle>
                                    <path
                                      className="opacity-75"
                                      fill="currentColor"
                                      d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                                    ></path>
                                  </svg>
                                  <span>Cargando...</span>
                                </>
                              ) : isSelected ? (
                                <>
                                  <svg
                                    className="h-4 w-4"
                                    fill="none"
                                    stroke="currentColor"
                                    viewBox="0 0 24 24"
                                  >
                                    <path
                                      strokeLinecap="round"
                                      strokeLinejoin="round"
                                      strokeWidth={2}
                                      d="M5 13l4 4L19 7"
                                    />
                                  </svg>
                                  <span>Seleccionado</span>
                                </>
                              ) : (
                                <span>Seleccionar</span>
                              )}
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {/* Paginación mejorada */}
                  {totalPages > 1 && (
                    <div className="mt-8 flex flex-col items-center justify-between gap-4 sm:flex-row">
                      <button
                        type="button"
                        onClick={prevPage}
                        disabled={currentPage === 0}
                        className={`flex items-center gap-2 rounded-control px-4 py-2.5 transition-all ${
                          currentPage === 0
                            ? "cursor-not-allowed bg-divider text-muted"
                            : "bg-accent-bg text-white hover:bg-accent-bg"
                        }`}
                      >
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          className="h-5 w-5"
                          viewBox="0 0 20 20"
                          fill="currentColor"
                        >
                          <path
                            fillRule="evenodd"
                            d="M12.707 5.293a1 1 0 010 1.414L9.414 10l3.293 3.293a1 1 0 01-1.414 1.414l-4-4a1 1 0 010-1.414l4-4a1 1 0 011.414 0z"
                            clipRule="evenodd"
                          />
                        </svg>
                        Anterior
                      </button>

                      <div className="flex items-center gap-1">
                        {Array.from({ length: totalPages }).map((_, index) => (
                          <button
                            type="button"
                            key={index}
                            onClick={() => setCurrentPage(index)}
                            className={`flex h-9 w-9 items-center justify-center rounded-control transition-all ${
                              currentPage === index
                                ? "bg-accent-bg text-white"
                                : "bg-divider text-fg hover:bg-divider"
                            }`}
                          >
                            {index + 1}
                          </button>
                        ))}
                      </div>

                      <button
                        type="button"
                        onClick={nextPage}
                        disabled={currentPage === totalPages - 1}
                        className={`flex items-center gap-2 rounded-control px-4 py-2.5 transition-all ${
                          currentPage === totalPages - 1
                            ? "cursor-not-allowed bg-divider text-muted"
                            : "bg-accent-bg text-white hover:bg-accent-bg"
                        }`}
                      >
                        Siguiente
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          className="h-5 w-5"
                          viewBox="0 0 20 20"
                          fill="currentColor"
                        >
                          <path
                            fillRule="evenodd"
                            d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z"
                            clipRule="evenodd"
                          />
                        </svg>
                      </button>
                    </div>
                  )}
                </div>
              ) : (
                <div className="rounded-control border border-border-subtle bg-window py-8 text-center">
                  {searchTerm ? (
                    <>
                      <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-control bg-accent/10">
                        <svg
                          className="h-6 w-6 text-accent"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={1.5}
                            d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                          />
                        </svg>
                      </div>
                      <h4 className="text-md mb-2 font-medium text-fg">
                        No encontramos hoteles con ese nombre
                      </h4>
                      <p className="mb-3 text-sm text-muted">
                        No hay resultados para "{searchTerm}"
                      </p>
                      <button
                        type="button"
                        onClick={clearSearch}
                        className="inline-flex items-center rounded-control border border-border-subtle bg-card px-3 py-2 text-sm font-medium text-fg hover:bg-window"
                      >
                        Limpiar búsqueda
                      </button>
                    </>
                  ) : (
                    <>
                      <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-control bg-accent/10">
                        <svg
                          className="h-6 w-6 text-accent"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={1.5}
                            d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6"
                          />
                        </svg>
                      </div>
                      <h4 className="text-md mb-2 font-medium text-fg">
                        No hay hoteles disponibles
                      </h4>
                      <p className="text-sm text-muted">
                        No encontramos hoteles cercanos en esta ubicación
                      </p>
                    </>
                  )}
                </div>
              )}
            </div>

            {/* Sección manual mejorada */}
            <div className="border-t border-border-subtle pt-4">
              {!isManualFormVisible ? (
                <div className="text-center">
                  <button
                    type="button"
                    onClick={handleShowManualForm}
                    className="inline-flex items-center rounded-control border border-transparent bg-accent-bg px-4 py-2 text-sm font-medium text-white transition-all duration-200 hover:bg-accent-bg"
                  >
                    <svg
                      className="mr-2 -ml-1 h-4 w-4"
                      xmlns="http://www.w3.org/2000/svg"
                      viewBox="0 0 20 20"
                      fill="currentColor"
                    >
                      <path
                        fillRule="evenodd"
                        d="M10 5a1 1 0 011 1v3h3a1 1 0 110 2h-3v3a1 1 0 11-2 0v-3H6a1 1 0 110-2h3V6a1 1 0 011-1z"
                        clipRule="evenodd"
                      />
                    </svg>
                    Agregar hotel manualmente
                  </button>
                  <p className="mt-2 text-sm text-muted">
                    ¿No encuentras tu hotel? Agrégalo manualmente con toda la
                    información
                  </p>
                </div>
              ) : (
                <div className="rounded-control border border-accent/25 bg-accent/10 p-4">
                  <div className="mb-4 flex items-center justify-between">
                    <h4 className="text-lg font-semibold text-fg">
                      Agregar hotel manualmente
                    </h4>
                    <button
                      type="button"
                      onClick={() => setIsManualFormVisible(false)}
                      className="rounded-full p-1 text-muted transition-colors hover:bg-accent/10 hover:text-fg"
                    >
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        className="h-5 w-5"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M6 18L18 6M6 6l12 12"
                        />
                      </svg>
                    </button>
                  </div>

                  {error && isManualFormVisible && (
                    <div className="mb-5 flex items-start rounded-control border-l-4 border-destructive bg-destructive/10 p-4">
                      <svg
                        className="mt-0.5 mr-2 h-5 w-5 text-destructive"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                        />
                      </svg>
                      <p className="text-destructive">{error}</p>
                    </div>
                  )}

                  <div className="mb-6 grid grid-cols-1 gap-6 md:grid-cols-2">
                    <div>
                      <label
                        htmlFor={`${fieldId}-nombre`}
                        className="mb-2 block text-sm font-medium text-fg"
                      >
                        Nombre del Hotel *
                      </label>
                      <input
                        id={`${fieldId}-nombre`}
                        type="text"
                        name="nombre"
                        placeholder="Ej. Hotel Paradise"
                        value={customHotel.nombre}
                        onChange={handleCustomHotelChange}
                        className="w-full rounded-control border border-border-subtle p-3 transition duration-200 focus:border-accent focus:ring-2 focus:ring-accent/30"
                      />
                    </div>
                    <div>
                      <label className="mb-2 block text-sm font-medium text-fg">
                        Calificación
                      </label>
                      <div className="flex items-center gap-3">
                        <StarRating
                          rating={customHotel.estrellas}
                          setRating={(rating) =>
                            setCustomHotel((prev) => ({
                              ...prev,
                              estrellas: rating,
                            }))
                          }
                          interactive
                          size="md"
                        />
                        <span className="rounded-full border border-border-subtle bg-card px-3 py-1 text-sm font-medium text-muted">
                          {customHotel.estrellas} estrellas
                        </span>
                      </div>
                    </div>
                    <div className="md:col-span-2">
                      <label className="mb-2 block text-sm font-medium text-fg">
                        Imágenes del Hotel
                      </label>
                      <div className="flex w-full items-center justify-center">
                        <label className="flex h-32 w-full cursor-pointer flex-col rounded-control border-2 border-dashed border-border-subtle transition-all duration-200 hover:border-accent/25 hover:bg-accent/10">
                          <div className="flex flex-col items-center justify-center pt-7">
                            <svg
                              className="h-10 w-10 text-muted"
                              fill="none"
                              stroke="currentColor"
                              viewBox="0 0 24 24"
                            >
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={1.5}
                                d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
                              />
                            </svg>
                            <p className="pt-1 text-sm tracking-wider text-muted">
                              Haz clic para subir imágenes o arrástralas aquí
                            </p>
                          </div>
                          <input
                            type="file"
                            multiple
                            accept="image/*"
                            onChange={handleCustomHotelImagesChange}
                            className="opacity-0"
                          />
                        </label>
                      </div>
                      <div className="mt-4 flex flex-wrap gap-3">
                        {customHotel.images.map((img, index) => (
                          <div key={index} className="group relative">
                            <img
                              src={img.url}
                              alt={`preview ${index}`}
                              className="h-24 w-24 rounded-control object-cover transition-transform duration-200 group-hover:scale-105"
                            />
                            <button
                              type="button"
                              onClick={() =>
                                setCustomHotel((prev) => ({
                                  ...prev,
                                  images: prev.images.filter(
                                    (_, i) => i !== index,
                                  ),
                                }))
                              }
                              className="absolute -top-2 -right-2 flex h-6 w-6 items-center justify-center rounded-full bg-destructive-bg text-xs text-white opacity-0 transition-opacity duration-200 group-hover:opacity-100"
                            >
                              ×
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                  <div className="flex justify-end">
                    <button
                      type="button"
                      onClick={handleAddCustomHotel}
                      className="inline-flex transform items-center rounded-card border border-transparent bg-accent-bg px-6 py-3 text-base font-medium text-white transition-all duration-200 hover:-translate-y-0.5 hover:from-blue-700 hover:to-blue-800 focus:ring-2 focus:ring-accent/30 focus:ring-offset-2 focus:outline-none"
                    >
                      <svg
                        className="mr-3 -ml-1 h-5 w-5"
                        xmlns="http://www.w3.org/2000/svg"
                        viewBox="0 0 20 20"
                        fill="currentColor"
                      >
                        <path
                          fillRule="evenodd"
                          d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                          clipRule="evenodd"
                        />
                      </svg>
                      Agregar y Seleccionar Hotel
                    </button>
                  </div>
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default HotelFinder;
