import { useState, useEffect, useCallback, useRef } from "react";
import {
  FiImage,
  FiUpload,
  FiSearch,
  FiTrash2,
  FiMove,
  FiStar,
  FiInfo,
  FiPlus,
  FiChevronLeft,
  FiChevronRight,
} from "react-icons/fi";
import api from "@/shared/api";
import { cloudinaryService } from "@/shared/services/cloudinaryService";
import { safeCreateGeocoder } from "@/shared/utils/mapsUtils";
import OptimizedImage from "@/shared/components/ui/OptimizedImage";
import { mensajeDeError } from "@/shared/api/parseResponse";
import type { ChangeEvent, DragEvent } from "react";
import type { ImagenDeFormulario } from "@/features/admin/utils/packageImages";

/**
 * Una imagen del gestor, en cualquiera de sus tres vidas: recien elegida
 * del disco (`file`), subiendose a Cloudinary (`status`), o ya guardada
 * (`cloudinary_url`).
 */
type ImagenDelGestor = ImagenDeFormulario & {
  id?: string | number;
  /** De donde salio: "pexels", "user_upload", "google_places". */
  source?: string | null;
  status?: "idle" | "uploading" | "success" | "error";
  uploadProgress?: number | null;
  errorReason?: string | null;
};

/** Una subida que no entro, para poder reintentarla. */
type SubidaFallida = {
  file: File;
  reason: string;
  status?: number;
  retriable?: boolean;
};

/** Los componentes de direccion que devuelve el geocoder de Google. */
type ComponenteDeDireccion = {
  types?: string[];
  long_name?: string;
  short_name?: string;
};

type UbicacionDeDestino = {
  city?: string | null;
  municipality?: string | null;
  state?: string | null;
  country?: string | null;
};

// Helper para extraer componentes de dirección de Google y construir jerarquía
const extractLocationComponents = (
  addressComponents: ComponenteDeDireccion[] = [],
): UbicacionDeDestino => {
  const get = (type: string) => {
    const comp = addressComponents.find((c) => c.types?.includes(type));
    return comp?.long_name || comp?.short_name || null;
  };
  // En MX a veces municipio puede venir como administrative_area_level_3 o level_2
  const locality = get("locality") || get("sublocality") || null; // ciudad
  const municipality =
    get("administrative_area_level_2") ||
    get("administrative_area_level_3") ||
    null; // municipio
  const state = get("administrative_area_level_1") || null; // estado
  const country = get("country") || null; // país

  return { city: locality, municipality, state, country };
};

// Cache simple para resultados de geocodificación por lat,lng
const geocodeCache = new Map<string, unknown>();

const geocodeLatLngToComponents = async (
  lat?: number | string | null,
  lng?: number | string | null,
) => {
  const key = `${lat},${lng}`;
  if (geocodeCache.has(key)) return geocodeCache.get(key);

  const geocoder = safeCreateGeocoder();
  if (!geocoder) return null;
  const result = await new Promise((resolve) => {
    geocoder.geocode(
      { location: { lat: Number(lat), lng: Number(lng) } },
      (results, status) => {
        if (status === "OK" && results && results.length > 0) {
          resolve(results[0]);
        } else {
          resolve(null);
        }
      },
    );
  });

  if (result) {
    geocodeCache.set(key, result);
  }
  return result;
};

const Spinner = () => (
  <div className="flex flex-col items-center justify-center px-4 py-12">
    <div className="relative">
      <div className="h-12 w-12 animate-spin rounded-full border-4 border-border-subtle border-t-blue-600"></div>
      <div className="absolute inset-0 h-12 w-12 animate-ping rounded-full border-4 border-transparent border-r-blue-400"></div>
    </div>
    <p className="mt-4 font-medium text-muted">Generando imágenes...</p>
    <p className="text-sm text-muted">Esto puede tomar unos segundos</p>
  </div>
);

