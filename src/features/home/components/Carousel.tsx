import { useMemo, useRef } from "react";
import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, ArrowRight } from "lucide-react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { usePublicPackages } from "@/features/package";
import { toPackage } from "@/app/routes";
import { usePrefersReducedMotion } from "@/shared/hooks/usePrefersReducedMotion";
import { cn } from "@/shared/utils/cn";
import { comportamientoDeScroll } from "@/shared/utils/viewTransition";

/** Una tarjeta del carrusel, ya normalizada. */
type RutaDelCarrusel = {
  id: string;
  title: string;
  cityFrom?: string;
  cityTo?: string;
  dates: string;
  price: string;
  image: string;
  alt: string;
  /** El codigo con el que se arma el enlace; sin el, la tarjeta no enlaza. */
  codigo?: string;
};

const FALLBACK_ROUTES: RutaDelCarrusel[] = [
  {
    id: "placeholder-1",
    title: "Escápate al Caribe",
    dates: "Próxima salida",
    price: "--",
    image:
      "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?q=75&w=640&auto=format&fit=crop",
    alt: "Playa en el Caribe mexicano",
  },
  {
    id: "placeholder-2",
    title: "Europa 2025",
    dates: "Circuitos 2025",
    price: "--",
    image:
      "https://images.unsplash.com/photo-1505764706515-aa95265c5abc?q=75&w=640&auto=format&fit=crop",
    alt: "Ciudad europea al atardecer",
  },
  {
    id: "placeholder-3",
    title: "City breaks USA",
    dates: "City breaks",
    price: "--",
    image:
      "https://images.unsplash.com/photo-1485736231960-0c8ad5b04c8e?q=75&w=640&auto=format&fit=crop",
    alt: "Skyline urbano",
  },
];

/**
 * La ficha cruda del listado.
 *
 * El carrusel lee hasta seis nombres alternativos por dato (`destino` /
 * `ciudad` / `pais` / `lugar`…) porque el cable no estaba fijado cuando se
 * escribio. Por eso el indice es laxo y se lee con `texto`, que es lo que
 * antes hacian las cadenas de `||`.
 */
type FichaCruda = Record<string, unknown>;

/** La primera de varias claves que traiga un valor util, ya como cadena. */
const texto = (p: FichaCruda, ...claves: string[]) => {
  for (const clave of claves) {
    const valor = p[clave];
    if (typeof valor === "string" && valor.trim()) return valor;
    if (typeof valor === "number") return String(valor);
  }
  return "";
};

/** Inserta formato, calidad y ancho de tarjeta en URLs de Cloudinary sin alterar su cloud name. */
const optimizarImagenDeTarjeta = (url: string): string => {
  if (
    url.startsWith("https://res.cloudinary.com/") &&
    url.includes("/image/upload/") &&
    !url.includes("f_auto")
  ) {
    return url.replace("/image/upload/", "/image/upload/f_auto,q_auto,w_640/");
  }
  return url;
};

const normalizePackages = (raw: unknown): RutaDelCarrusel[] => {
  const pool = (Array.isArray(raw) ? raw : []) as FichaCruda[];
  if (!pool.length) return [];

  const pickImage = (p: FichaCruda) => {
    const galeria = p.imagenes;
    const primera = Array.isArray(galeria) ? texto({ v: galeria[0] }, "v") : "";
    const url =
      texto(
        p,
        "primera_imagen",
        "imagen_principal",
        "imagenDestacada",
        "portada",
        "cover",
      ) ||
      primera ||
      "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?q=75&w=640&auto=format&fit=crop";
    return optimizarImagenDeTarjeta(url);
  };

  return pool
    .filter((p) => p.activo !== false)
    .map((p, idx) => {
      const destino =
        texto(p, "destino", "ciudad", "pais", "lugar", "titulo", "title") ||
        "Destino";
      const origen = texto(p, "origen", "ciudadSalida") || "Durango";
      const price = texto(p, "precioDesde", "precio_total", "precio", "price");
      const currency = texto(p, "moneda", "currency") || "MXN";
      const fechaSalida = texto(p, "fechaSalida", "fechaInicio");
      const fechaFin = texto(p, "fechaFin");
      const dates = fechaSalida
        ? fechaFin
          ? `${fechaSalida} - ${fechaFin}`
          : fechaSalida
        : "Próximas salidas";

      return {
        id: texto(p, "id", "_id", "codigoUrl", "slug") || `pkg-${idx}`,
        title: texto(p, "titulo", "title") || destino,
        cityFrom: origen,
        cityTo: destino,
        dates,
        price: price ? `${currency} ${price}` : "Cotiza",
        image: pickImage(p),
        alt: `Viaje a ${destino}`,
        codigo: texto(p, "codigoUrl", "slug", "id") || undefined,
      };
    });
};

const CLASES_DE_TARJETA =
  "route-card group w-[85vw] flex-none snap-center sm:w-[320px]";

/**
 * La tarjeta enlaza solo si el paquete trae codigo.
 *
 * Antes era un `<a href>` con `target="_blank"` a una ruta propia (reglas
 * 5.1 y 5.2) y un `preventDefault` para las tarjetas de relleno, que son
 * las que no tienen a donde ir.
 */
