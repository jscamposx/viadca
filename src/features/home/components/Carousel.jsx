import React, { useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, ArrowRightLeft } from "lucide-react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { getPaquetesPublic } from "../../../api/packagesService";

const FALLBACK_ROUTES = [
  {
    id: "placeholder-1",
    title: "Escápate al Caribe",
    dates: "Próxima salida",
    price: "--",
    image:
      "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?q=80&w=900&auto=format&fit=crop",
    alt: "Playa en el Caribe mexicano",
  },
  {
    id: "placeholder-2",
    title: "Europa 2025",
    dates: "Circuitos 2025",
    price: "--",
    image:
      "https://images.unsplash.com/photo-1505764706515-aa95265c5abc?q=80&w=900&auto=format&fit=crop",
    alt: "Ciudad europea al atardecer",
  },
  {
    id: "placeholder-3",
    title: "City breaks USA",
    dates: "City breaks",
    price: "--",
    image:
      "https://images.unsplash.com/photo-1485736231960-0c8ad5b04c8e?q=80&w=900&auto=format&fit=crop",
    alt: "Skyline urbano",
  },
];

const normalizePackages = (raw = []) => {
  const pool = Array.isArray(raw) ? raw : [];
  if (!pool.length) return FALLBACK_ROUTES;

  const pickImage = (p) =>
    p?.primera_imagen ||
    p?.imagen_principal ||
    p?.imagenDestacada ||
    p?.portada ||
    p?.cover ||
    (Array.isArray(p?.imagenes) ? p.imagenes[0] : null) ||
    "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?q=80&w=900&auto=format&fit=crop";

  return pool
    .filter((p) => p?.activo !== false)
    .map((p, idx) => {
      const destino =
        p?.destino ||
        p?.ciudad ||
        p?.pais ||
        p?.lugar ||
        p?.titulo ||
        p?.title ||
        "Destino";
      const origen = p?.origen || p?.ciudadSalida || "Durango";
      const price =
        p?.precioDesde ?? p?.precio_total ?? p?.precio ?? p?.price ?? null;
      const currency = p?.moneda || p?.currency || "MXN";
      const fechaSalida = p?.fechaSalida || p?.fechaInicio;
      const fechaFin = p?.fechaFin;
      const dates = fechaSalida
        ? fechaFin
          ? `${fechaSalida} - ${fechaFin}`
          : `${fechaSalida}`
        : "Próximas salidas";
      const title = p?.titulo || p?.title || destino || "Paquete";

      return {
        id: p?.id || p?._id || p?.codigoUrl || p?.slug || `pkg-${idx}`,
        title,
        cityFrom: origen,
        cityTo: destino,
        dates,
        price: price ? `${currency} ${price}` : "Cotiza",
        image: pickImage(p),
        alt: `Viaje a ${destino}`,
        href: p?.codigoUrl
          ? `/paquetes/${p.codigoUrl}`
          : p?.slug
            ? `/paquetes/${p.slug}`
            : p?.id
              ? `/paquetes/${p.id}`
              : null,
      };
    })
    .filter(Boolean);
};

const Carousel = () => {
  const containerRef = useRef(null);
  const carouselRef = useRef(null);
  const [routes, setRoutes] = useState(FALLBACK_ROUTES);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const { data } = await getPaquetesPublic(1, 12);
        const items = Array.isArray(data?.data)
          ? data.data
          : Array.isArray(data?.items)
            ? data.items
            : Array.isArray(data)
              ? data
              : [];
        if (!active) return;
        const normalized = normalizePackages(items);
        setRoutes(normalized.length ? normalized : FALLBACK_ROUTES);
      } catch (err) {
        console.error("Error cargando paquetes públicos", err);
        if (active) setRoutes(FALLBACK_ROUTES);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  useGSAP(
    () => {
      gsap.from(".route-card", {
        y: 30,
        opacity: 0,
        duration: 0.8,
        stagger: 0.1,
        ease: "power2.out",
        clearProps: "all",
      });
    },
    { scope: containerRef },
  );

  const scroll = (direction) => {
    if (carouselRef.current) {
      const cardWidth = 320;
      const gap = 24;
      const scrollAmount = cardWidth + gap;

      const leftPos = direction === "left" ? -scrollAmount : scrollAmount;

      carouselRef.current.scrollBy({
        left: leftPos,
        behavior: "smooth",
      });
    }
  };

  return (
    <section
      ref={containerRef}
      className="flex min-h-screen w-full items-center justify-center bg-white px-6 py-16 font-sans md:px-12"
    >
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap');
        .font-inter { font-family: 'Inter', sans-serif; }
        .scrollbar-hide::-webkit-scrollbar { display: none; }
        .scrollbar-hide { -ms-overflow-style: none; scrollbar-width: none; }
      `}</style>

      <div className="font-inter mx-auto w-full max-w-375">
        <div className="mb-8 flex flex-col items-center justify-between gap-4 sm:mb-12 sm:flex-row sm:gap-0">
          <h1 className="text-center text-4xl font-extrabold tracking-tighter text-gray-900 uppercase sm:text-left sm:text-6xl">
            Viajes
          </h1>

          {/* Botones ocultos en móvil (hidden) y visibles en tablet/desktop (sm:flex) */}
          <div className="hidden gap-4 sm:flex">
            <button
              onClick={() => scroll("left")}
              className="z-10 flex h-12 w-12 items-center justify-center rounded-full border border-gray-300 bg-white text-gray-800 shadow-sm transition-all hover:border-gray-400 hover:bg-gray-100 focus:outline-none active:scale-95"
              aria-label="Scroll left"
            >
              <ArrowLeft className="h-5 w-5" />
            </button>
            <button
              onClick={() => scroll("right")}
              className="z-10 flex h-12 w-12 items-center justify-center rounded-full border border-gray-300 bg-white text-gray-800 shadow-sm transition-all hover:border-gray-400 hover:bg-gray-100 focus:outline-none active:scale-95"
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
            {routes.map((route, index) => (
              <a
                key={route.id}
                href={route.href || "#"}
                target={route.href ? "_blank" : undefined}
                rel={route.href ? "noreferrer" : undefined}
                onClick={(e) => {
                  if (!route.href) {
                    e.preventDefault();
                  }
                }}
                className="route-card group w-[85vw] flex-none cursor-pointer snap-center sm:w-[320px]"
              >
                <div className="relative mb-5 aspect-3/4 overflow-hidden rounded-3xl bg-gray-200 shadow-sm transition-shadow duration-300 hover:shadow-xl">
                  <img
                    src={route.image}
                    alt={route.alt}
                    loading={index < 2 ? "eager" : "lazy"}
                    decoding="async"
                    className="h-full w-full transform object-cover transition-transform duration-500 ease-out group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-linear-to-t from-black/40 to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
                </div>

                <div className="space-y-2 text-center">
                  <div className="text-xl font-bold tracking-tight text-gray-900">
                    {route.title || route.cityTo || "Paquete"}
                  </div>

                  <p className="text-sm font-medium text-gray-500">
                    {route.dates}
                  </p>

                  <p className="text-base font-bold text-gray-900">
                    <span className="mr-1 text-xs font-normal tracking-wide text-gray-400 uppercase">
                      Desde
                    </span>
                    {route.price}
                  </p>

                  <div className="inline-flex items-center justify-center gap-2 text-sm font-semibold text-indigo-600 transition-colors group-hover:text-indigo-700">
                    <span>Ver detalles</span>
                    <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
                  </div>
                </div>
              </a>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default Carousel;