const ImageTile = ({
  image,
  index,
  total,
  onRemove,
  onMove,
  onDragStart,
  onDragEnd,
  onDragOver,
  onDrop,
  isDragging,
  isDragOver,
  draggedIndex,
}: {
  image: ImagenDelGestor;
  index: number;
  total: number;
  onRemove: (id?: string | number) => void;
  onMove: (desde: number, hasta: number) => void;
  onDragStart: (e: DragEvent<HTMLDivElement>, indice: number) => void;
  onDragEnd: () => void;
  onDragOver: (e: DragEvent<HTMLDivElement>, indice: number) => void;
  onDrop: (e: DragEvent<HTMLDivElement>, indice: number) => void;
  isDragging: boolean;
  isDragOver: boolean;
  draggedIndex: number | null;
}) => (
  <div
    role="presentation"
    draggable
    onDragStart={(e) => onDragStart(e, index)}
    onDragEnd={onDragEnd}
    onDragOver={(e) => onDragOver(e, index)}
    onDrop={(e) => onDrop(e, index)}
    className={`group relative aspect-square overflow-hidden rounded-card border-2 border-border-subtle bg-card transition-all duration-300 ${
      isDragOver && draggedIndex !== index
        ? "drop-target-active ring-4 ring-accent/30"
        : ""
    } ${isDragging && draggedIndex === index ? "image-tile-dragging opacity-70" : "cursor-grab hover:cursor-grab"} hover:scale-105 hover:border-border-subtle active:cursor-grabbing`}
    style={{
      transformStyle: "preserve-3d",
      zIndex: isDragging && draggedIndex === index ? 1000 : "auto",
    }}
  >
    <div
      className={`absolute ${index === 0 ? "bottom-3 left-3" : "top-3 left-3"} z-20 flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-bold transition-all duration-200 ${
        index === 0
          ? "glow-effect bg-warning-bg text-warning-fg"
          : "bg-fg text-white"
      }`}
    >
      {index === 0 && <FiStar className="h-3 w-3" />}#{index + 1}
    </div>

    {isDragOver && draggedIndex !== index && (
      <div className="absolute inset-0 z-30 flex items-center justify-center rounded-card border-4 border-dashed border-accent/25 bg-accent/10 backdrop-blur-sm">
        <div className="flex animate-bounce items-center gap-2 rounded-card bg-accent-bg px-4 py-2 text-sm font-semibold text-white">
          <FiMove className="h-4 w-4" />
          Soltar en posición #{index + 1}
        </div>
      </div>
    )}

    <div className="relative h-full w-full overflow-hidden">
      {image.status === "uploading" && (
        <div className="absolute inset-0 z-10 flex animate-pulse items-center justify-center bg-window">
          <div className="flex flex-col items-center gap-2 text-[11px] font-medium text-muted">
            <div className="h-8 w-8 animate-spin rounded-full border-4 border-border-subtle border-t-blue-500"></div>
            <span>Subiendo...</span>
            {image.uploadProgress != null && (
              <span className="text-[10px] text-muted">
                {Math.round(image.uploadProgress)}%
              </span>
            )}
          </div>
        </div>
      )}
      {image.status === "error" && (
        <div className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-2 bg-destructive/10 px-2 text-center text-destructive">
          <FiInfo className="h-6 w-6" />
          <span className="text-[11px] font-semibold">Fallo</span>
          <span className="line-clamp-2 text-[10px]">
            {image.errorReason || "Error"}
          </span>
        </div>
      )}
      {(image.status === "success" ||
        (image.tipo === "url" && image.url) ||
        (!image.status && image.isUploaded && image.url) ||
        (image.status === "uploading" &&
          image.url &&
          image.url.startsWith("blob:"))) && (
        <OptimizedImage
          src={image.url || image}
          alt={`Imagen del destino - Posición ${index + 1}`}
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
          width={400}
          height={400}
          quality="auto"
          crop="fill"
          lazy={false}
        />
      )}
    </div>

    <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 transition-all duration-300 group-focus-within:opacity-100 group-hover:opacity-100" />

    <div className="absolute top-3 right-3 z-20 scale-75 transform opacity-0 transition-all duration-200 group-focus-within:scale-100 group-focus-within:opacity-100 group-hover:scale-100 group-hover:opacity-100">
      <button
        type="button" // Evita submit accidental del formulario
        onClick={(e) => {
          e.stopPropagation();
          onRemove(image.id);
        }}
        className="nav-hover-lift rounded-full bg-destructive-bg p-2 text-white transition-all duration-200 hover:scale-110 hover:bg-destructive-bg"
        aria-label="Eliminar imagen"
      >
        <FiTrash2 className="h-4 w-4" />
      </button>
    </div>

    <div className="absolute right-3 bottom-3 left-3 z-20 translate-y-2 transform opacity-0 transition-all duration-200 group-focus-within:translate-y-0 group-focus-within:opacity-100 group-hover:translate-y-0 group-hover:opacity-100">
      <div className="flex items-center justify-between gap-2 rounded-control bg-card px-3 py-1.5 text-xs font-medium text-fg">
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onMove(index, index - 1);
            }}
            disabled={index === 0}
            aria-label={`Mover a la posición ${index}`}
            className="rounded-control p-1 text-fg transition-colors hover:bg-accent/10 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <FiChevronLeft className="h-4 w-4" />
          </button>
          <FiMove className="h-3 w-3 text-muted" aria-hidden="true" />
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onMove(index, index + 1);
            }}
            disabled={index === total - 1}
            aria-label={`Mover a la posición ${index + 2}`}
            className="rounded-control p-1 text-fg transition-colors hover:bg-accent/10 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <FiChevronRight className="h-4 w-4" />
          </button>
        </div>
        <div className="flex items-center gap-1">
          {image.status === "uploading" && (
            <span className="animate-pulse rounded-full bg-accent/10 px-2 py-0.5 text-xs font-bold text-accent">
              Cargando
            </span>
          )}
          {image.status === "success" && (
            <span className="rounded-full bg-success/10 px-2 py-0.5 text-xs font-bold text-success">
              Subida
            </span>
          )}
          {image.status === "error" && (
            <span className="rounded-full bg-destructive/10 px-2 py-0.5 text-xs font-bold text-destructive">
              Error
            </span>
          )}
          {!image.status && (
            <span
              className={`rounded-full px-2 py-0.5 text-xs font-bold ${image.isUploaded ? "bg-success/10 text-success" : "bg-accent/10 text-accent"}`}
            >
              {image.isUploaded ? "Subida" : "URL"}
            </span>
          )}
        </div>
      </div>
    </div>

    <div className="absolute right-3 bottom-3 z-20 opacity-0 transition-all duration-200 group-hover:opacity-100">
      <div
        className={`rounded-full p-1.5 ${
          image.isUploaded
            ? "bg-success-bg/80 text-success-fg"
            : "bg-accent-bg/80 text-accent-fg"
        }`}
      >
        {image.status === "uploading" && (
          <div className="h-3 w-3 animate-spin rounded-full border-2 border-white border-t-transparent" />
        )}
        {image.status === "success" && <FiUpload className="h-3 w-3" />}
        {image.status === "error" && <FiInfo className="h-3 w-3" />}
        {!image.status &&
          (image.isUploaded ? (
            <FiUpload className="h-3 w-3" />
          ) : (
            <FiSearch className="h-3 w-3" />
          ))}
      </div>
    </div>
  </div>
);

