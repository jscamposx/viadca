import { useRef, useState, useEffect } from "react";
import { AnimatedSection } from "@/shared/hooks/useScrollAnimations";
import { usePrefersReducedMotion } from "@/shared/hooks/usePrefersReducedMotion";

const fallbackImg = "/images/destinations-hero-fallback.jpg";

const DestinationsHero = () => {
  const reducedMotion = usePrefersReducedMotion();
  const videoRef = useRef<HTMLVideoElement>(null);
  const [videoError, setVideoError] = useState(false);
  const [canPlay, setCanPlay] = useState(false);

  useEffect(() => {
    const vid = videoRef.current;
    if (!vid) return;
    if (reducedMotion) {
      vid.pause();
    }
    const onCanPlay = () => setCanPlay(true);
    vid.addEventListener("canplay", onCanPlay);
    return () => vid.removeEventListener("canplay", onCanPlay);
  }, [reducedMotion]);

  return (
    <section
      className="relative flex h-[55svh] min-h-[420px] w-full items-center justify-center overflow-hidden sm:h-[70svh] sm:min-h-[560px] lg:h-[80svh] lg:min-h-[680px]"
      aria-label="Hero destinos"
    >
      {/* Video / Imagen */}
      {!videoError && (
        <video
          ref={videoRef}
          className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-700 ${canPlay ? "opacity-100" : "opacity-0"}`}
          src="/videos/destinations-hero.mp4"
          autoPlay={!reducedMotion}
          muted
          loop
          playsInline
          poster={fallbackImg}
          onError={() => setVideoError(true)}
          aria-label="Video de destinos destacados"
        />
      )}
      {videoError && (
        <img
          src={fallbackImg}
          alt="Destinos destacados"
          className="absolute inset-0 h-full w-full object-cover"
          loading="eager"
        />
      )}

      {/* Overlay simple y limpio - Sin degradados complejos */}
      <div className="absolute inset-0 bg-black/40" aria-hidden="true" />

      {/* Contenido */}
      <div className="relative z-10 mx-auto max-w-7xl px-6 text-center text-white sm:px-6 lg:px-8">
        <AnimatedSection animation="fadeUpPremium" delay={200}>
          {/* Título principal */}
          <h1 className="mb-5 text-[2.25rem] leading-[1.1] font-bold sm:mb-6 sm:text-5xl sm:leading-tight md:text-6xl lg:mb-8 lg:text-7xl xl:text-8xl">
            <span className="mb-2 block text-white drop-shadow-lg sm:mb-3">
              Descubre tu próximo
            </span>
            <span className="block text-accent-on-image drop-shadow-lg">
              destino soñado
            </span>
          </h1>

          {/* Descripción */}
          <p className="mx-auto max-w-lg text-sm leading-relaxed font-light text-white/95 sm:max-w-xl sm:text-base lg:max-w-3xl lg:text-xl">
            Encuentra experiencias únicas, filtra por tus intereses y diseña el
            viaje perfecto.
          </p>
        </AnimatedSection>
      </div>

      {/* Mensaje de error del video */}
      {videoError && (
        <div className="absolute top-4 right-4 z-20 sm:top-6 sm:right-6">
          <span className="rounded-control bg-destructive-bg/90 px-3 py-2 text-xs font-medium text-white backdrop-blur-sm sm:px-4 sm:text-sm">
            Video no disponible
          </span>
        </div>
      )}
    </section>
  );
};

export default DestinationsHero;