const CardWrapper = ({
  codigo,
  children,
}: {
  codigo?: string;
  children: ReactNode;
}) =>
  codigo ? (
    <Link to={toPackage(codigo)} className={cn(CLASES_DE_TARJETA, "block")}>
      {children}
    </Link>
  ) : (
    <div className={CLASES_DE_TARJETA}>{children}</div>
  );

const Carousel = () => {
  const reducedMotion = usePrefersReducedMotion();
  const containerRef = useRef<HTMLElement>(null);
  const carouselRef = useRef<HTMLDivElement>(null);
  const { paquetes, loading } = usePublicPackages({ page: 1, limit: 12 });
  const routes = useMemo(() => {
    const normalized = normalizePackages(paquetes);
    if (normalized.length) return normalized;
    return loading ? [] : FALLBACK_ROUTES;
  }, [paquetes, loading]);

  useGSAP(
    () => {
      if (reducedMotion) return;
      gsap.from(".route-card", {
        y: 30,
        opacity: 0,
        duration: 0.8,
        stagger: 0.1,
        ease: "power2.out",
        clearProps: "all",
      });
    },
    {
      scope: containerRef,
      dependencies: [reducedMotion],
      revertOnUpdate: true,
    },
  );

  const scroll = (direction: "left" | "right") => {
    if (carouselRef.current) {
      const cardWidth = 320;
      const gap = 24;
      const scrollAmount = cardWidth + gap;

      const leftPos = direction === "left" ? -scrollAmount : scrollAmount;

      carouselRef.current.scrollBy({
        left: leftPos,
        behavior: comportamientoDeScroll(),
      });
    }
  };

  return (
    <section
      ref={containerRef}
      className="flex min-h-dvh w-full items-center justify-center bg-window px-6 py-16 font-sans md:px-12 corto:py-10"
    >
      <div className="mx-auto w-full max-w-375">
        <div className="mb-8 flex flex-col items-center justify-between gap-4 sm:mb-12 sm:flex-row sm:gap-0">
          <h2 className="text-center text-4xl font-extrabold tracking-tighter text-fg uppercase sm:text-left sm:text-6xl">
            Viajes
          </h2>

          {/* Botones ocultos en móvil (hidden) y visibles en tablet/desktop (sm:flex) */}
          <div className="hidden gap-4 sm:flex">
            <button
              onClick={() => scroll("left")}
              className="z-10 flex h-12 w-12 items-center justify-center rounded-full border border-border-subtle bg-card text-fg transition-all hover:border-border-subtle hover:bg-divider focus:outline-none active:scale-95"
              aria-label="Scroll left"
            >
              <ArrowLeft className="h-5 w-5" />
            </button>
            <button
              onClick={() => scroll("right")}
              className="z-10 flex h-12 w-12 items-center justify-center rounded-full border border-border-subtle bg-card text-fg transition-all hover:border-border-subtle hover:bg-divider focus:outline-none active:scale-95"
              aria-label="Scroll right"
            >
              <ArrowRight className="h-5 w-5" />
            </button>
          </div>
        </div>

        <div className="relative">
          <div
            ref={carouselRef}
            className="scrollbar-hide flex snap-x snap-proximity gap-4 overflow-x-auto scroll-smooth px-2 pb-8 sm:gap-6"
          >
            {loading && routes.length === 0
              ? Array.from({ length: 3 }, (_, idx) => (
                  <div
                    key={`skeleton-${idx}`}
                    aria-hidden="true"
                    className={CLASES_DE_TARJETA}
                  >
                    <div className="mb-5 aspect-3/4 animate-pulse rounded-card bg-divider" />
                    <div className="space-y-2.5 text-center">
                      <div className="mx-auto h-6 w-3/4 animate-pulse rounded bg-divider" />
                      <div className="mx-auto h-4 w-1/2 animate-pulse rounded bg-divider" />
                      <div className="mx-auto h-5 w-1/3 animate-pulse rounded bg-divider" />
                    </div>
                  </div>
                ))
              : routes.map((route) => (
                  <CardWrapper key={route.id} codigo={route.codigo}>
                    <div className="relative mb-5 aspect-3/4 overflow-hidden rounded-card bg-divider transition-shadow duration-300">
                      <img
                        src={route.image}
                        alt={route.alt}
                        loading="lazy"
                        decoding="async"
                        className="h-full w-full transform object-cover transition-transform duration-500 ease-out group-hover:scale-105"
                      />
                      <div className="absolute inset-0 bg-linear-to-t from-black/40 to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
                    </div>

                    <div className="space-y-2 text-center">
                      <div className="text-xl font-bold tracking-tight text-fg">
                        {route.title || route.cityTo || "Paquete"}
                      </div>

                      <p className="text-sm font-medium text-muted">
                        {route.dates}
                      </p>

                      <p className="text-base font-bold text-fg">
                        <span className="mr-1 text-xs font-normal tracking-wide text-muted uppercase">
                          Desde
                        </span>
                        {route.price}
                      </p>

                      <div className="inline-flex items-center justify-center gap-2 text-sm font-semibold text-accent transition-colors group-hover:text-accent">
                        <span>Ver detalles</span>
                        <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
                      </div>
                    </div>
                  </CardWrapper>
                ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default Carousel;