// Tarjeta especial para agregar más imágenes (+10) con mismo estilo visual que ImageTile
const AddMoreTile = ({
  batchCount,
  remainingCount,
  onClick,
}: {
  batchCount: number;
  remainingCount: number;
  onClick: () => void;
}) => {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={`Cargar ${batchCount} imágenes adicionales. ${remainingCount} restantes.`}
      className="group relative aspect-square cursor-pointer overflow-hidden rounded-card border-2 border-border-subtle bg-card transition-all duration-300 hover:scale-105 hover:border-border-subtle focus:outline-none focus-visible:ring-4 focus-visible:ring-accent/30"
      style={{ transformStyle: "preserve-3d" }}
    >
      {/* Badge superior izquierdo similar a numeración */}
      <div className="absolute top-3 left-3 z-20 flex items-center gap-1 rounded-full bg-accent-bg px-2.5 py-1 text-xs font-bold text-white transition-colors group-hover:bg-accent-bg">
        <FiPlus className="h-3 w-3" />+{batchCount}
      </div>
      {/* Contenido central */}
      <div className="flex h-full w-full flex-col items-center justify-center select-none">
        <div className="relative mb-1 flex items-center justify-center">
          <div className="absolute inset-0 bg-accent/10 opacity-40 blur-xl transition-opacity group-hover:opacity-60" />
          <div className="text-6xl font-black tracking-tight text-muted transition-colors group-hover:text-muted sm:text-7xl">
            +{batchCount}
          </div>
        </div>
        <div className="text-[10px] font-semibold tracking-wide text-muted uppercase group-hover:text-muted sm:text-xs">
          Agregar imágenes
        </div>
        {remainingCount > batchCount && (
          <div className="mt-1 text-[10px] font-medium text-muted group-hover:text-muted">
            {remainingCount - batchCount} más luego
          </div>
        )}
      </div>
      {/* Overlay mejorado: capas múltiples (gradientes, brillo, líneas y shimmer) */}
      <div className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-500 group-hover:opacity-100">
        {/* Capa base oscurecedora con gradiente sutil */}
        <div className="absolute inset-0 bg-gradient-to-br from-slate-900/70 via-slate-800/30 to-transparent mix-blend-multiply" />
        {/* Gradiente superior para profundidad */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
        {/* Brillo radial central suave */}
        <div className="absolute top-1/2 left-1/2 h-[160%] w-[160%] -translate-x-1/2 -translate-y-1/2 bg-[radial-gradient(circle_at_center,rgba(96,165,250,0.15),transparent_70%)] blur-2xl" />
        {/* Líneas diagonales muy sutiles */}
        <div className="absolute inset-0 bg-[linear-gradient(115deg,rgba(255,255,255,0.15)_0%,rgba(255,255,255,0)_35%)] opacity-[0.07]" />
        {/* Shimmer animado */}
        <div className="absolute inset-0 overflow-hidden rounded-card">
          <div className="absolute -inset-[40%] animate-[spin_9s_linear_infinite] bg-[conic-gradient(from_90deg_at_50%_50%,transparent_0deg,rgba(255,255,255,0.18)_90deg,transparent_180deg)]" />
        </div>
        {/* Borde glow al hacer hover */}
        <div className="absolute inset-0 rounded-card ring-1 ring-white/10 ring-inset group-hover:ring-white/25" />
      </div>
    </button>
  );
};

