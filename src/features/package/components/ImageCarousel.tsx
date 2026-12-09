import { useEffect, useState } from "react";
import { Carousel } from "react-responsive-carousel";
import "react-responsive-carousel/lib/styles/carousel.min.css";
import {
  FiChevronLeft,
  FiChevronRight,
  FiCamera,
  FiEye,
  FiMaximize,
} from "react-icons/fi";
import { cn } from "@/shared/utils/cn";
import type { ImagenDePaquete } from "@/features/package/packageTypes";

const API_URL = import.meta.env.VITE_API_BASE_URL;

const CustomArrow = ({
  direction,
  onClick,
  isVisible,
}: {
  direction: "prev" | "next";
  onClick: () => void;
  isVisible?: boolean;
}) => {
  const isPrev = direction === "prev";

  if (!isVisible) return null;

  return (
    <button
      type="button"
      onClick={onClick}
      className={`group absolute top-1/2 z-20 -translate-y-1/2 ${
        isPrev ? "left-2 sm:left-4 lg:left-6" : "right-2 sm:right-4 lg:right-6"
      }`}
      aria-label={isPrev ? "Imagen anterior" : "Imagen siguiente"}
    >
      <div className="flex h-8 w-8 items-center justify-center rounded-full border border-white/30 bg-white/20 backdrop-blur-md transition-all duration-300 hover:scale-110 hover:bg-white/30 sm:h-10 sm:w-10 lg:h-12 lg:w-12">
        {isPrev ? (
          <FiChevronLeft
            className="h-4 w-4 text-white group-hover:text-white sm:h-5 sm:w-5 lg:h-6 lg:w-6"
            aria-hidden="true"
          />
        ) : (
          <FiChevronRight
            className="h-4 w-4 text-white group-hover:text-white sm:h-5 sm:w-5 lg:h-6 lg:w-6"
            aria-hidden="true"
          />
        )}
      </div>
    </button>
  );
};

const EmptyState = ({
  title = "Sin imágenes",
  description = "Las imágenes de este destino se cargarán próximamente",
}: {
  title?: string;
  description?: string;
}) => (
  <div className="relative flex h-full w-full items-center justify-center overflow-hidden bg-window">
    <div className="absolute inset-0 opacity-10">
      <div className="absolute top-4 left-4 h-16 w-16 rounded-full bg-card sm:top-10 sm:left-10 sm:h-32 sm:w-32"></div>
      <div className="absolute right-4 bottom-4 h-12 w-12 rounded-full bg-card sm:right-10 sm:bottom-10 sm:h-24 sm:w-24"></div>
      <div className="absolute top-1/2 left-1/2 h-20 w-20 -translate-x-1/2 -translate-y-1/2 transform rounded-full bg-card sm:h-40 sm:w-40"></div>
    </div>

    <div className="z-10 px-4 text-center">
      <div className="mx-auto mb-3 flex h-16 w-16 items-center justify-center rounded-card bg-divider sm:mb-4 sm:h-20 sm:w-20">
        <FiCamera className="h-8 w-8 text-muted sm:h-10 sm:w-10" />
      </div>
      <h3 className="mb-2 text-lg font-bold text-muted sm:text-xl lg:text-2xl">
        {title}
      </h3>
      <p className="mx-auto max-w-xs text-sm text-muted sm:text-base">
        {description}
      </p>
    </div>
  </div>
);

