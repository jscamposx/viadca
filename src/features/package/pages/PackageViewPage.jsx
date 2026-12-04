import { useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import { usePackage } from "../hooks/usePackage";
import {
  ImageCarousel,
  Itinerary,
  PackageInfo,
  Requirements,
  RouteMap,
  HotelInfo,
} from "../components";
import { RecommendedPackages } from "../components";
import WeatherForecast from "../components/WeatherForecast";
import PackageSkeleton from "../components/PackageSkeleton";
import { useContactActions } from "../../../hooks/useContactActions";
import { useContactInfo } from "../../../hooks/useContactInfo";
import PageTransition from "../../../components/ui/PageTransition";
import LightboxModal from "../../../components/ui/LightboxModal";
import { AnimatedSection } from "../../../hooks/useScrollAnimations";
import Footer from "../../home/components/Footer";
import TrustBar from "../../../components/ui/TrustBar";
import ExpandableContent from "../../../components/ui/ExpandableContent.jsx";
import {
  FiMapPin,
  FiCalendar,
  FiSun,
  FiCheckSquare,
  FiHeart,
  FiShare2,
  FiHome,
  FiStar,
  FiX,
  FiInfo,
  FiDollarSign,
  FiArrowLeft,
  FiPhone,
  FiClock,
  FiUsers,
  FiShield,
  FiAward,
} from "react-icons/fi";
import { FaHandPointer, FaWhatsapp } from "react-icons/fa";
import { formatPrecio, sanitizeMoneda } from "../../../utils/priceUtils";
import { useSEO } from "../../../hooks/useSEO";
import {
  generateSEOTitle,
  generateSEODescription,
  generatePackageKeywords,
  generatePackageJsonLd,
  generatePackageOG,
  generatePackageTwitter,
  generateOGExtras,
} from "../../../utils/seoUtils";

// LoadingSpinner removido: el skeleton es el \"único\" loading visual

function ErrorMessage({ message, onRetry }) {
  return (
    <div
      role="alert"
      className="relative flex min-h-screen items-center justify-center overflow-hidden bg-gradient-to-br from-slate-50 via-red-50 to-orange-50 p-4 sm:p-6"
    >
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute -top-40 -right-40 h-80 w-80 rounded-full bg-gradient-to-br from-red-400/10 to-orange-400/10 blur-3xl"></div>
        <div className="absolute -bottom-40 -left-40 h-80 w-80 rounded-full bg-gradient-to-br from-pink-400/10 to-red-400/10 blur-3xl"></div>
      </div>

      <div className="relative z-10 w-full max-w-lg rounded-2xl border border-white/20 bg-white/80 p-8 text-center shadow-xl backdrop-blur-xl">
        <div className="relative mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-2xl bg-gradient-to-br from-red-100 to-orange-100 shadow-lg">
          <svg
            aria-hidden="true"
            xmlns="http://www.w3.org/2000/svg"
            className="relative z-10 h-10 w-10 text-red-500"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z"
            />
          </svg>
        </div>

        <h3 className="mb-4 text-2xl font-bold text-gray-900">
          ¡Ups! Algo salió mal
        </h3>

        <p className="mb-8 text-base leading-relaxed text-gray-600">
          {message}
        </p>

        <button
          onClick={onRetry}
          className="w-full rounded-xl bg-gradient-to-r from-red-500 to-orange-500 px-6 py-3 font-semibold text-white shadow-lg transition-all duration-300 hover:scale-[1.02] hover:shadow-xl"
        >
          Intentar de nuevo
        </button>
      </div>
    </div>
  );
}

function NotFoundMessage() {
  return (
    <div
      role="alert"
      className="relative flex min-h-screen items-center justify-center overflow-hidden bg-gradient-to-br from-slate-50 via-gray-50 to-blue-50 p-4 sm:p-6"
    >
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute -top-40 -right-40 h-80 w-80 rounded-full bg-gradient-to-br from-gray-400/10 to-blue-400/10 blur-3xl"></div>
        <div className="absolute -bottom-40 -left-40 h-80 w-80 rounded-full bg-gradient-to-br from-blue-400/10 to-purple-400/10 blur-3xl"></div>
      </div>

      <div className="relative z-10 w-full max-w-lg rounded-2xl border border-white/20 bg-white/80 p-8 text-center shadow-xl backdrop-blur-xl">
        <div className="relative mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-2xl bg-gradient-to-br from-gray-100 to-blue-100 shadow-lg">
          <svg
            aria-hidden="true"
            xmlns="http://www.w3.org/2000/svg"
            className="relative z-10 h-10 w-10 text-gray-500"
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

        <h3 className="mb-4 text-2xl font-bold text-gray-900">
          Viaje no encontrado
        </h3>

        <p className="mb-8 text-base leading-relaxed text-gray-600">
          Lo sentimos, no pudimos encontrar el viaje que buscas. Puede que haya
          sido movido o ya no esté disponible.
        </p>

        <button
          onClick={() => window.history.back()}
          className="w-full rounded-xl bg-gradient-to-r from-gray-600 to-blue-600 px-6 py-3 font-semibold text-white shadow-lg transition-all duration-300 hover:scale-[1.02] hover:shadow-xl"
        >
          Explorar otros viajes
        </button>
      </div>
    </div>
  );
}

function InactivePackageMessage() {
  return (
    <div
      role="alert"
      className="relative flex min-h-screen items-center justify-center overflow-hidden bg-gradient-to-br from-slate-50 via-amber-50 to-yellow-50 p-4 sm:p-6"
    >
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute -top-40 -right-40 h-80 w-80 rounded-full bg-gradient-to-br from-amber-400/10 to-yellow-400/10 blur-3xl"></div>
        <div className="absolute -bottom-40 -left-40 h-80 w-80 rounded-full bg-gradient-to-br from-yellow-400/10 to-orange-400/10 blur-3xl"></div>
      </div>

      <div className="relative z-10 w-full max-w-lg rounded-2xl border border-white/30 bg-white/85 p-8 text-center shadow-xl backdrop-blur-xl">
        <div className="relative mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-2xl bg-gradient-to-br from-amber-100 to-yellow-100 shadow-lg">
          <FiInfo
            className="relative z-10 h-10 w-10 text-amber-600"
            aria-hidden="true"
          />
        </div>

        <h3 className="mb-4 text-2xl font-bold text-gray-900">
          Viaje no disponible públicamente
        </h3>

        <p className="mb-8 text-base leading-relaxed text-gray-600">
          Este viaje fue desactivado por el administrador y no está visible en
          la vista pública.
        </p>

        <button
          onClick={() => (window.location.href = "/")}
          className="w-full rounded-xl bg-gradient-to-r from-blue-600 to-purple-600 px-6 py-3 font-semibold text-white shadow-lg transition-all duration-300 hover:scale-[1.02] hover:shadow-xl"
          aria-label="Volver al inicio"
        >
          Volver al inicio
        </button>
      </div>
    </div>
  );
}

function AccessDeniedMessage() {
  return (
    <div
      role="alert"
      className="relative flex min-h-screen items-center justify-center overflow-hidden bg-gradient-to-br from-slate-50 via-red-50 to-purple-50 p-4 sm:p-6"
    >
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute -top-40 -right-40 h-80 w-80 rounded-full bg-gradient-to-br from-red-400/10 to-purple-400/10 blur-3xl"></div>
        <div className="absolute -bottom-40 -left-40 h-80 w-80 rounded-full bg-gradient-to-br from-purple-400/10 to-indigo-400/10 blur-3xl"></div>
      </div>

      <div className="relative z-10 w-full max-w-lg rounded-2xl border border-red-200/50 bg-white/90 p-8 text-center shadow-2xl backdrop-blur-xl">
        {/* Icono de acceso denegado */}
        <div className="relative mx-auto mb-6 flex h-24 w-24 items-center justify-center rounded-full bg-gradient-to-br from-red-100 to-purple-100 shadow-lg">
          <div className="absolute inset-0 animate-ping rounded-full bg-red-500/10"></div>
          <FiShield
            className="relative z-10 h-12 w-12 text-red-600"
            aria-hidden="true"
          />
        </div>

        {/* Título */}
        <h3 className="mb-4 text-3xl font-bold text-gray-900">
          ⛔ Acceso Denegado
        </h3>

        {/* Mensaje principal */}
        <div className="mb-6 rounded-xl border border-red-200 bg-red-50 p-4">
          <p className="mb-2 text-base font-semibold text-red-800">
            No tienes permiso para ver este viaje
          </p>
          <p className="text-sm leading-relaxed text-red-700">
            Este es un viaje <strong>privado exclusivo</strong> y solo está
            disponible para usuarios autorizados específicos.
          </p>
        </div>

        {/* Información adicional */}
        <p className="mb-6 text-sm leading-relaxed text-gray-600">
          Si crees que deberías tener acceso a este contenido, por favor
          contacta con un administrador del sistema.
        </p>

        {/* Botones de acción */}
        <div className="flex flex-col gap-3">
          <button
            onClick={() => (window.location.href = "/")}
            className="w-full rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 px-6 py-3 font-semibold text-white shadow-lg transition-all duration-300 hover:scale-[1.02] hover:from-blue-700 hover:to-indigo-700 hover:shadow-xl"
          >
            🏠 Volver al Inicio
          </button>

          <button
            onClick={() => (window.location.href = "/paquetes")}
            className="w-full rounded-xl bg-gradient-to-r from-purple-600 to-pink-600 px-6 py-3 font-semibold text-white shadow-lg transition-all duration-300 hover:scale-[1.02] hover:from-purple-700 hover:to-pink-700 hover:shadow-xl"
          >
            ✈️ Ver Viajes Disponibles
          </button>

          <button
            onClick={() => window.history.back()}
            className="w-full rounded-xl bg-slate-100 px-6 py-3 font-medium text-slate-700 transition-all duration-300 hover:bg-slate-200"
          >
            ← Regresar
          </button>
        </div>
      </div>
    </div>
  );
}

function Badge({ children, variant = "default", icon: Icon }) {
  const variants = {
    default: "bg-gray-100/80 text-gray-700 border-gray-200/50",
    success: "bg-emerald-100/80 text-emerald-700 border-emerald-200/50",
    warning: "bg-amber-100/80 text-amber-700 border-amber-200/50",
    info: "bg-blue-100/80 text-blue-700 border-blue-200/50",
    gradient:
      // Fondo blanco para máxima legibilidad sobre el hero
      "bg-white/90 text-slate-800 border-gray-200/60 shadow-md",
  };

  return (
    <span
      className={`inline-flex items-center rounded-full border px-4 py-2 text-sm font-medium backdrop-blur-sm transition-all duration-300 hover:scale-105 hover:shadow-md ${variants[variant]}`}
    >
      {Icon && (
        <Icon aria-hidden="true" className="mr-2 h-4 w-4 flex-shrink-0" />
      )}
      <span className="truncate">{children}</span>
    </span>
  );
}

function PackageViewPage() {
  const { url } = useParams();
  const { paquete, loading, error, accessDenied } = usePackage(url);
  const [isLiked, setIsLiked] = useState(false);
  const [scrollY, setScrollY] = useState(0);
  const [isSmallScreen, setIsSmallScreen] = useState(false);
  // Estados legacy eliminados en favor de ExpandableContent
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [lightboxIndex, setLightboxIndex] = useState(0);
  const { openWhatsApp, getPhoneHref, onPhoneClick, ToastPortal, showToast } =
    useContactActions();
  const { contactInfo, loading: contactLoading } = useContactInfo();

  // Preparar config SEO SIEMPRE antes de returns condicionales
  let seoConfig;
  if (paquete) {
    seoConfig = {
      title: generateSEOTitle(paquete),
      description: generateSEODescription(paquete),
      keywords: generatePackageKeywords(paquete),
      canonical: `https://www.viadca.app/paquetes/${url}`,
      siteName: "Viadca Viajes",
      robots: "index,follow",
      googlebot:
        "index,follow,max-snippet:-1,max-image-preview:large,max-video-preview:-1",
      themeColor: "#2563eb",
      locale: "es_MX",
      addHreflangEsMx: true,
      og: generatePackageOG(paquete, url),
      ogExtra: generateOGExtras(paquete, url),
      twitter: generatePackageTwitter(paquete),
      jsonLd: generatePackageJsonLd(paquete, url),
    };
  } else if (loading) {
    seoConfig = { title: "Cargando viaje | Viadca Viajes", noindex: true };
  } else if (error) {
    seoConfig = {
      title: "Error al cargar viaje | Viadca Viajes",
      noindex: true,
    };
  } else {
    seoConfig = {
      title: "Viaje no encontrado | Viadca Viajes",
      noindex: true,
    };
  }
  useSEO(seoConfig);

  useEffect(() => {
    const handleScroll = () => setScrollY(window.scrollY);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Detectar pantallas pequeñas para ajustar parallax y otros detalles de UX
  useEffect(() => {
    const check = () => setIsSmallScreen(window.innerWidth < 768);
    check();
    window.addEventListener("resize", check);
    return () => window.removeEventListener("resize", check);
  }, []);

  const isMobile = () => {
    if (navigator.userAgentData?.mobile) {
      return true;
    }
    return /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(
      navigator.userAgent,
    );
  };

  const handleShare = async () => {
    if (!paquete) return;

    const shareData = {
      title: paquete.titulo,
      text: `¡Echa un vistazo a este increíble paquete de viaje: ${paquete.titulo}!`,
      url: window.location.href,
    };

    if (isMobile() && navigator.share) {
      try {
        await navigator.share(shareData);
      } catch (err) {
        if (err.name !== "AbortError") {
          // Silenciado: error al usar la API de compartir
        }
      }
    } else {
      // Desktop: copiar al portapapeles y mostrar toast
      const urlText = window.location.href;
      let copied = false;
      try {
        if (navigator.clipboard?.writeText) {
          await navigator.clipboard.writeText(urlText);
          copied = true;
        } else {
          throw new Error("Clipboard API no disponible");
        }
      } catch (err) {
        // Fallback con input temporal
        try {
          const tmp = document.createElement("input");
          tmp.value = urlText;
          document.body.appendChild(tmp);
          tmp.select();
          document.execCommand("copy");
          document.body.removeChild(tmp);
          copied = true;
        } catch (e) {
          // Silenciado: error al copiar enlace en fallback
        }
      }

      showToast(
        copied
          ? "Enlace copiado al portapapeles"
          : "No se pudo copiar el enlace. Intenta manualmente.",
      );
    }
  };

  // Navegación consistente para volver o enviar al Home cuando no hay historial válido
  const handleNavigateBack = () => {
    const hasHistory = window.history.length > 1;
    if (hasHistory) {
      const prev = document.referrer;
      if (prev) {
        try {
          const prevUrl = new URL(prev, window.location.origin);
          const sameOrigin = prevUrl.origin === window.location.origin;
          const samePath =
            sameOrigin && prevUrl.pathname === window.location.pathname;
          if (samePath) {
            window.location.assign("/");
            return;
          }
          window.history.back();
          return;
        } catch (err) {
          window.history.back();
          return;
        }
      }
      window.location.assign("/");
      return;
    }
    window.location.assign("/");
  };

  if (loading)
    return (
      <>
        <ToastPortal />
        <PackageSkeleton />
      </>
    );
  if (accessDenied) return <AccessDeniedMessage />;
  if (error) {
    // Extraer el mensaje del error
    const errorMessage =
      error?.message ||
      error?.response?.data?.message ||
      (typeof error === "string"
        ? error
        : "Ocurrió un error al cargar el paquete.");

    return (
      <ErrorMessage
        message={errorMessage}
        onRetry={() => window.location.reload()}
      />
    );
  }
  if (!paquete) return <NotFoundMessage />;
  if (paquete.activo === false) return <InactivePackageMessage />;

  // Moneda y precios SOLO después de asegurar paquete
  const moneda = sanitizeMoneda(paquete?.moneda);
  const precioTotalFormatted = formatPrecio(paquete?.precio_total, moneda);
  const precioOriginalFormatted = formatPrecio(
    (parseFloat(paquete?.precio_total) || 0) +
      (parseFloat(paquete?.descuento) || 0),
    moneda,
  );
  const personasValue = parseInt(paquete?.personas, 10);
  const personasValidas = !isNaN(personasValue) && personasValue > 0;
  const precioPorPersonaFormatted =
    personasValidas && paquete?.precio_total
      ? formatPrecio(
          (parseFloat(paquete?.precio_total) || 0) / personasValue,
          moneda,
        )
      : null;

  // Desglose opcional: vuelo / hospedaje (nuevos campos del backend)
  const hasPrecioVuelo =
    paquete?.precio_vuelo != null && parseFloat(paquete.precio_vuelo) > 0;
  const hasPrecioHospedaje =
    paquete?.precio_hospedaje != null &&
    parseFloat(paquete.precio_hospedaje) > 0;
  const precioVueloFormatted = hasPrecioVuelo
    ? formatPrecio(paquete.precio_vuelo, moneda)
    : null;
  const precioHospedajeFormatted = hasPrecioHospedaje
    ? formatPrecio(paquete.precio_hospedaje, moneda)
    : null;

  // Preparar textos y detección de “contenido largo” para acordeones en móvil
  const incluyeText = (paquete?.incluye || "").toString().trim();
  const noIncluyeText = (paquete?.no_incluye || "").toString().trim();
  const isLongText = (t) => t.length > 240 || t.split(/\r?\n/).length > 4;
  const incluyeHasMore = isLongText(incluyeText);
  const noIncluyeHasMore = isLongText(noIncluyeText);

  return (
    <>
      <PageTransition className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-blue-50">
        {/* Toast global para acciones de contacto */}
        <ToastPortal />

        <div
          className={`fixed top-0 right-0 left-0 z-50 transition-all duration-500 ${
            scrollY > 100
              ? "border-b border-white/20 bg-white/80 shadow-lg backdrop-blur-xl"
              : "bg-transparent"
          }`}
        >
          <div className="container mx-auto px-4 py-4">
            <div className="flex items-center justify-between">
              <button
                onClick={handleNavigateBack}
                className={`group flex min-h-[44px] items-center gap-3 rounded-xl px-4 py-2 transition-all duration-300 ${
                  scrollY > 100
                    ? "bg-gray-100/80 text-gray-700 hover:bg-gray-200/80"
                    : "bg-white/90 text-gray-700 shadow-lg hover:bg-white"
                }`}
                aria-label="Volver a la página anterior"
              >
                <FiArrowLeft
                  className="h-5 w-5 transition-transform duration-300 md:group-hover:-translate-x-1"
                  aria-hidden="true"
                />
                <span className="hidden font-medium sm:block">Volver</span>
              </button>

              <div className="flex items-center gap-3">
                <div
                  className={`flex min-h-[44px] items-center gap-2 rounded-xl px-3 py-2 transition-all duration-300 ${
                    scrollY > 100
                      ? "bg-gray-100/80 text-gray-700"
                      : "bg-white/90 text-gray-700 shadow-lg"
                  } hover:scale-105 hover:shadow-md`}
                  aria-label="Destino del paquete"
                >
                  <FiMapPin
                    aria-hidden="true"
                    className="h-5 w-5 text-gray-500"
                  />
                  <span className="max-w-[10rem] truncate sm:max-w-[16rem]">
                    {paquete.destinos && paquete.destinos.length > 0
                      ? paquete.destinos.length === 1
                        ? paquete.destinos[0].ciudad ||
                          paquete.destinos[0].destino
                        : `${paquete.destinos.length} destinos`
                      : "Destino"}
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setIsLiked(!isLiked)}
                    className={`group flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl p-3 transition-all duration-300 ${
                      isLiked
                        ? "scale-110 bg-red-100/80 text-red-500"
                        : scrollY > 100
                          ? "bg-gray-100/80 text-gray-500 hover:bg-red-100/80 hover:text-red-500"
                          : "bg-white/90 text-gray-500 shadow-lg hover:bg-red-100/80 hover:text-red-500"
                    }`}
                    aria-label={
                      isLiked ? "Quitar de favoritos" : "Agregar a favoritos"
                    }
                    aria-pressed={isLiked}
                  >
                    <FiHeart
                      className={`h-5 w-5 transition-all duration-300 ${
                        isLiked
                          ? "scale-110 fill-current"
                          : "md:group-hover:scale-110"
                      }`}
                      aria-hidden="true"
                    />
                  </button>

                  <button
                    onClick={handleShare}
                    className={`group flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl p-3 transition-all duration-300 ${
                      scrollY > 100
                        ? "bg-gray-100/80 text-gray-500 hover:bg-blue-100/80 hover:text-blue-500"
                        : "bg-white/90 text-gray-500 shadow-lg hover:bg-blue-100/80 hover:text-blue-500"
                    }`}
                    aria-label="Compartir paquete"
                  >
                    <FiShare2
                      className="h-5 w-5 transition-transform duration-300 md:group-hover:scale-110"
                      aria-hidden="true"
                    />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        <main className="relative">
          <div
            className="relative flex h-[100dvh] min-h-[70svh] items-center justify-center overflow-hidden sm:min-h-[80svh] md:min-h-[100svh]"
            style={
              !isSmallScreen
                ? { transform: `translateY(${scrollY * 0.2}px)` }
                : undefined
            }
          >
            <div className="absolute inset-0">
              <ImageCarousel
                imagenes={paquete.imagenes}
                emptyStateTitle="Sin fotos del paquete"
                emptyStateDescription="Las imágenes de este paquete turístico se cargarán próximamente"
                enableSnap={true}
                disableMobileSwipe={true}
                showLoadingOverlay={false}
                onRequestFullscreen={(urls, index) => {
                  setLightboxIndex(index);
                  setLightboxOpen(true);
                }}
                onSlideChange={(i) => setLightboxIndex(i)}
              />
              {/* Overlays no bloquean clics */}
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/60 via-black/20 to-transparent"></div>
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-black/20 via-transparent to-black/40"></div>
            </div>

            <div className="relative z-10 mx-auto max-w-5xl px-4 text-center text-white">
              <div className="space-y-6 sm:space-y-7">
                <h1 className="font-volkhov text-4xl leading-[1.1] font-extrabold tracking-tight drop-shadow-[0_4px_12px_rgba(0,0,0,0.35)] sm:text-5xl md:text-6xl lg:text-7xl">
                  <span className="[text-wrap:balance] text-white">
                    {paquete.titulo}
                  </span>
                </h1>

                <p className="backdrop-blur-sm/30 mx-auto max-w-3xl text-base leading-relaxed font-medium text-blue-50/90 sm:text-xl md:text-2xl">
                  Descubre una experiencia única que combina aventura, cultura y
                  momentos inolvidables
                </p>

                <div className="flex justify-center pt-4 md:pt-6">
                  <button
                    className="group relative overflow-hidden rounded-2xl bg-gradient-to-br from-blue-600 via-indigo-600 to-purple-600 px-9 py-4 text-lg font-semibold tracking-wide text-white shadow-[0_8px_30px_-6px_rgba(37,99,235,0.55)] transition-all duration-300 hover:shadow-[0_10px_38px_-4px_rgba(99,102,241,0.65)] focus:outline-none focus-visible:ring-4 focus-visible:ring-blue-300/60 active:scale-[0.97]"
                    aria-label="Reservar aventura para este paquete turístico"
                    onClick={() => {
                      const codigo = paquete.codigo || url;
                      const currentUrl = window.location.href;
                      const msg = `Hola, me interesa el viaje "${paquete.titulo}" (código ${codigo}).\n¿Podrían compartir más detalles sobre itinerario, disponibilidad y lo que incluye?\nURL: ${currentUrl}\nGracias.`;
                      openWhatsApp(msg);
                    }}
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
                  <div className="mt-2 h-3 w-1 animate-pulse rounded-full bg-white"></div>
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

          {/* Lightbox Global para imágenes del paquete */}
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

          <div className="relative z-10 mx-auto max-w-7xl px-4 py-12">
            <div className="grid grid-cols-1 gap-8 xl:grid-cols-4">
              <div className="space-y-8 xl:col-span-3">
                <AnimatedSection animation="fadeInUp" stagger={100}>
                  <section className="rounded-2xl border border-gray-100/70 bg-white/90 p-6 shadow-xl backdrop-blur transition-all duration-300 focus-within:shadow-2xl hover:border-gray-200/80 hover:shadow-2xl md:p-7">
                    <div className="mb-4 flex items-start gap-5">
                      <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-gradient-to-br from-blue-500 to-purple-500 shadow-md">
                        <FiInfo className="h-7 w-7 text-white" />
                      </div>
                      <div className="flex-1">
                        <h2 className="font-volkhov text-2xl leading-tight font-bold text-gray-900 sm:text-3xl">
                          Información del Paquete
                        </h2>
                        <p className="text-sm text-gray-600 sm:text-base">
                          Todo lo que necesitas saber sobre tu aventura
                        </p>
                      </div>
                    </div>
                    <PackageInfo paquete={paquete} />
                  </section>
                </AnimatedSection>

                {paquete.destinos &&
                  paquete.destinos.length > 0 &&
                  paquete.destinos[0]?.destino_lat &&
                  paquete.destinos[0]?.destino_lng && (
                    <AnimatedSection animation="fadeInUp" delay={150}>
                      <section className="rounded-2xl border border-gray-100/70 bg-white/90 p-6 shadow-xl backdrop-blur transition-all duration-300 hover:border-gray-200/80 hover:shadow-2xl md:p-7">
                        <div className="mb-4 flex items-start gap-5">
                          <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-gradient-to-br from-orange-400 to-yellow-500 shadow-md">
                            <FiSun className="h-7 w-7 text-white" />
                          </div>
                          <div className="flex-1">
                            <h2 className="font-volkhov text-2xl leading-tight font-bold text-gray-900 sm:text-3xl">
                              Pronóstico del Clima
                            </h2>
                            <p className="text-sm text-gray-600 sm:text-base">
                              El tiempo en{" "}
                              {paquete.destinos[0].ciudad ||
                                paquete.destinos[0].destino}
                            </p>
                          </div>
                        </div>

                        <WeatherForecast
                          lat={paquete.destinos[0].destino_lat}
                          lon={paquete.destinos[0].destino_lng}
                          cityName={
                            paquete.destinos[0].ciudad ||
                            paquete.destinos[0].destino
                          }
                        />
                      </section>
                    </AnimatedSection>
                  )}

                <AnimatedSection animation="fadeInUp" delay={200}>
                  <section className="rounded-2xl border border-gray-100/70 bg-white/90 p-6 shadow-xl backdrop-blur transition-all duration-300 hover:border-gray-200/80 hover:shadow-2xl md:p-7">
                    <div className="mb-5 flex items-start gap-5">
                      <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-gradient-to-br from-purple-500 to-pink-500 shadow-md">
                        <FiMapPin className="h-7 w-7 text-white" />
                      </div>
                      <div className="flex-1">
                        <h2 className="font-volkhov text-2xl leading-tight font-bold text-gray-900 sm:text-3xl">
                          Ruta del Viaje
                        </h2>
                        <p className="text-sm text-gray-600 sm:text-base">
                          Explora todos los destinos de tu aventura
                        </p>
                        {paquete?.destinos && paquete.destinos.length > 1 && (
                          <div className="mt-3 rounded-lg border border-purple-100 bg-purple-50/70 px-3 py-2">
                            <span className="text-sm font-medium text-purple-700">
                              Ruta:{" "}
                              {paquete.destinos
                                .map((d) => d.ciudad || d.destino)
                                .join(" → ")}
                            </span>
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="h-64 overflow-hidden rounded-xl border border-gray-100 shadow-lg sm:h-80 md:h-96">
                      <RouteMap paquete={paquete} />
                    </div>
                  </section>
                </AnimatedSection>

                {paquete.itinerarios && paquete.itinerarios.length > 0 && (
                  <AnimatedSection animation="fadeInUp" delay={250}>
                    <section className="rounded-2xl border border-gray-100/70 bg-white/90 p-6 shadow-xl backdrop-blur transition-all duration-300 hover:border-gray-200/80 hover:shadow-2xl md:p-7">
                      <div className="mb-4 flex items-start gap-5">
                        <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-500 to-teal-500 shadow-md">
                          <FiCalendar className="h-7 w-7 text-white" />
                        </div>
                        <div className="flex-1">
                          <h2 className="font-volkhov text-2xl leading-tight font-bold text-gray-900 sm:text-3xl">
                            Itinerario Detallado
                          </h2>
                          <p className="text-sm text-gray-600 sm:text-base">
                            Tu aventura día a día, planificada con precisión
                          </p>
                        </div>
                      </div>

                      <Itinerary itinerario={paquete.itinerarios} />
                    </section>
                  </AnimatedSection>
                )}

                {paquete.hotel && (
                  <AnimatedSection animation="fadeInUp" delay={300}>
                    <section className="rounded-2xl border border-gray-100/70 bg-white/90 p-6 shadow-xl backdrop-blur transition-all duration-300 hover:border-gray-200/80 hover:shadow-2xl md:p-7">
                      <div className="mb-4 flex items-start gap-5">
                        <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-gradient-to-br from-amber-500 to-orange-500 shadow-md">
                          <FiHome className="h-7 w-7 text-white" />
                        </div>
                        <div className="flex-1">
                          <h2 className="font-volkhov text-2xl leading-tight font-bold text-gray-900 sm:text-3xl">
                            Tu Alojamiento
                          </h2>
                          <p className="text-sm text-gray-600 sm:text-base">
                            Comodidad y estilo durante tu estadía
                          </p>
                        </div>
                      </div>

                      {/* Ajuste visual: eliminar borde/sombra/redondeado para integrar con la card principal */}
                      <div className="h-[26rem] overflow-hidden sm:h-[28rem] md:h-[30rem] lg:h-[34rem] xl:h-[40rem]">
                        <HotelInfo hotel={paquete.hotel} />
                      </div>
                    </section>
                  </AnimatedSection>
                )}

                <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
                  {paquete.notas && (
                    <AnimatedSection animation="fadeInUp" delay={100}>
                      <section className="group flex h-full flex-col rounded-3xl border border-white/20 bg-white/80 p-6 shadow-xl backdrop-blur-xl transition-all duration-500 hover:shadow-2xl">
                        <div className="mb-6 flex items-center gap-4">
                          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-amber-400 to-orange-400 shadow-lg transition-transform duration-300 md:group-hover:scale-110">
                            <FiInfo className="h-6 w-6 text-white" />
                          </div>
                          <div>
                            <h3 className="font-volkhov text-xl font-bold text-gray-900 sm:text-2xl">
                              Notas Importantes
                            </h3>
                            <p className="text-sm text-gray-600">
                              Información adicional
                            </p>
                          </div>
                        </div>

                        <div className="flex-1 rounded-xl bg-gradient-to-br from-amber-50/50 to-orange-50/50 p-0 backdrop-blur-sm">
                          <ExpandableContent
                            collapsedHeight={192}
                            className="p-4"
                          >
                            <p className="text-sm leading-relaxed whitespace-pre-line text-gray-700">
                              {paquete.notas}
                            </p>
                          </ExpandableContent>
                        </div>
                      </section>
                    </AnimatedSection>
                  )}

                  {paquete.requisitos && (
                    <AnimatedSection animation="fadeInUp" delay={150}>
                      <section className="group flex h-full flex-col rounded-3xl border border-white/20 bg-white/80 p-6 shadow-xl backdrop-blur-xl transition-all duration-500 hover:shadow-2xl">
                        <div className="mb-6 flex items-center gap-4">
                          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-blue-500 to-indigo-500 shadow-lg transition-transform duration-300 md:group-hover:scale-110">
                            <FiCheckSquare className="h-6 w-6 text-white" />
                          </div>
                          <div>
                            <h3 className="font-volkhov text-xl font-bold text-gray-900 sm:text-2xl">
                              Requisitos
                            </h3>
                            <p className="text-sm text-gray-600">
                              Lo que necesitas
                            </p>
                          </div>
                        </div>

                        <div className="rounded-xl bg-gradient-to-br from-blue-50/50 to-indigo-50/50 p-4 backdrop-blur-sm">
                          <Requirements requisitos={paquete.requisitos} />
                        </div>
                      </section>
                    </AnimatedSection>
                  )}

                  {paquete.incluye && (
                    <AnimatedSection animation="fadeInUp" delay={200}>
                      <section className="group rounded-3xl border border-white/20 bg-white/80 p-6 shadow-xl backdrop-blur-xl transition-all duration-500 hover:shadow-2xl">
                        <div className="mb-6 flex items-center gap-4">
                          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-500 to-green-500 shadow-lg transition-transform duration-300 md:group-hover:scale-110">
                            <FiCheckSquare className="h-6 w-6 text-white" />
                          </div>
                          <div>
                            <h3 className="font-volkhov text-xl font-bold text-gray-900 sm:text-2xl">
                              ¿Qué Incluye?
                            </h3>
                            <p className="text-sm text-gray-600">
                              Servicios contemplados
                            </p>
                          </div>
                        </div>

                        <div className="flex-1 rounded-xl bg-gradient-to-br from-emerald-50/50 to-green-50/50 p-0 backdrop-blur-sm">
                          <ExpandableContent
                            collapsedHeight={192}
                            className="p-4"
                          >
                            <p className="text-sm leading-relaxed whitespace-pre-line text-gray-700">
                              {incluyeText}
                            </p>
                          </ExpandableContent>
                        </div>
                      </section>
                    </AnimatedSection>
                  )}

                  {paquete.no_incluye && (
                    <AnimatedSection animation="fadeInUp" delay={250}>
                      <section className="group flex h-full flex-col rounded-3xl border border-white/20 bg-white/80 p-6 shadow-xl backdrop-blur-xl transition-all duration-500 hover:shadow-2xl">
                        <div className="mb-6 flex items-center gap-4">
                          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-gray-500 to-slate-500 shadow-lg transition-transform duration-300 md:group-hover:scale-110">
                            <FiX className="h-6 w-6 text-white" />
                          </div>
                          <div>
                            <h3 className="font-volkhov text-xl font-bold text-gray-900 sm:text-2xl">
                              No Incluye
                            </h3>
                            <p className="text-sm text-gray-600">
                              Gastos adicionales
                            </p>
                          </div>
                        </div>

                        <div className="flex-1 rounded-xl bg-gradient-to-br from-gray-50/50 to-slate-50/50 p-0 backdrop-blur-sm">
                          <ExpandableContent
                            collapsedHeight={192}
                            className="p-4"
                          >
                            <p className="text-sm leading-relaxed whitespace-pre-line text-gray-700">
                              {noIncluyeText}
                            </p>
                          </ExpandableContent>
                        </div>
                      </section>
                    </AnimatedSection>
                  )}
                </div>
              </div>

              <aside className="xl:col-span-1">
                <div className="sticky top-24 space-y-6 lg:space-y-7">
                  <AnimatedSection animation="fadeInUp" delay={150}>
                    <div className="group relative rounded-2xl bg-gradient-to-br from-blue-200 via-purple-200 to-emerald-200 p-[2px] shadow-[0_8px_28px_-6px_rgba(59,130,246,0.25)] transition-all duration-500 hover:shadow-[0_10px_36px_-4px_rgba(99,102,241,0.32)]">
                      <div className="h-full w-full rounded-2xl border border-white/40 bg-white/95 p-5 backdrop-blur lg:p-6 xl:p-7">
                        <div className="mb-6 max-w-full space-y-4 overflow-x-hidden text-center">
                          {paquete.descuento &&
                          parseFloat(paquete.descuento) > 0 ? (
                            <>
                              <div className="inline-flex max-w-full animate-[fadeIn_0.6s_ease] flex-wrap items-baseline justify-center gap-x-2">
                                <span className="text-base leading-snug font-medium tracking-wide text-gray-400/80 line-through sm:text-lg">
                                  {precioOriginalFormatted}
                                </span>
                                {precioOriginalFormatted && (
                                  <span className="text-[11px] font-medium tracking-wider text-gray-500 uppercase sm:text-xs">
                                    ({moneda})
                                  </span>
                                )}
                              </div>

                              <div className="inline-flex max-w-full flex-wrap items-baseline justify-center gap-x-2 gap-y-1 px-2">
                                <span
                                  className="inline-block bg-gradient-to-r from-emerald-600 via-green-500 to-teal-500 bg-clip-text text-3xl leading-none font-extrabold text-transparent drop-shadow-[0_3px_8px_rgba(16,185,129,0.35)] sm:text-4xl lg:text-[2.5rem] xl:text-[2.75rem]"
                                  style={{
                                    whiteSpace: "nowrap",
                                    display: "inline-block",
                                  }}
                                >
                                  {precioTotalFormatted}
                                </span>
                                {precioTotalFormatted && (
                                  <span className="text-sm font-semibold tracking-wide text-emerald-700">
                                    {moneda}
                                  </span>
                                )}
                              </div>
                              <span className="block text-sm text-gray-500">
                                {personasValidas && precioPorPersonaFormatted
                                  ? `${precioPorPersonaFormatted} por persona (para ${personasValue} ${personasValue > 1 ? "viajeros" : "viajero"})`
                                  : "Precio total del paquete"}
                              </span>
                              <div className="inline-flex items-center rounded-full bg-gradient-to-r from-rose-500 via-red-500 to-pink-500 px-3 py-1.5 text-[11px] font-semibold tracking-wide text-white shadow-md">
                                <FiAward className="mr-1.5 h-4 w-4 animate-pulse" />
                                Ahorras{" "}
                                {formatPrecio(paquete.descuento, moneda)}{" "}
                                <span className="ml-1">({moneda})</span>
                              </div>
                            </>
                          ) : (
                            <>
                              <div className="inline-flex max-w-full flex-wrap items-baseline justify-center gap-x-2 gap-y-1 px-2">
                                <span
                                  className="inline-block bg-gradient-to-r from-blue-600 via-indigo-600 to-fuchsia-600 bg-clip-text text-3xl leading-none font-extrabold text-transparent drop-shadow-[0_3px_8px_rgba(79,70,229,0.35)] sm:text-4xl lg:text-[2.5rem] xl:text-[2.75rem]"
                                  style={{
                                    whiteSpace: "nowrap",
                                    display: "inline-block",
                                  }}
                                >
                                  {precioTotalFormatted}
                                </span>
                                {precioTotalFormatted && (
                                  <span className="text-sm font-semibold tracking-wide text-blue-700">
                                    {moneda}
                                  </span>
                                )}
                              </div>
                              <span className="block text-sm text-gray-500">
                                {personasValidas && precioPorPersonaFormatted
                                  ? `${precioPorPersonaFormatted} por persona (para ${personasValue} ${personasValue > 1 ? "viajeros" : "viajero"})`
                                  : "Precio total del paquete"}
                              </span>
                            </>
                          )}
                          <p className="mx-auto max-w-[22rem] px-3 text-[11px] leading-relaxed font-medium text-gray-500/90">
                            Tarifas sujetas a cambios por disponibilidad y
                            temporada
                          </p>
                        </div>

                        {paquete.anticipo &&
                          parseFloat(paquete.anticipo) > 0 && (
                            <div className="mb-6 flex flex-wrap items-center gap-4 rounded-xl border border-blue-100/80 bg-gradient-to-r from-blue-50/90 via-indigo-50/80 to-sky-50/90 p-3.5 shadow-inner">
                              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-md ring-4 ring-white/40">
                                <FiDollarSign className="h-7 w-7 drop-shadow" />
                              </div>
                              <div className="flex-1">
                                <div className="flex flex-wrap items-center gap-x-2 gap-y-1 leading-tight">
                                  <h3 className="text-[13px] font-bold tracking-wide text-blue-900">
                                    Anticipo requerido
                                  </h3>
                                  <span className="text-sm font-semibold text-blue-700">
                                    {formatPrecio(paquete.anticipo, moneda)}
                                  </span>
                                  <span className="text-[11px] font-semibold text-blue-700">
                                    {moneda}
                                  </span>
                                </div>
                                <p className="mt-0.5 text-[11px] font-medium text-blue-600">
                                  Asegura tu lugar hoy
                                </p>
                              </div>
                            </div>
                          )}

                        {(hasPrecioVuelo || hasPrecioHospedaje) && (
                          <div className="mb-6 rounded-xl border border-gray-100 bg-gradient-to-br from-gray-50/70 via-white/40 to-gray-100/60 p-4 shadow-inner">
                            <h4 className="mb-3 flex items-center gap-2 text-xs font-semibold tracking-wide text-gray-700 uppercase">
                              <FiDollarSign className="h-4 w-4 text-gray-500" />
                              Desglose de precios
                            </h4>
                            <ul className="space-y-1.5 text-[13px] text-gray-600">
                              {hasPrecioVuelo && (
                                <li className="group/item flex items-center justify-between">
                                  <span className="flex items-center gap-1">
                                    <span className="h-1.5 w-1.5 rounded-full bg-blue-500/80 transition-transform group-hover/item:scale-110" />
                                    Vuelo
                                  </span>
                                  <span className="flex items-baseline gap-1 font-medium text-gray-900">
                                    {precioVueloFormatted}
                                    <span className="text-[10px] font-semibold text-gray-500">
                                      {moneda}
                                    </span>
                                  </span>
                                </li>
                              )}
                              {hasPrecioHospedaje && (
                                <li className="group/item flex items-center justify-between">
                                  <span className="flex items-center gap-1">
                                    <span className="h-1.5 w-1.5 rounded-full bg-purple-500/80 transition-transform group-hover/item:scale-110" />
                                    Hospedaje
                                  </span>
                                  <span className="flex items-baseline gap-1 font-medium text-gray-900">
                                    {precioHospedajeFormatted}
                                    <span className="text-[10px] font-semibold text-gray-500">
                                      {moneda}
                                    </span>
                                  </span>
                                </li>
                              )}
                              <li className="mt-1 flex items-center justify-between border-t border-gray-200 pt-2">
                                <span className="font-semibold tracking-wide text-gray-800">
                                  Total
                                </span>
                                <span className="flex items-baseline gap-1 font-bold text-blue-600">
                                  {precioTotalFormatted}
                                  <span className="text-[10px] font-bold text-blue-600">
                                    {moneda}
                                  </span>
                                </span>
                              </li>
                            </ul>
                          </div>
                        )}

                        <button
                          className="relative mb-5 w-full overflow-hidden rounded-xl bg-gradient-to-r from-blue-600 via-indigo-600 to-violet-600 px-5 py-3.5 font-semibold text-white shadow-[0_6px_20px_-4px_rgba(79,70,229,0.55)] transition-all duration-300 hover:scale-[1.015] hover:from-blue-700 hover:via-indigo-700 hover:to-violet-700 hover:shadow-[0_10px_28px_-4px_rgba(99,102,241,0.55)] focus:outline-none focus-visible:ring-4 focus-visible:ring-indigo-300/50 active:scale-[0.98]"
                          aria-label="Reservar aventura para este paquete turístico"
                          onClick={() => {
                            const codigo = paquete.codigo || url;
                            const currentUrl = window.location.href;
                            const msg = `Hola, me interesa el viaje "${paquete.titulo}" (código ${codigo}).\n¿Podrían compartir más detalles sobre itinerario, disponibilidad y lo que incluye?\nURL: ${currentUrl}\nGracias.`;
                            openWhatsApp(msg);
                          }}
                        >
                          <span className="absolute inset-0 bg-gradient-to-r from-white/20 via-transparent to-white/10 opacity-0 transition-opacity duration-500 group-hover:opacity-100" />
                          <span className="relative z-10 flex items-center justify-center gap-2 text-base">
                            <FiCalendar
                              className="h-5 w-5"
                              aria-hidden="true"
                            />
                            Reservar Aventura
                          </span>
                        </button>

                        <div className="grid grid-cols-2 gap-2">
                          <a
                            href={getPhoneHref()}
                            onClick={onPhoneClick}
                            className="flex h-11 min-h-[44px] items-center justify-center gap-2 rounded-lg border border-green-200 bg-green-50 text-green-700 transition-all duration-200 hover:bg-green-100"
                            aria-label="Llamar para más información"
                          >
                            <FiPhone className="h-5 w-5" aria-hidden="true" />
                            <span className="text-sm font-medium">Llamar</span>
                          </a>
                          <button
                            onClick={() => {
                              const codigo = paquete.codigo || url;
                              const currentUrl = window.location.href;
                              const msg = `Hola, me interesa el viaje "${paquete.titulo}" (código ${codigo}).\n¿Podrían compartir más detalles sobre itinerario, disponibilidad y lo que incluye?\nURL: ${currentUrl}\nGracias.`;
                              openWhatsApp(msg);
                            }}
                            className="flex h-11 min-h-[44px] items-center justify-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 text-emerald-700 transition-all duration-200 hover:bg-emerald-100"
                            aria-label="Contactar por WhatsApp"
                          >
                            <FaWhatsapp
                              className="h-5 w-5"
                              aria-hidden="true"
                            />
                            <span className="text-sm font-medium">
                              WhatsApp
                            </span>
                          </button>
                        </div>
                      </div>
                      {/* inner white card */}
                    </div>
                    {/* gradient border wrapper */}
                  </AnimatedSection>
                </div>
              </aside>
            </div>
          </div>
        </main>

        {/* Divisor suave */}
        <div className="mx-auto max-w-7xl px-4">
          <div className="h-px bg-gradient-to-r from-transparent via-blue-200/60 to-transparent" />
        </div>

        {/* Espacio para no chocar con CTA móvil fijo */}
        <div className="h-20 sm:hidden" />

        {/* Más paquetes recomendados */}
        <RecommendedPackages currentCodigoUrl={url} currentId={paquete?.id} />

        {/* Trust bar (confianza) */}
        <TrustBar />

        {/* Footer del sitio (mismo del Home) */}
        <Footer
          contactInfo={contactInfo}
          contactLoading={contactLoading}
          currentYear={new Date().getFullYear()}
        />

        {/* CTA pegajosa en móviles eliminada por preferencia de diseño */}
      </PageTransition>
    </>
  );
}

export default PackageViewPage;