const DestinationImageManager = ({
  destination,
  onImagesChange,
  initialImages = [],
  isEdit = false, // Nuevo prop para indicar modo edición
}: {
  destination?:
    | (UbicacionDeDestino & {
        lat?: number | string | null;
        lng?: number | string | null;
        name?: string | null;
      })
    | null;
  onImagesChange?: (imagenes: ImagenDelGestor[]) => void;
  initialImages?: ImagenDelGestor[];
  isEdit?: boolean;
}) => {
  const [images, setImages] = useState<ImagenDelGestor[]>([]);
  // "success" no pinta nada: es el estado en el que ya hay imagenes y no
  // toca ni el spinner ni el vacio.
  const [status, setStatus] = useState<
    "idle" | "loading" | "success" | "error" | "partial" | "no_photos"
  >("idle");
  const [error, setError] = useState<string | null>(null);
  const [globalUploading, setGlobalUploading] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [draggedIndex, setDraggedIndex] = useState<number | null>(null);
  const [dragOverIndex, setDragOverIndex] = useState<number | null>(null);
  const [allAvailableImages, setAllAvailableImages] = useState<
    ImagenDelGestor[]
  >([]);
  const [isInitialized, setIsInitialized] = useState(false);

  // Recalcular bandera global de subida cuando cambia la lista
  useEffect(() => {
    const anyUploading = images.some((img) => img.status === "uploading");
    setGlobalUploading(anyUploading);
  }, [images]);

  useEffect(() => {
    if (initialImages && initialImages.length > 0 && !isInitialized) {
      setImages(initialImages);
      setAllAvailableImages(initialImages);
      setStatus("success");
      setIsInitialized(true);
    }
  }, [initialImages, isInitialized]);

  // Función para optimizar URLs de imágenes de Pexels
  const optimizePexelsUrl = (url: string) => {
    if (url.includes("images.pexels.com")) {
      // Remover parámetros existentes si los hay
      const baseUrl = url.split("?")[0];
      // Aplicar optimización: auto=compress, formato WebP, calidad 75, ajuste crop
      // Dimensiones optimizadas para el gestor de imágenes: 600x400 para buena calidad visual
      return `${baseUrl}?auto=compress&w=600&h=400&fit=crop&fm=webp&q=75`;
    }
    return url;
  };

  const pexelsFetchInFlightRef = useRef(false);
  const lastDestinationKeyRef = useRef<string | null>(null);

  /**
   * `images` y `destination` **vigentes**, por ref.
   *
   * No es para esquivar al linter: el callback de Pexels deduplica con
   * `images.some(...)`, o sea que lee el **contenido**, y dependia de
   * `images.length`. Con la misma longitud y distinto contenido —cambiar
   * una imagen por otra— deduplicaba contra la lista vieja y podia
   * volver a meter una repetida.
   *
   * Depender de `images` entero habria recreado el callback en cada
   * cambio de la galeria, y ese callback esta en las dependencias del
   * efecto de inicializacion de abajo, que es justo el que no debe
   * volver a pedir a Pexels. El ref arregla la lectura vieja **y** hace
   * el callback mas estable, no menos.
   */
  const imagesRef = useRef(images);
  const destinationRef = useRef(destination);
  useEffect(() => {
    imagesRef.current = images;
    destinationRef.current = destination;
  });

  const fetchImagesFromPexels = useCallback(
    async (
      destinationInput?: {
        lat?: number | string | null;
        lng?: number | string | null;
        name?: string | null;
      } | null,
    ) => {
      if (pexelsFetchInFlightRef.current) {
        console.log("⏳ Ignorando fetch Pexels duplicado (en progreso)");
        return;
      }
      const destKey =
        destinationInput?.name ||
        JSON.stringify({
          lat: destinationInput?.lat,
          lng: destinationInput?.lng,
        });
      if (
        lastDestinationKeyRef.current &&
        lastDestinationKeyRef.current === destKey &&
        isInitialized
      ) {
        // Evitar regenerar para mismo destino ya inicializado
        console.log("♻️ Evitando refetch Pexels mismo destino ya inicializado");
        return;
      }
      pexelsFetchInFlightRef.current = true;
      const hasCoords =
        destinationInput && destinationInput.lat && destinationInput.lng;
      const destinationName =
        typeof destinationInput === "string"
          ? destinationInput
          : destinationInput?.name;

      if (!destinationName && !hasCoords) {
        setImages([]);
        setAllAvailableImages([]);
        setStatus("idle");
        return;
      }

      setStatus("loading");
      setError(null);

      const PEXELS_API_KEY = import.meta.env.VITE_PEXELS_API_KEY;
      if (!PEXELS_API_KEY) {
        setError("La clave de API de Pexels no está configurada.");
        setStatus("error");
        return;
      }

      try {
        // 1) Obtener componentes de ubicación con mayor precisión
        let components = null;
        if (hasCoords) {
          const geoResult = await geocodeLatLngToComponents(
            destinationInput.lat,
            destinationInput.lng,
          );
          const direccion = (
            geoResult as { address_components?: ComponenteDeDireccion[] } | null
          )?.address_components;
          if (direccion) {
            components = extractLocationComponents(direccion);
          }
        }

        // 2) Fallback: intentar parsear del nombre "Ciudad, Estado"
        if (!components) {
          const parts = (destinationName || "")
            .split(",")
            .map((p: string) => p.trim())
            .filter(Boolean);
          const city = parts[0] || null;
          const state = parts[1] || null;
          components = { city, state, municipality: null, country: null };
        }

        // 3) Construir solo 2 queries simples para obtener 10 imágenes totales
        // SIMPLIFICADO: Solo hacer 2 requests en lugar de 50-70
        const simpleQueries = [];

        if (destinationName) {
          simpleQueries.push(`${destinationName} turismo`);
          // Solo agregar segunda query si realmente necesitamos más variedad
          if (components?.city && components?.state) {
            simpleQueries.push(
              `${components.city} ${components.state} paisajes`,
            );
          }
        }

        const allQueries =
          simpleQueries.length > 0
            ? simpleQueries
            : [`${components?.city || destinationName} lugares turísticos`];

        // 4) Ejecutar solo 1-2 llamadas a Pexels con 15 imágenes por request
        const allPhotos = await api.pexels.searchPexelsPhotos(
          allQueries,
          PEXELS_API_KEY,
        );

        const uniquePhotos = allPhotos.filter(
          (photo, index, self) =>
            index === self.findIndex((p) => p.id === photo.id),
        );

        if (uniquePhotos.length > 0) {
          const photoData = uniquePhotos.map((photo) => ({
            id: `pexels-${photo.id}`,
            url: optimizePexelsUrl(photo.src?.large ?? ""),
            isUploaded: false,
            tipo: "url",
            source: "pexels",
          }));

          const imagenesActuales = imagesRef.current;
          if (isInitialized && imagenesActuales.length > 0) {
            const newUniquePhotos = photoData.filter(
              (newPhoto) =>
                !imagenesActuales.some(
                  (existingImg) => existingImg.url === newPhoto.url,
                ),
            );

            console.log(
              `📸 Agregando ${newUniquePhotos.length} imágenes de Pexels a galería existente`,
            );
            setAllAvailableImages((prev) => [...prev, ...newUniquePhotos]);
            setImages((prev) => [...prev, ...newUniquePhotos.slice(0, 5)]);
          } else {
            console.log(
              `📸 Generando ${photoData.length} imágenes de Pexels (${photoData.slice(0, 10).length} visibles inicialmente)`,
            );
            setAllAvailableImages(photoData);
            setImages(photoData.slice(0, 10));
            lastDestinationKeyRef.current = destKey;
          }

          setStatus("success");
        } else {
          if (!isInitialized) {
            setImages([]);
            setAllAvailableImages([]);
          }
          setStatus("no_photos");
        }
      } catch (error) {
        console.error("Error al buscar imágenes:", error);
        setError("Error al buscar imágenes en Pexels.");
        setStatus("error");
      } finally {
        pexelsFetchInFlightRef.current = false;
      }
    },
    [isInitialized],
  );

  /**
   * Inicializa una sola vez por destino.
   *
   * Depende del **nombre** del destino, no del objeto: antes aqui habia
   * un comentario diciendo "removido destination.lat y destination.lng
   * para evitar requests multiples", y esa sigue siendo la intencion. Lo
   * que cambia es que las dos cosas que la regla no podia comprobar
   * estan escritas como derivados —el nombre, y "no venian imagenes"— y
   * el objeto entero se lee por ref, asi que el efecto dispara con el
   * nombre pero pide con las coordenadas vigentes.
   */
  const nombreDelDestino = destination?.name;
  const sinImagenesIniciales = !initialImages || initialImages.length === 0;
  useEffect(() => {
    if (nombreDelDestino && sinImagenesIniciales && !isInitialized) {
      void fetchImagesFromPexels(destinationRef.current);
    } else if (!nombreDelDestino && sinImagenesIniciales) {
      setImages([]);
      setAllAvailableImages([]);
      setStatus("idle");
    }
  }, [
    nombreDelDestino,
    sinImagenesIniciales,
    isInitialized,
    fetchImagesFromPexels,
  ]);

  const prevImagesRef = useRef<ImagenDelGestor[] | null>(null);
  useEffect(() => {
    if (prevImagesRef.current !== images) {
      onImagesChange?.(images);
      prevImagesRef.current = images;
    }
    // `onImagesChange` es un `useCallback` en `usePackageForm`, y el guard
    // de arriba hace que un re-render de mas no vuelva a avisar al padre.
  }, [images, onImagesChange]);

  const handleFiles = async (files?: FileList | File[] | null) => {
    // Esta función solo debe manejar archivos subidos por el usuario
    // NO debe procesar imágenes de Pexels o Google Places
    if (!files || files.length === 0) return;

    const fileArray = Array.from(files);
    setStatus("loading");

    const successes: ImagenDelGestor[] = [];
    const failures: SubidaFallida[] = [];

    // Crear placeholders inmediatos para UX responsiva
    const placeholderEntries: ImagenDelGestor[] = fileArray.map((file, i) => ({
      id: `temp-${Date.now()}-${i}`,
      url: URL.createObjectURL(file), // previsualización inmediata
      file,
      tipo: "cloudinary",
      source: "user_upload",
      isUploaded: false,
      status: "uploading",
      uploadProgress: 0,
      nombre: file.name,
    }));
    // globalUploading se calcula automáticamente en useEffect
    setImages((prev) => [...prev, ...placeholderEntries]);
    setAllAvailableImages((prev) => [...prev, ...placeholderEntries]);

    for (let i = 0; i < fileArray.length; i++) {
      const file = fileArray[i];
      if (!file) continue;
      const index = i;

      // Validar tipo y tamaño
      const isValid = cloudinaryService.validateImageFile(file);
      if (!isValid) {
        console.warn("⚠️ Archivo inválido (tipo o tamaño)", {
          name: file.name,
          size: file.size,
          type: file.type,
        });
        failures.push({
          file,
          reason: "Archivo inválido (tipo/tamaño)",
          retriable: false,
        });
        continue;
      }

      try {
        let workingFile = file;
        if (file.size > 4 * 1024 * 1024) {
          console.log(
            `�️ Redimensionando (>${(4).toFixed(1)}MB) ${file.name} tamaño ${(file.size / 1024 / 1024).toFixed(2)}MB`,
          );
          try {
            workingFile = await cloudinaryService.resizeImage(file, {
              maxWidth: 1920,
              maxHeight: 1080,
              quality: 0.82,
            });
            console.log(
              `✅ Redimensionado a ${(workingFile.size / 1024 / 1024).toFixed(2)}MB`,
            );
          } catch (re) {
            console.warn("⚠️ Falló resize, uso original", re);
          }
        }
        console.log(
          `�📤 (${index + 1}/${fileArray.length}) Subiendo a Cloudinary directo: ${workingFile.name}`,
        );
        const cloudinaryResult = await cloudinaryService.uploadImage(
          workingFile,
          "paquetes",
        );
        // El servicio retorna response.data directamente => usar propiedades raíz
        const { url, secure_url, public_id } = cloudinaryResult || {};
        if (!url && !secure_url) {
          throw new Error("Respuesta de Cloudinary sin URL");
        }
        const finalEntry: ImagenDelGestor = {
          id: `cloudinary-${Date.now()}-${index}`,
          url: url || secure_url,
          cloudinary_public_id: public_id,
          cloudinary_url: url || secure_url,
          isUploaded: true,
          file: file,
          tipo: "cloudinary",
          source: "user_upload",
          status: "success",
          uploadProgress: 100,
        };
        // Liberar objectURL temporal
        try {
          const ph = placeholderEntries[index];
          if (ph?.url?.startsWith("blob:")) URL.revokeObjectURL(ph.url);
        } catch {
          // Revocar un objectURL que ya no existe no es un fallo.
        }
        successes.push(finalEntry);
        console.log("🧩 Reemplazando placeholder por imagen final", {
          tempId: placeholderEntries[index]?.id,
          finalId: finalEntry.id,
          public_id,
          secure_url: finalEntry.cloudinary_url,
        });
        // Reemplazar placeholder correspondiente
        setImages((prev) =>
          prev.map((img) =>
            img.file === file && img.status === "uploading" ? finalEntry : img,
          ),
        );
        setAllAvailableImages((prev) =>
          prev.map((img) =>
            img.file === file && img.status === "uploading" ? finalEntry : img,
          ),
        );
      } catch (err) {
        const status = (err as { response?: { status?: number } })?.response
          ?.status;
        let reason =
          mensajeDeError(err, "Error desconocido") ?? "Error desconocido";
        console.error("❌ Falla subida individual:", {
          name: file.name,
          error: reason,
          status,
        });
        if (status === 413) reason = "Archivo demasiado grande (413)";
        if (status === 415) reason = "Tipo de archivo no soportado";
        if (status === 500) reason = "Error interno backend al subir";
        failures.push({ file, reason, status, retriable: status !== 413 });
        setImages((prev) =>
          prev.map((img) =>
            img.file === file && img.status === "uploading"
              ? { ...img, status: "error" as const, errorReason: reason }
              : img,
          ),
        );
        setAllAvailableImages((prev) =>
          prev.map((img) =>
            img.file === file && img.status === "uploading"
              ? { ...img, status: "error" as const, errorReason: reason }
              : img,
          ),
        );
      }
    }

    // Usar setTimeout 0 para asegurar que React haya aplicado los últimos setImages antes de loguear
    setTimeout(() => {
      setImages((prev) => {
        const logData = {
          total: prev.length,
          uploading: prev.filter((i) => i.status === "uploading").length,
          success: prev.filter((i) => i.status === "success").length,
          error: prev.filter((i) => i.status === "error").length,
        };
        console.log("🖼️ Estado imágenes tras loop subida:", logData);
        return prev;
      });
    }, 0);
    // (Los placeholders ya fueron reemplazados inline)

    if (failures.length && successes.length === 0) {
      setStatus("error");
      const hasConfig = failures.some((f) =>
        /upload direct.*400|Invalid extension/i.test(f.reason),
      );
      if (hasConfig) {
        setError(
          "Configuración Cloudinary inválida (preset). Revisa consola para pasos de corrección.",
        );
      } else {
        setError(
          `Error al procesar las imágenes (0 subidas, ${failures.length} fallidas)`,
        );
      }
    } else if (failures.length && successes.length > 0) {
      setStatus("partial");
      setError(
        `Subida parcial: ${successes.length} OK / ${failures.length} fallidas`,
      );
    } else {
      setStatus("success");
      setError(null);
    }

    if (failures.length) {
      console.groupCollapsed(`📋 Resumen fallos subida (${failures.length}):`);
      failures.forEach((f) => console.log(f.file.name, f.reason, f.status));
      console.groupEnd();
      setFailedUploads(failures);
    } else {
      setFailedUploads([]);
    }
    // Flag global se recalcula automáticamente en useEffect(images)
  };

  // Estado para fallos reintentar
  const [failedUploads, setFailedUploads] = useState<SubidaFallida[]>([]);

  const retryFailedUploads = async () => {
    if (!failedUploads.length) return;
    const retriable = failedUploads.filter((f) => f.retriable !== false);
    if (!retriable.length) return;
    setStatus("loading");
    setError(null);
    const newFailures: SubidaFallida[] = [];
    const newSuccesses: ImagenDelGestor[] = [];
    for (let i = 0; i < retriable.length; i++) {
      const file = retriable[i]?.file;
      if (!file) continue;
      // Marcar en UI como re-subiendo
      setImages((prev) =>
        prev.map((img) =>
          img.file === file
            ? { ...img, status: "uploading", errorReason: undefined }
            : img,
        ),
      );
      try {
        let workingFile = file;
        if (file.size > 4 * 1024 * 1024) {
          console.log(
            `�️(retry) Redimensionando ${file.name} ${(file.size / 1024 / 1024).toFixed(2)}MB`,
          );
          try {
            workingFile = await cloudinaryService.resizeImage(file, {
              maxWidth: 1920,
              maxHeight: 1080,
              quality: 0.8,
            });
          } catch (re) {
            console.warn("⚠️ Retry resize falló", re);
          }
        }
        console.log(
          `�🔁 Reintentando (${i + 1}/${retriable.length}) ${workingFile.name}`,
        );
        const cloudinaryResult = await cloudinaryService.uploadImage(
          workingFile,
          "paquetes",
        );
        const { url, secure_url, public_id } = cloudinaryResult || {};
        if (!url && !secure_url) throw new Error("Respuesta sin URL en retry");
        const entry: ImagenDelGestor = {
          id: `cloudinary-${Date.now()}-retry-${i}`,
          url: url || secure_url,
          cloudinary_public_id: public_id,
          cloudinary_url: url || secure_url,
          isUploaded: true,
          file,
          tipo: "cloudinary",
          source: "user_upload",
          status: "success",
          uploadProgress: 100,
        };
        newSuccesses.push(entry);
        setImages((prev) =>
          prev.map((img) => (img.file === file ? entry : img)),
        );
      } catch (err) {
        const status = (err as { response?: { status?: number } })?.response
          ?.status;
        let reason =
          mensajeDeError(err, "Error desconocido") ?? "Error desconocido";
        if (status === 413) reason = "Archivo demasiado grande (413)";
        newFailures.push({ file, reason, status, retriable: status !== 413 });
        setImages((prev) =>
          prev.map((img) =>
            img.file === file
              ? { ...img, status: "error" as const, errorReason: reason }
              : img,
          ),
        );
      }
    }
    if (newSuccesses.length) {
      setImages((prev) => [...prev, ...newSuccesses]);
      setAllAvailableImages((prev) => [...prev, ...newSuccesses]);
    }
    const mergedFailures = [
      ...failedUploads.filter((f) => f.retriable === false),
      ...newFailures,
    ];
    if (mergedFailures.length) {
      setStatus(newSuccesses.length ? "partial" : "error");
      setError(
        newSuccesses.length
          ? `Retry parcial: ${newSuccesses.length} OK / ${mergedFailures.length} siguen fallando`
          : `Retry fallido: 0 OK / ${mergedFailures.length} fallos`,
      );
      setFailedUploads(mergedFailures);
    } else {
      setStatus("success");
      setError(null);
      setFailedUploads([]);
    }
  };

  const handleFileUpload = (event: ChangeEvent<HTMLInputElement>) => {
    void handleFiles(event.target.files);
  };

  const handleRemoveImage = (id?: string | number) => {
    const newImages = images.filter((img) => img.id !== id);
    // No eliminamos de allAvailableImages para que no reaparezca al agregar más
    // Solo quitamos de la vista actual. Si queremos también removerlo de la lista total:
    // Mantendremos la decisión de removerlo también del catálogo para que no vuelva a aparecer.
    const newAll = allAvailableImages.filter((img) => img.id !== id);
    setImages(newImages);
    setAllAvailableImages(newAll);

    if (newImages.length === 0) {
      console.log("🧹 Galería vacía tras eliminar última imagen.");
      // No regenerar automáticamente, dejar que el usuario decida
      setStatus("idle");
    }
  };

  // Función para vaciar todas las imágenes de Pexels
  const handleClearPexelsImages = () => {
    const pexelsCount = images.filter(
      (img) =>
        img.source === "pexels" || (img.tipo === "url" && !img.isUploaded),
    ).length;
    console.log(`🗑️ Vaciando ${pexelsCount} imágenes de Pexels...`);

    const userUploadedImages = images.filter(
      (img) => img.source === "user_upload" && img.isUploaded,
    );
    const userUploadedAll = allAvailableImages.filter(
      (img) => img.source === "user_upload" && img.isUploaded,
    );

    setImages(userUploadedImages);
    setAllAvailableImages(userUploadedAll);

    if (userUploadedImages.length === 0) {
      setStatus("idle");
      console.log("✅ Todas las imágenes eliminadas. Galería vacía.");
    } else {
      console.log(
        `✅ ${pexelsCount} imágenes de Pexels eliminadas. ${userUploadedImages.length} imágenes de usuario permanecen.`,
      );
    }
  };

  const handleDragStart = (e: DragEvent<HTMLDivElement>, index: number) => {
    setDraggedIndex(index);
    setIsDragging(false); // Desactivar el estado de drag del contenedor
    e.dataTransfer.effectAllowed = "move";
    e.dataTransfer.setData("text/plain", index.toString()); // Datos específicos para reordenamiento
  };

  const handleDragEnd = () => {
    setDraggedIndex(null);
    setDragOverIndex(null);
    setIsDragging(false);
  };

  const handleDragOver = (e: DragEvent<HTMLDivElement>, index: number) => {
    e.preventDefault();
    e.stopPropagation();
    e.dataTransfer.dropEffect = "move";

    if (draggedIndex !== null && draggedIndex !== index) {
      setDragOverIndex(index);
    }
  };

  /**
   * Mover una imagen de posicion.
   *
   * Vive fuera de `handleDrop` porque ahora tiene dos invocadores: el
   * arrastre y los dos botones de la tarjeta. El arrastre con HTML5 no
   * tiene equivalente de teclado, asi que era la unica forma de reordenar
   * y el orden de las imagenes de un paquete no es decorativo: la primera
   * es la portada.
   */
  const moverImagen = (desde: number, hasta: number) => {
    if (desde === hasta || hasta < 0 || hasta >= images.length) return;

    const newImages = [...images];
    const draggedImage = newImages[desde];
    if (!draggedImage) return;

    newImages.splice(desde, 1);
    newImages.splice(hasta, 0, draggedImage);

    setImages(newImages);

    // También actualizar en allAvailableImages si la imagen existe allí
    const newAllImages = [...allAvailableImages];
    const draggedImageInAll = newAllImages.find(
      (img) => img.id === draggedImage.id,
    );
    if (draggedImageInAll) {
      const oldIndexInAll = newAllImages.findIndex(
        (img) => img.id === draggedImage.id,
      );
      newAllImages.splice(oldIndexInAll, 1);
      newAllImages.splice(hasta, 0, draggedImageInAll);
      setAllAvailableImages(newAllImages);
    }
  };

  const handleDrop = (e: DragEvent<HTMLDivElement>, dropIndex: number) => {
    e.preventDefault();
    e.stopPropagation();

    if (draggedIndex !== null) moverImagen(draggedIndex, dropIndex);

    setDraggedIndex(null);
    setDragOverIndex(null);
  };

  const handleContainerDragOver = (e: DragEvent<HTMLDivElement>) => {
    // Solo manejar el drag para archivos externos, no para reordenamiento interno
    if (draggedIndex === null && e.dataTransfer.types.includes("Files")) {
      e.preventDefault();
      setIsDragging(true);
    }
  };

  const handleContainerDragLeave = (e: DragEvent<HTMLDivElement>) => {
    // Solo salir del estado de dragging si realmente salimos del contenedor
    if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
      setIsDragging(false);
    }
  };

  const handleContainerDrop = (e: DragEvent<HTMLDivElement>) => {
    // Solo manejar archivos externos, no elementos reordenados internamente
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      e.preventDefault();
      e.stopPropagation();
      setIsDragging(false);
      void handleFiles(e.dataTransfer.files);
      e.dataTransfer.clearData();
    } else if (draggedIndex === null) {
      e.preventDefault();
      setIsDragging(false);
    }
  };

  // Reemplazo de lógica de "ver más" por carga incremental
  const handleAddMoreImages = () => {
    const remaining = allAvailableImages.filter(
      (candidate) => !images.some((shown) => shown.id === candidate.id),
    );
    if (remaining.length === 0) return;
    const batch = remaining.slice(0, 10);
    setImages((prev) => [...prev, ...batch]);
  };

  return (
    <div
      role="presentation"
      className={`rounded-card transition-all duration-300 ${
        isDragging
          ? "border-4 border-dashed border-accent bg-accent/10 backdrop-blur-sm"
          : "border-2 border-transparent"
      }`}
      onDragEnter={handleContainerDragOver}
      onDragLeave={handleContainerDragLeave}
      onDragOver={handleContainerDragOver}
      onDrop={handleContainerDrop}
    >
      {globalUploading && (
        <div className="mb-4 flex items-center gap-3 rounded-control border border-border-subtle bg-window px-4 py-2 text-sm text-muted">
          <div className="h-4 w-4 animate-spin rounded-full border-2 border-border-subtle border-t-blue-600" />
          <span>Subiendo imágenes a Cloudinary…</span>
        </div>
      )}
      {isDragging && (
        <div className="absolute inset-0 z-50 flex items-center justify-center rounded-card bg-accent/10 backdrop-blur-sm">
          <div className="flex items-center gap-3 rounded-card bg-accent-bg px-6 py-4 text-white">
            <FiUpload className="h-6 w-6" />
            <div>
              <p className="font-semibold">Suelta las imágenes aquí</p>
              <p className="text-sm opacity-90">
                Se agregarán al final de la galería
              </p>
            </div>
          </div>
        </div>
      )}
      <div className="mb-2 flex flex-col gap-4 sm:mb-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
          <label className="group relative flex w-full cursor-pointer items-center justify-center gap-2 rounded-card bg-accent-bg px-6 py-3 font-semibold text-white transition-all duration-200 hover:scale-105 hover:bg-accent-bg sm:w-auto">
            <FiUpload className="h-4 w-4" />
            <span>Subir Imágenes</span>
            <input
              type="file"
              multiple
              accept="image/*"
              className="hidden"
              onChange={handleFileUpload}
            />
          </label>

          {/* Botón que alterna entre Generar y Vaciar imágenes de Pexels */}
          {destination?.name &&
            (() => {
              const hasPexelsImages = images.some(
                (img) =>
                  img.source === "pexels" ||
                  (img.tipo === "url" && !img.isUploaded),
              );

              if (hasPexelsImages) {
                // Mostrar botón "Vaciar imágenes" si hay imágenes de Pexels
                return (
                  <button
                    type="button"
                    onClick={handleClearPexelsImages}
                    className="flex w-full items-center justify-center gap-2 rounded-card bg-destructive-bg px-6 py-3 font-semibold text-white transition-all duration-200 hover:scale-105 hover:bg-destructive-bg disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:scale-100 sm:w-auto"
                    disabled={status === "loading"}
                  >
                    <FiTrash2 className="h-4 w-4" />
                    Vaciar imágenes
                  </button>
                );
              } else {
                // Mostrar botón "Generar imágenes" si no hay imágenes de Pexels
                return (
                  <button
                    type="button"
                    onClick={() => fetchImagesFromPexels(destination)}
                    className="flex w-full items-center justify-center gap-2 rounded-card bg-success-bg px-6 py-3 font-semibold text-success-fg transition-all duration-200 hover:scale-105 hover:bg-success-bg disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:scale-100 sm:w-auto"
                    disabled={status === "loading"}
                  >
                    <FiSearch className="h-4 w-4" />
                    {status === "loading" ? "Generando..." : "Generar imágenes"}
                  </button>
                );
              }
            })()}
        </div>

        {/* Estadísticas - Solo visible en desktop */}
        {images.length > 0 && (
          <div className="hidden items-center gap-4 text-sm text-muted sm:flex">
            <div className="flex items-center gap-2">
              <FiImage className="h-4 w-4" />
              <span className="font-medium">
                {images.length} imagen{images.length !== 1 ? "es" : ""}
              </span>
            </div>
            {/* Indicadores de tipos de imagen */}
            <div className="flex flex-wrap items-center gap-3">
              {images.filter((img) => img.isUploaded).length > 0 && (
                <div className="flex items-center gap-1 rounded-control bg-success/10 px-2 py-1 text-xs font-medium text-success">
                  <FiUpload className="h-3 w-3" />
                  <span className="whitespace-nowrap">
                    {images.filter((img) => img.isUploaded).length} Subida
                    {images.filter((img) => img.isUploaded).length !== 1
                      ? "s"
                      : ""}
                  </span>
                </div>
              )}
              {images.filter((img) => !img.isUploaded).length > 0 && (
                <div className="flex items-center gap-1 rounded-control bg-accent/10 px-2 py-1 text-xs font-medium text-accent">
                  <FiSearch className="h-3 w-3" />
                  <span className="whitespace-nowrap">
                    {images.filter((img) => !img.isUploaded).length} URL
                  </span>
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {status === "loading" && images.length === 0 && <Spinner />}

      {status === "error" && (
        <div className="rounded-card border border-destructive/25 bg-destructive/10 p-6 text-center">
          <div className="mb-3 flex justify-center">
            <div className="rounded-full bg-destructive/10 p-3">
              <FiImage className="h-6 w-6 text-destructive" />
            </div>
          </div>
          <h3 className="mb-2 font-semibold text-destructive">
            Error al cargar imágenes
          </h3>
          <p className="text-sm text-destructive">{error}</p>
          {failedUploads.length > 0 && (
            <button
              type="button"
              onClick={retryFailedUploads}
              className="mt-4 inline-flex items-center gap-2 rounded-control bg-destructive-bg px-4 py-2 text-sm font-medium text-white shadow transition hover:bg-destructive-bg focus:ring-2 focus:ring-destructive/30 focus:ring-offset-1 focus:outline-none"
            >
              Reintentar fallidas ({failedUploads.length})
            </button>
          )}
        </div>
      )}

      {status === "partial" && (
        <div className="rounded-card border border-warning/25 bg-warning/10 p-6 text-center">
          <div className="mb-3 flex justify-center">
            <div className="rounded-full bg-warning/10 p-3">
              <FiImage className="h-6 w-6 text-warning" />
            </div>
          </div>
          <h3 className="mb-2 font-semibold text-warning">
            Subida parcial de imágenes
          </h3>
          <p className="text-sm text-warning">
            {error || "Algunas imágenes no pudieron subirse"}
          </p>
          <p className="mt-2 text-xs text-warning">
            Revisa la consola para detalles y vuelve a intentar las fallidas.
          </p>
          {failedUploads.length > 0 && (
            <button
              type="button"
              onClick={retryFailedUploads}
              className="mt-4 inline-flex items-center gap-2 rounded-control bg-warning-bg px-4 py-2 text-sm font-medium text-warning-fg shadow transition hover:bg-warning-bg focus:ring-2 focus:ring-warning/30 focus:ring-offset-1 focus:outline-none"
            >
              Reintentar fallidas ({failedUploads.length})
            </button>
          )}
        </div>
      )}

      {status === "idle" && (
        <div
          className={`rounded-card border-2 border-dashed p-8 text-center transition-all duration-300 ${
            isDragging
              ? "border-accent bg-accent/10"
              : "border-border-subtle bg-window hover:border-border-subtle"
          }`}
        >
          <div className="mb-4 flex justify-center">
            <div className="rounded-full bg-divider p-4">
              <FiImage className="h-8 w-8 text-muted" />
            </div>
          </div>
          <h3 className="mb-2 font-semibold text-fg">
            Selecciona un destino en el mapa
          </h3>
          <p className="text-sm text-muted">
            Arrastra y suelta imágenes aquí o haz clic en el botón para subirlas
          </p>
        </div>
      )}

      {status === "no_photos" && (
        <div className="rounded-card border border-warning/25 bg-warning/10 p-6 text-center">
          <div className="mb-3 flex justify-center">
            <div className="rounded-full bg-warning/10 p-3">
              <FiSearch className="h-6 w-6 text-warning" />
            </div>
          </div>
          <h3 className="mb-2 font-semibold text-warning">
            No se encontraron imágenes
          </h3>
          <p className="mb-3 text-sm text-warning">
            No se encontraron imágenes para este destino en Pexels
          </p>
          <p className="text-xs text-warning">
            ¡No te preocupes! Puedes subir las tuyas usando el botón de arriba
          </p>
        </div>
      )}

      {images.length > 0 && (
        <div className="space-y-4 sm:space-y-6">
          {(() => {
            const remainingCount = allAvailableImages.filter(
              (candidate) => !images.some((shown) => shown.id === candidate.id),
            ).length;
            const hasMore = remainingCount > 0;
            const batchCount = remainingCount >= 10 ? 10 : remainingCount;
            const hasVisiblePexels = images.some(
              (img) =>
                img.source === "pexels" ||
                (img.tipo === "url" && !img.isUploaded),
            );
            return (
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-2 sm:gap-4 md:grid-cols-3 lg:grid-cols-4 lg:gap-6 xl:grid-cols-5">
                {images.map((image, index) => (
                  <ImageTile
                    key={image.id}
                    image={image}
                    index={index}
                    total={images.length}
                    onRemove={handleRemoveImage}
                    onMove={moverImagen}
                    onDragStart={handleDragStart}
                    onDragEnd={handleDragEnd}
                    onDragOver={handleDragOver}
                    onDrop={handleDrop}
                    isDragging={draggedIndex !== null}
                    isDragOver={dragOverIndex === index}
                    draggedIndex={draggedIndex}
                  />
                ))}
                {hasMore && hasVisiblePexels && (
                  <AddMoreTile
                    key="add-more-tile"
                    batchCount={batchCount}
                    remainingCount={remainingCount}
                    onClick={handleAddMoreImages}
                  />
                )}
              </div>
            );
          })()}
        </div>
      )}

      {/* Mensaje informativo en modo edición */}
      {isEdit && (
        <div className="-mt-1 mb-4 flex items-start gap-2 rounded-control border border-warning/25 bg-warning/10 px-3 py-2 text-xs text-warning sm:text-sm">
          <FiInfo className="mt-0.5 h-4 w-4 flex-shrink-0" />
          <span>
            Puedes generar o subir más imágenes. Los cambios solo se guardarán
            al pulsar <strong>Actualizar Paquete</strong>.
          </span>
        </div>
      )}
    </div>
  );
};

export default DestinationImageManager;