const ImageCarousel = ({
  imagenes,
  emptyStateTitle,
  emptyStateDescription,
  enableSnap = false,
  onRequestFullscreen, // (urls: string[], startIndex: number)
  onSlideChange, // (index: number)
  disableMobileSwipe = false, // si true, en mobile se desactiva swipe horizontal y flechas
  showLoadingOverlay = true, // permite ocultar overlay de carga cuando el contenedor ya usa skeleton
}: {
  imagenes?: ImagenDePaquete[] | null;
  emptyStateTitle?: string;
  emptyStateDescription?: string;
  enableSnap?: boolean;
  onRequestFullscreen?: (urls: string[], startIndex: number) => void;
  onSlideChange?: (index: number) => void;
  disableMobileSwipe?: boolean;
  showLoadingOverlay?: boolean;
}) => {
  const [currentSlide, setCurrentSlide] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [invalidImages, setInvalidImages] = useState(
    new Set<string | number>(),
  );
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia?.("(max-width: 640px)");
    const update = () => setIsMobile(!!mq?.matches);
    update();
    mq?.addEventListener?.("change", update);
    return () => mq?.removeEventListener?.("change", update);
  }, []);

  const handleImageError = (imageId: string | number) => {
    setInvalidImages((prev) => new Set([...prev, imageId]));
  };

  const getOptimizedImageUrl = (imagen?: ImagenDePaquete | null) => {
    if (!imagen) return "";

    if (imagen.contenido && imagen.contenido.startsWith("data:")) {
      return imagen.contenido;
    }

    if (
      imagen.url &&
      (imagen.url.startsWith("http") || imagen.url.startsWith("data:"))
    ) {
      return imagen.url;
    }

    if (
      imagen.contenido &&
      (imagen.contenido.startsWith("http") || imagen.contenido.includes("://"))
    ) {
      return imagen.contenido;
    }

    if (
      imagen.contenido &&
      !imagen.contenido.startsWith("http") &&
      !imagen.contenido.includes("://")
    ) {
      return `data:image/jpeg;base64,${imagen.contenido}`;
    }

    if (imagen.ruta) {
      return `${API_URL}${imagen.ruta}`;
    }

    if (imagen.nombre) {
      const fileName = imagen.nombre.startsWith("/")
        ? imagen.nombre
        : `/${imagen.nombre}`;
      return `${API_URL}/uploads/images${fileName}`;
    }

    if (imagen.url) {
      return `${API_URL}${imagen.url}`;
    }

    return "";
  };

  const validImages = Array.isArray(imagenes)
    ? imagenes.filter((imagen) => {
        if (!imagen) return false;

        const imageId =
          imagen.id || imagen.nombre || imagen.url || imagen.contenido || "";
        if (invalidImages.has(imageId)) return false;

        const hasValidUrl =
          imagen.url || imagen.ruta || imagen.nombre || imagen.contenido;
        return hasValidUrl;
      })
    : [];

  const handleImageLoad = () => {
    setIsLoading(false);
  };

  if (!validImages || validImages.length === 0) {
    return (
      <EmptyState title={emptyStateTitle} description={emptyStateDescription} />
    );
  }

  const snapEnabled = enableSnap && !(isMobile && disableMobileSwipe);
  const snapWrapper = snapEnabled
    ? "sm:overflow-hidden overflow-x-auto snap-x snap-mandatory"
    : "";
  const snapSlide = snapEnabled ? "sm:snap-none snap-center" : "";

  // Resolver URLs para fullscreen
  const resolvedUrls = validImages.map((img) => getOptimizedImageUrl(img));

  return (
    <div className={`group relative h-full w-full ${snapWrapper}`}>
      {showLoadingOverlay && isLoading && (
        <div className="absolute inset-0 z-30 flex items-center justify-center bg-divider">
          <div className="flex flex-col items-center space-y-2 px-4 sm:flex-row sm:space-y-0 sm:space-x-3">
            <div className="h-6 w-6 animate-spin rounded-full border-2 border-accent border-t-transparent sm:h-8 sm:w-8 sm:border-3"></div>
            <span className="text-center text-sm font-medium text-muted sm:text-base">
              Cargando imágenes...
            </span>
          </div>
        </div>
      )}

      <Carousel
        showArrows={true}
        showThumbs={false}
        showStatus={false}
        showIndicators={false}
        infiniteLoop={true}
        useKeyboardArrows={true}
        autoPlay={true}
        interval={8000}
        transitionTime={600}
        swipeable={isMobile && disableMobileSwipe ? false : true}
        emulateTouch={isMobile && disableMobileSwipe ? false : true}
        selectedItem={currentSlide}
        onChange={(index) => {
          setCurrentSlide(index);
          onSlideChange?.(index);
        }}
        renderArrowPrev={(onClickHandler, hasPrev) =>
          isMobile && disableMobileSwipe ? null : (
            <CustomArrow
              direction="prev"
              onClick={onClickHandler}
              isVisible={hasPrev && validImages.length > 1}
            />
          )
        }
        renderArrowNext={(onClickHandler, hasNext) =>
          isMobile && disableMobileSwipe ? null : (
            <CustomArrow
              direction="next"
              onClick={onClickHandler}
              isVisible={hasNext && validImages.length > 1}
            />
          )
        }
        className={`h-full [&_.carousel]:h-full [&_.carousel_.slide]:h-full [&_.carousel_.slider]:h-full [&_.carousel_.slider-wrapper]:h-full [&_.carousel-slider]:overflow-visible ${snapEnabled ? "[&_.carousel_.slide]:snap-center" : ""}`}
      >
        {validImages.map((imagen, index) => {
          const imageUrl = getOptimizedImageUrl(imagen);
          const imageId =
            imagen.id || imagen.nombre || imagen.contenido || index;

          return (
            <div
              key={imageId}
              role="presentation"
              onClick={() => onRequestFullscreen?.(resolvedUrls, index)}
              className={cn(
                "relative h-full w-full",
                snapSlide,
                onRequestFullscreen && "cursor-zoom-in",
              )}
            >
              <img
                className="h-full w-full object-cover transition-transform duration-700 hover:scale-105"
                src={imageUrl}
                alt={
                  imagen.alt ||
                  imagen.nombre ||
                  `Imagen ${index + 1} del paquete turístico`
                }
                onLoad={handleImageLoad}
                onError={() => handleImageError(imageId)}
                loading={index === 0 ? "eager" : "lazy"}
                fetchPriority={index === 0 ? "high" : "low"}
                decoding={index === 0 ? "sync" : "async"}
              />
              {/* Se eliminan botones por imagen para evitar duplicación y fondo blanco */}
            </div>
          );
        })}
      </Carousel>

      {/* Botón global de pantalla completa (oscuro, no por imagen) */}
      {onRequestFullscreen && (
        <div className="pointer-events-auto absolute right-3 bottom-3 z-20">
          <button
            type="button"
            aria-label="Ver a pantalla completa"
            onClick={(e) => {
              e.stopPropagation();
              onRequestFullscreen?.(resolvedUrls, currentSlide);
            }}
            className="flex items-center justify-center rounded-full border border-white/20 bg-black/60 p-3 text-white hover:bg-black/70 sm:p-2"
          >
            <FiMaximize className="h-5 w-5" />
          </button>
        </div>
      )}

      <div className="absolute bottom-2 left-2 z-20 rounded-full bg-black/50 px-2 py-1 backdrop-blur-sm sm:bottom-4 sm:left-4 sm:px-3">
        <div className="flex items-center space-x-1 text-xs text-white sm:space-x-2 sm:text-sm">
          <FiEye className="h-3 w-3 sm:h-4 sm:w-4" />
          <span>
            {currentSlide + 1} de {validImages.length}
          </span>
        </div>
      </div>
    </div>
  );
};

export default ImageCarousel;
