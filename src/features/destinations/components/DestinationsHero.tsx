import { useEffect, useState } from "react";
import { useMediaQuery } from "@/shared/hooks/useMediaQuery";
import { usePrefersReducedMotion } from "@/shared/hooks/usePrefersReducedMotion";
import { cn } from "@/shared/utils/cn";

const POSTER = "/videos/destinations-hero-poster.avif";
const VIDEO = "/videos/destinations-hero.mp4";

const conexionLenta = () => {
  const conexion = (
    navigator as Navigator & {
      connection?: { saveData?: boolean; effectiveType?: string };
    }
  ).connection;
  return (
    conexion?.saveData === true ||
    ["slow-2g", "2g", "3g"].includes(conexion?.effectiveType ?? "")
  );
};

/**
 * El héroe de `/paquetes`: a sangre, pero bajo, para que el buscador y las
 * primeras tarjetas asomen sin hacer scroll.
 *
 * La foto se pinta siempre y desde el principio; el video (1,8 MB) es una
 * mejora que se monta después del `load`, y solo en pantallas amplias, sin
 * ahorro de datos y sin "reducir movimiento". El texto no lleva animación de
 * entrada: retrasaba el LCP.
 */
const DestinationsHero = () => {
  const reducedMotion = usePrefersReducedMotion();
  const amplia = useMediaQuery("(min-width: 48rem) and (min-height: 34rem)");
  const [cargado, setCargado] = useState(
    () => document.readyState === "complete",
  );
  const [reproduciendo, setReproduciendo] = useState(false);

  useEffect(() => {
    if (cargado) return;
    const alCargar = () => setCargado(true);
    window.addEventListener("load", alCargar, { once: true });
    return () => window.removeEventListener("load", alCargar);
  }, [cargado]);

  const conVideo = cargado && amplia && !reducedMotion && !conexionLenta();

  return (
    <section
      className="relative flex h-[38svh] min-h-[260px] w-full items-end overflow-hidden bg-black sm:h-[44svh] sm:max-h-[460px] sm:min-h-[320px]"
      aria-labelledby="titulo-paquetes"
    >
      <img
        src={POSTER}
        alt=""
        width={1280}
        height={720}
        fetchPriority="high"
        className="absolute inset-0 h-full w-full object-cover"
      />
      {conVideo && (
        <video
          className={cn(
            "absolute inset-0 h-full w-full object-cover transition-opacity duration-700",
            reproduciendo ? "opacity-100" : "opacity-0",
          )}
          src={VIDEO}
          autoPlay
          muted
          loop
          playsInline
          onPlaying={() => setReproduciendo(true)}
          aria-hidden="true"
          tabIndex={-1}
        />
      )}
      <div
        className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/45 to-black/30"
        aria-hidden="true"
      />

      <div className="relative z-10 mx-auto w-full max-w-7xl px-4 pb-7 text-white sm:px-6 sm:pb-10 lg:px-8">
        <h1
          id="titulo-paquetes"
          className="text-3xl leading-tight font-bold text-balance sm:text-4xl lg:text-5xl"
        >
          Descubre tu próximo{" "}
          <span className="text-accent-on-image">destino soñado</span>
        </h1>
        <p className="mt-2 max-w-xl text-sm leading-relaxed text-white/90 sm:text-base">
          Compara destinos, duración y precios, y encuentra el viaje que va
          contigo.
        </p>
      </div>
    </section>
  );
};

export default DestinationsHero;
