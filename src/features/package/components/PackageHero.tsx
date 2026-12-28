import { useState } from "react";
import { FaHandPointer } from "react-icons/fa";
import { FiCalendar } from "react-icons/fi";

import ImageCarousel from "@/features/package/components/ImageCarousel";
import { useParalaje } from "@/features/package/hooks/useParalaje";
import type { PaqueteDetallado } from "@/features/package/packageTypes";
import LightboxModal from "@/shared/components/ui/LightboxModal";
import { useMediaQuery } from "@/shared/hooks/useMediaQuery";

/**
 * La portada de la ficha: el carrusel a pantalla completa, el título y el visor.
 *
 * Va aparte para que abrir el visor y pasar de foto en él no vuelva a calcular
 * la ficha entera.
 */
const PackageHero = ({
  paquete,
  onReservar,
}: {
  paquete: PaqueteDetallado;
  onReservar: () => void;
}) => {
  const isSmallScreen = useMediaQuery("(max-width: 767px)");
  const paralaje = useParalaje(0.2, !isSmallScreen);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [lightboxIndex, setLightboxIndex] = useState(0);

  return (
    <>
      <div
        ref={paralaje}
        className="relative flex h-[100dvh] min-h-[70svh] items-center justify-center overflow-hidden sm:min-h-[80svh] md:min-h-[100svh]"
      >
        <div className="absolute inset-0">
          <ImageCarousel
            imagenes={paquete.imagenes}
            emptyStateTitle="Sin fotos del paquete"
            emptyStateDescription="Las imágenes de este paquete turístico se cargarán próximamente"
            enableSnap={true}
            disableMobileSwipe={true}
            onRequestFullscreen={(urls, index) => {
              setLightboxIndex(index);
              setLightboxOpen(true);
            }}
          />
          {/* Overlays no bloquean clics */}
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/60 via-black/20 to-transparent"></div>
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-black/20 via-transparent to-black/40"></div>
        </div>

        <div className="relative z-10 mx-auto max-w-5xl px-4 text-center text-white">
          <div className="space-y-6 sm:space-y-7">
            <h1 className="text-4xl leading-[1.1] font-extrabold tracking-tight drop-shadow-lg sm:text-5xl md:text-6xl lg:text-7xl">
              <span className="[text-wrap:balance] text-white">
                {paquete.titulo}
              </span>
            </h1>

            <p className="mx-auto max-w-3xl text-base leading-relaxed font-medium text-white/90 drop-shadow-md sm:text-xl md:text-2xl">
              Descubre una experiencia única que combina aventura, cultura y
              momentos inolvidables
            </p>

            <div className="flex justify-center pt-4 md:pt-6">
              <button
                className="group relative overflow-hidden rounded-card bg-accent-bg px-9 py-4 text-lg font-semibold tracking-wide text-white transition-all duration-300 focus:outline-none focus-visible:ring-4 focus-visible:ring-accent/30 active:scale-[0.97]"
                aria-label="Reservar aventura para este paquete turístico"
                onClick={onReservar}
              >
                <span className="relative z-10 flex items-center gap-3">
                  <span className="inline-flex items-center gap-2">
                    <FiCalendar
                      className="h-5 w-5 transition-transform duration-300 md:group-hover:scale-110"
                      aria-hidden="true"
                    />
                    Reservar Aventura
                  </span>
                </span>
              </button>
            </div>
          </div>
        </div>

        <div
          className="pointer-events-none absolute left-1/2 block -translate-x-1/2 transform text-white"
          style={{ bottom: "max(1rem, env(safe-area-inset-bottom))" }}
        >
          {/* Desktop: mantiene el bounce */}
          <div className="hidden animate-bounce flex-col items-center gap-2 sm:flex">
            <span className="text-sm font-medium">Descubre más</span>
            <div className="flex h-10 w-6 justify-center rounded-full border-2 border-white/50">
              <div className="mt-2 h-3 w-1 animate-pulse rounded-full bg-card"></div>
            </div>
          </div>

          {/* Mobile: mano indicando deslizamiento hacia abajo */}
          <div className="flex flex-col items-center gap-1 sm:hidden">
            <span className="text-xs font-medium">Desliza hacia abajo</span>
            <div className="animate-swipe-down flex h-8 w-8 items-center justify-center rounded-full border border-white/20 bg-white/10 backdrop-blur-sm">
              <FaHandPointer className="h-4 w-4 rotate-180 text-white" />
            </div>
          </div>
        </div>
      </div>

      <LightboxModal
        images={(paquete.imagenes || []).map((img) => {
          // Resolver al máximo posible usando lógica del carrusel
          const u = img?.contenido?.startsWith("data:")
            ? img.contenido
            : img?.url?.startsWith("http") || img?.url?.startsWith("data:")
              ? img.url
              : img?.contenido?.startsWith("http") ||
                  img?.contenido?.includes("://")
                ? img.contenido
                : img?.contenido &&
                    !img?.contenido?.includes("://") &&
                    !img?.contenido?.startsWith("http")
                  ? `data:image/jpeg;base64,${img.contenido}`
                  : img?.ruta
                    ? `${import.meta.env.VITE_API_BASE_URL}${img.ruta}`
                    : img?.nombre
                      ? `${import.meta.env.VITE_API_BASE_URL}/uploads/images/${img.nombre.startsWith("/") ? img.nombre.slice(1) : img.nombre}`
                      : img?.url
                        ? `${import.meta.env.VITE_API_BASE_URL}${img.url}`
                        : "";
          return u;
        })}
        startIndex={lightboxIndex}
        isOpen={lightboxOpen}
        onClose={() => setLightboxOpen(false)}
        onIndexChange={setLightboxIndex}
      />
    </>
  );
};

export default PackageHero;
