import React, { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import apiClient from "../../../api/axiosConfig";
import OptimizedImage from "../../../components/ui/OptimizedImage.jsx";
import { formatPrecio, sanitizeMoneda } from "../../../utils/priceUtils";
import {
  AnimatedSection,
  useSectionReveal,
} from "../../../hooks/useScrollAnimations";
import {
  FiArrowRight,
  FiClock,
  FiGlobe,
  FiMapPin,
  FiPackage,
  FiPlus,
} from "react-icons/fi";
import { FaShip, FaRoute } from "react-icons/fa";
import { ROUTES } from "../../../app/routes";

// Badge config (copiado del Home para mantener consistencia visual)
const getBadgeConfig = (rawType) => {
  const key = typeof rawType === "string" ? rawType.trim().toLowerCase() : null;
  const base = {
    label: rawType || "Activo",
    className: "bg-gradient-to-r from-green-500 to-emerald-600 text-white",
    icon: <FiPackage className="h-3 w-3" aria-hidden="true" />,
  };
  const map = {
    circuito: {
      label: "Circuito",
      className: "bg-gradient-to-r from-amber-500 to-orange-600 text-white",
      icon: <FaRoute className="h-3 w-3" aria-hidden="true" />,
    },
    paquete: {
      label: "Paquete",
      className: "bg-gradient-to-r from-blue-500 to-indigo-600 text-white",
      icon: <FiPackage className="h-3 w-3" aria-hidden="true" />,
    },
    hotel: {
      label: "Hotel",
      className: "bg-gradient-to-r from-rose-500 to-pink-600 text-white",
      icon: <FiPackage className="h-3 w-3" aria-hidden="true" />,
    },
    vuelo: {
      label: "Vuelo",
      className: "bg-gradient-to-r from-sky-500 to-cyan-600 text-white",
      icon: <FiPackage className="h-3 w-3" aria-hidden="true" />,
    },
    traslado: {
      label: "Traslado",
      className: "bg-gradient-to-r from-teal-500 to-green-600 text-white",
      icon: <FiPackage className="h-3 w-3" aria-hidden="true" />,
    },
    excursion: {
      label: "Excursión",
      className: "bg-gradient-to-r from-emerald-500 to-green-600 text-white",
      icon: <FiMapPin className="h-3 w-3" aria-hidden="true" />,
    },
    combinado: {
      label: "Combinado",
      className: "bg-gradient-to-r from-purple-500 to-violet-600 text-white",
      icon: <FiPackage className="h-3 w-3" aria-hidden="true" />,
    },
    crucero: {
      label: "Crucero",
      className: "bg-gradient-to-r from-indigo-500 to-blue-600 text-white",
      icon: <FaShip className="h-3 w-3" aria-hidden="true" />,
    },
  };
  if (!key) return base;
  if (map[key]) return map[key];
  return {
    label: rawType,
    className: "bg-gradient-to-r from-slate-600 to-gray-700 text-white",
    icon: <FiGlobe className="h-3 w-3" aria-hidden="true" />,
  };
};

const DestinationCard = React.memo(function DestinationCard({
  p,
  compact = false,
}) {
  const img =
    p?.primera_imagen ||
    "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=1200&q=80&auto=format&fit=crop";
  const moneda = sanitizeMoneda(p?.moneda);
  const precio = formatPrecio(p?.precio_total, moneda);
  const duracion = p?.duracion_dias ? `${p.duracion_dias} días` : "";
  const firstDest =
    Array.isArray(p?.destinos) && p.destinos.length > 0 ? p.destinos[0] : null;
  const computeDestino = (dest) => {
    if (!dest) return "";
    const estado = (dest.estado || "").trim();
    const ciudad = (dest.ciudad || dest.destino || "").trim();
    const pais = (dest.pais || "").trim();
    if (estado && ciudad && estado.toLowerCase() !== ciudad.toLowerCase())
      return `${estado}, ${ciudad}`;
    if (estado) return estado;
    if (ciudad) return ciudad;
    if (pais) return pais;
    return "";
  };
  const destinoPrincipal =
    computeDestino(firstDest) || p?.destino || p?.destinos_nombres || "Destino";
  const url = `/paquetes/${p?.codigoUrl}`;
  const rawType =
    Array.isArray(p?.mayoristas_tipos) && p.mayoristas_tipos.length > 0
      ? p.mayoristas_tipos[0]
      : p?.tipo_producto || p?.tipo;
  const badge = getBadgeConfig(rawType);
  const imgHeight = compact ? "h-40" : "h-48 sm:h-52 md:h-56 lg:h-60";

  return (
    <article
      className={`rounded-xl bg-white shadow-md ${compact ? "w-[250px] min-w-[250px] snap-start" : "shadow-lg"} group flex h-full transform-gpu flex-col overflow-hidden border border-slate-100 transition-all duration-500 md:hover:-translate-y-2 md:hover:scale-[1.02] md:hover:shadow-xl md:hover:shadow-blue-500/10`}
    >
      <div className="relative overflow-hidden">
        <OptimizedImage
          src={img}
          alt={p?.titulo || destinoPrincipal}
          className={`w-full ${imgHeight} object-cover transition-transform duration-700 ease-[cubic-bezier(0.25,0.46,0.45,0.94)] md:group-hover:scale-110`}
          width={800}
          height={480}
          responsive
          sizes="(max-width:640px) 80vw, (max-width:1024px) 50vw, (max-width:1536px) 25vw, 320px"
          lazy={true}
          placeholder={true}
        />
        <div
          className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/20 to-transparent opacity-0 transition-all duration-500 md:group-hover:opacity-100"
          aria-hidden="true"
        ></div>
        <div className="absolute top-3 right-3 flex flex-col items-end gap-2">
          {badge ? (
            <span
              className={`${badge.className} flex items-center gap-1 rounded-full border border-white/20 px-2.5 py-1 text-xs font-semibold shadow-lg backdrop-blur-sm`}
            >
              {badge.icon}
              {badge.label}
            </span>
          ) : (
            <span className="flex items-center gap-1 rounded-full border border-white/20 bg-gradient-to-r from-green-500 to-emerald-600 px-2.5 py-1 text-xs font-semibold text-white shadow-lg backdrop-blur-sm">
              Activo
            </span>
          )}
        </div>
        <div className="absolute bottom-2 left-2 translate-y-2 transform opacity-0 transition-all duration-500 md:group-hover:translate-y-0 md:group-hover:opacity-100">
          <span className="flex items-center gap-1.5 rounded-lg border border-white/30 bg-white/90 px-2 py-1 text-[11px] font-medium text-slate-800 shadow backdrop-blur-sm">
            <FiMapPin
              className="h-3.5 w-3.5 text-blue-600"
              aria-hidden="true"
            />
            {destinoPrincipal}
          </span>
        </div>
      </div>

      <div
        className={`p-4 ${compact ? "flex flex-1 flex-col" : "flex flex-1 flex-col lg:p-5"}`}
      >
        <div className="mb-2 flex items-start justify-between gap-3">
          <h3 className="line-clamp-2 min-h-[2.2rem] flex-1 text-sm leading-snug font-bold text-slate-800 transition-colors group-hover:text-blue-600 sm:text-base lg:text-lg">
            {p?.titulo || "Paquete"}
          </h3>
          <div className="shrink-0 text-right">
            <span className="block text-[10px] tracking-wide text-slate-500 uppercase">
              Desde
            </span>
            <div className="flex items-baseline justify-end gap-0.5">
              <span className="text-[10px] font-semibold tracking-wide text-slate-500 uppercase">
                {moneda}
              </span>
              <div className="text-base leading-tight font-bold text-blue-700">
                {precio || "—"}
              </div>
            </div>
          </div>
        </div>
        {!compact && (
          <div className="mb-3 flex items-center text-xs text-slate-600 sm:text-sm">
            <FiClock
              className="mr-1.5 h-4 w-4 shrink-0 text-slate-400"
              aria-hidden="true"
            />
            <span className="truncate">{duracion}</span>
          </div>
        )}
        <div className="mt-auto flex items-center justify-between pt-1">
          <div className="flex max-w-[120px] items-center text-[11px] text-slate-500">
            <FiMapPin className="mr-1 h-3.5 w-3.5 text-blue-500" />
            <span className="truncate">{destinoPrincipal}</span>
          </div>
          <Link
            to={url}
            className="flex items-center gap-1 rounded text-xs font-medium text-blue-600 transition-all group-hover:gap-1.5 hover:text-blue-700 hover:underline focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2 focus-visible:outline-none sm:text-sm"
            aria-label={`Ver detalles de ${p?.titulo || "paquete"}`}
          >
            Ver más
            <FiArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>
    </article>
  );
});

const DestinationCardSkeleton = ({ compact = false }) => (
  <article
    className={`relative overflow-hidden rounded-xl border border-slate-100 bg-white ${compact ? "" : "shadow-md"} flex h-full flex-col motion-safe:animate-pulse ${compact ? "w-[250px] min-w-[250px] snap-start" : ""} skeleton-shimmer`}
    aria-hidden="true"
  >
    <div
      className={`w-full ${compact ? "h-40" : "h-48 sm:h-52 md:h-56 lg:h-60"} bg-slate-200`}
    />
    <div className="flex flex-1 flex-col p-4">
      <div className="mb-2 flex items-start justify-between">
        <div className="h-4 w-32 rounded bg-slate-200" />
        <div className="h-5 w-14 rounded bg-slate-200" />
      </div>
      {!compact && <div className="mb-3 h-3 w-20 rounded bg-slate-200" />}
      <div className="mt-auto flex items-center justify-between">
        <div className="h-3 w-24 rounded bg-slate-200" />
        <div className="h-5 w-12 rounded bg-slate-200" />
      </div>
    </div>
  </article>
);

const MoreDestinationsCard = ({ compact = false }) => (
  <Link
    to={ROUTES.packages}
    aria-label="Ver todos los destinos"
    className={`relative ${compact ? "flex w-[250px] min-w-[250px] snap-start" : "hidden lg:flex"} group min-h-full flex-col items-center justify-center overflow-hidden rounded-2xl border border-blue-200/60 bg-white/60 p-6 text-center shadow-[0_4px_18px_-4px_rgba(37,99,235,0.15)] backdrop-blur-sm transition-all duration-500 hover:border-blue-400/70 hover:shadow-[0_10px_32px_-6px_rgba(37,99,235,0.35)] focus-visible:ring-4 focus-visible:ring-blue-300/40 focus-visible:outline-none lg:p-8`}
  >
    <div className="absolute inset-0 bg-gradient-to-br from-blue-50 via-indigo-50 to-cyan-50 opacity-80 transition-opacity group-hover:opacity-90"></div>
    <div className="relative mb-4 rounded-full bg-gradient-to-br from-blue-100/70 to-indigo-100/70 p-4 ring-1 ring-blue-200/60 transition-all duration-500 group-hover:from-blue-200 group-hover:to-indigo-200 lg:mb-6 lg:p-5">
      <FiPlus className="h-8 w-8 text-blue-600 transition-transform duration-500 group-hover:scale-110 group-hover:text-indigo-600 lg:h-10 lg:w-10" />
    </div>
    <h3 className="relative mb-2 text-base font-bold tracking-tight text-slate-800 lg:mb-3 lg:text-xl">
      Más destinos
    </h3>
    <p className="relative mb-4 max-w-[200px] text-xs leading-relaxed text-slate-600 lg:mb-6 lg:max-w-[240px] lg:text-sm">
      Descubre experiencias únicas ahora.
    </p>
    <span className="relative inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 px-4 py-2 text-xs font-semibold tracking-wide text-white shadow transition-all group-hover:from-blue-500 group-hover:to-indigo-500 hover:shadow-lg lg:px-5 lg:py-3 lg:text-sm">
      Ver todos
      <FiArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
    </span>
  </Link>
);

export default function RecommendedPackages({ currentCodigoUrl, currentId }) {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [sectionRef, sectionVisible] = useSectionReveal({ threshold: 0.15 });

  const MAX_VISIBLE = 3;

  const loadData = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const { data } = await apiClient.get("/paquetes/listado");
      const list = Array.isArray(data) ? data : [];
      const activos = list.filter((p) => p?.activo !== false);
      // Normalización robusta para evitar recomendar el mismo paquete
      const normalize = (v) =>
        typeof v === "string" ? decodeURIComponent(v).trim().toLowerCase() : "";
      const currentCode = normalize(currentCodigoUrl);

      // Filtrar el paquete actual por codigoUrl (case-insensitive) o por id
      const prelimFiltered = activos.filter((p) => {
        const code = normalize(p?.codigoUrl);
        const sameCode = currentCode && code === currentCode;
        const sameId = currentId != null && p?.id === currentId;
        return !(sameCode || sameId);
      });

      // Deduplicar por codigoUrl normalizado para evitar repetidos
      const seen = new Set();
      const filtered = prelimFiltered.filter((p) => {
        const key = normalize(p?.codigoUrl) || String(p?.id ?? "");
        if (seen.has(key)) return false;
        seen.add(key);
        return true;
      });
      // Normalizar y priorizar favoritos
      const normalized = filtered.map((p, idx) => ({
        ...p,
        destinos: Array.isArray(p.destinos) ? p.destinos : [],
        __idx: idx,
      }));
      normalized.sort((a, b) => {
        if (!!b.favorito === !!a.favorito) return a.__idx - b.__idx;
        return b.favorito ? 1 : -1;
      });
      setItems(normalized.map(({ __idx, ...rest }) => rest));
    } catch (e) {
      setError(
        e?.response?.data?.message ||
          "No se pudieron cargar los paquetes recomendados. Intenta más tarde.",
      );
    } finally {
      setLoading(false);
    }
  }, [currentCodigoUrl, currentId]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const displayItems = useMemo(() => items.slice(0, MAX_VISIBLE), [items]);
  const hasMore = items.length > MAX_VISIBLE;

  return (
    <section
      ref={sectionRef}
      className="bg-gradient-to-b from-white to-slate-50 px-4 py-12 sm:px-6 sm:py-16 lg:px-8 lg:py-20"
    >
      <div className="mx-auto max-w-7xl">
        <AnimatedSection
          animation="fadeInUp"
          className="mb-8 text-center sm:mb-12 lg:mb-14"
          forceVisible={sectionVisible}
        >
          <p className="mb-2 text-xs font-semibold tracking-wide text-slate-600 uppercase sm:text-sm lg:mb-3 lg:text-base">
            También te puede interesar
          </p>
          <h2 className="text-2xl leading-tight font-bold text-slate-800 sm:text-3xl lg:text-4xl">
            Más paquetes recomendados
          </h2>
        </AnimatedSection>

        {error && (
          <div
            role="alert"
            className="mb-8 rounded-xl border border-red-200 bg-red-50 p-4 text-center text-red-700"
          >
            {error}
          </div>
        )}

        {/* Desktop Grid */}
        <div className="hidden grid-cols-2 gap-5 sm:grid sm:gap-6 lg:grid-cols-3 lg:gap-7 xl:grid-cols-4">
          {loading &&
            Array.from({ length: MAX_VISIBLE }).map((_, i) => (
              <DestinationCardSkeleton key={`rec-skeleton-${i}`} />
            ))}
          {!loading &&
            displayItems.map((p, index) => (
              <AnimatedSection
                key={p.codigoUrl || p.titulo || index}
                animation="destCard"
                index={index}
                stagger={90}
                className="h-full will-change-transform"
                forceVisible={sectionVisible}
              >
                <DestinationCard p={p} />
              </AnimatedSection>
            ))}
          {!loading && hasMore && (
            <AnimatedSection
              animation="destCard"
              index={displayItems.length}
              stagger={90}
              className="h-full will-change-transform"
              forceVisible={sectionVisible}
            >
              <MoreDestinationsCard />
            </AnimatedSection>
          )}
        </div>

        {/* Mobile listado vertical */}
        <div className="mt-2 sm:hidden">
          <div className="space-y-5">
            {loading &&
              Array.from({ length: MAX_VISIBLE }).map((_, i) => (
                <DestinationCardSkeleton key={`rec-mob-skeleton-${i}`} />
              ))}
            {!loading &&
              displayItems.map((p, i) => (
                <AnimatedSection
                  key={p.codigoUrl || p.titulo || i}
                  animation="fadeInUp"
                  delay={100 + i * 140}
                  forceVisible={sectionVisible}
                  className="will-change-transform"
                >
                  <DestinationCard p={p} />
                </AnimatedSection>
              ))}
          </div>
          {!loading && hasMore && (
            <div className="mt-8 text-center">
              <Link
                to={ROUTES.packages}
                className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 px-6 py-3 text-sm font-semibold text-white shadow-md transition-all hover:shadow-lg focus-visible:ring-4 focus-visible:ring-blue-300/40 focus-visible:outline-none active:scale-[.98]"
                aria-label="Ver todos los destinos disponibles"
              >
                Ver todos los destinos <FiArrowRight className="h-4 w-4" />
              </Link>
            </div>
          )}
        </div>

        {!loading && items.length === 0 && !error && (
          <div className="py-12 text-center sm:py-16">
            <FiGlobe className="mx-auto mb-4 h-16 w-16 text-slate-300 sm:mb-5 sm:h-20 sm:w-20" />
            <h3 className="mb-2 text-xl font-semibold text-slate-600 sm:mb-3 sm:text-2xl">
              No hay recomendaciones disponibles
            </h3>
            <p className="mx-auto max-w-md text-sm text-slate-500 sm:text-base">
              Estamos trabajando en agregar nuevas opciones para ti. ¡Vuelve
              pronto!
            </p>
          </div>
        )}
      </div>
    </section>
  );
}
