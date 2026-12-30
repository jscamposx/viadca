import { memo, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { indiceActual, scrollDe } from "@/app/rastro";
import { ROUTES } from "@/app/routes";
import { usePackage } from "@/features/package/hooks/usePackage";
import {
  Itinerary,
  PackageHero,
  PackageInfo,
  PackageTopBar,
  Requirements,
  RouteMapDeferred,
  HotelInfo,
} from "@/features/package/components";
import { RecommendedPackages } from "@/features/package/components";
import WeatherForecast from "@/features/package/components/WeatherForecast";
import type { PaqueteDetallado } from "@/features/package/packageTypes";
import type { Contacto } from "@/shared/api/contactoPorDefecto";
import type { ConfigSEO } from "@/shared/hooks/useSEO";
import { useContactActions } from "@/shared/hooks/useContactActions";
import { useContactInfo } from "@/shared/hooks/useContactInfo";
import MontajeEscalonado from "@/shared/components/MontajeEscalonado";
import { AnimatedSection } from "@/shared/hooks/useScrollAnimations";
import BackLink from "@/app/layout/BackLink";
import Footer from "@/app/layout/Footer";
import TrustBar from "@/shared/components/ui/TrustBar";
import ExpandableContent from "@/shared/components/ui/ExpandableContent";
import {
  FiMapPin,
  FiCalendar,
  FiSun,
  FiCheckSquare,
  FiHome,
  FiX,
  FiInfo,
  FiDollarSign,
  FiPhone,
  FiShield,
  FiAward,
} from "react-icons/fi";
import { FaWhatsapp } from "react-icons/fa";
import { formatPrecio, sanitizeMoneda } from "@/shared/utils/priceUtils";
import { useSEO } from "@/shared/hooks/useSEO";
import { SITE_ORIGIN } from "@/shared/siteOrigin";
import {
  generateSEOTitle,
  generateSEODescription,
  generatePackageKeywords,
  generatePackageJsonLd,
  generatePackageOG,
  generatePackageTwitter,
  generateOGExtras,
} from "@/shared/utils/seoUtils";

// LoadingSpinner removido: el skeleton es el \"único\" loading visual

function ErrorMessage({
  message,
  onRetry,
}: {
  message?: string;
  onRetry?: () => void;
}) {
  return (
    <div
      role="alert"
      className="relative flex min-h-dvh items-center justify-center overflow-hidden bg-window p-4 sm:p-6"
    >
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute -top-40 -right-40 h-80 w-80 rounded-full bg-destructive-bg blur-3xl"></div>
        <div className="absolute -bottom-40 -left-40 h-80 w-80 rounded-full bg-accent-bg blur-3xl"></div>
      </div>

      <div className="relative z-10 w-full max-w-lg rounded-card border border-border-subtle bg-card p-8 text-center">
        <div className="relative mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-card bg-destructive/10">
          <svg
            aria-hidden="true"
            xmlns="http://www.w3.org/2000/svg"
            className="relative z-10 h-10 w-10 text-destructive"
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

        <h3 className="mb-4 text-2xl font-bold text-fg">
          ¡Ups! Algo salió mal
        </h3>

        <p className="mb-8 text-base leading-relaxed text-muted">{message}</p>

        <button
          onClick={onRetry}
          className="w-full rounded-card bg-destructive-bg px-6 py-3 font-semibold text-white transition-all duration-300 hover:scale-[1.02]"
        >
          Intentar de nuevo
        </button>

        <div className="mt-6">
          <BackLink respaldo={ROUTES.packages} />
        </div>
      </div>
    </div>
  );
}

function NotFoundMessage() {
  return (
    <div
      role="alert"
      className="relative flex min-h-dvh items-center justify-center overflow-hidden bg-window p-4 sm:p-6"
    >
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute -top-40 -right-40 h-80 w-80 rounded-full bg-fg blur-3xl"></div>
        <div className="absolute -bottom-40 -left-40 h-80 w-80 rounded-full bg-accent-bg blur-3xl"></div>
      </div>

      <div className="relative z-10 w-full max-w-lg rounded-card border border-border-subtle bg-card p-8 text-center">
        <div className="relative mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-card bg-window">
          <svg
            aria-hidden="true"
            xmlns="http://www.w3.org/2000/svg"
            className="relative z-10 h-10 w-10 text-muted"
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

        <h3 className="mb-4 text-2xl font-bold text-fg">Viaje no encontrado</h3>

        <p className="mb-8 text-base leading-relaxed text-muted">
          Lo sentimos, no pudimos encontrar el viaje que buscas. Puede que haya
          sido movido o ya no esté disponible.
        </p>

        <Link
          to={ROUTES.packages}
          className="block w-full rounded-card bg-fg px-6 py-3 font-semibold text-window transition-all duration-300 hover:scale-[1.02]"
        >
          Explorar otros viajes
        </Link>

        <div className="mt-6 empty:hidden">
          <BackLink />
        </div>
      </div>
    </div>
  );
}

function InactivePackageMessage() {
  return (
    <div
      role="alert"
      className="relative flex min-h-dvh items-center justify-center overflow-hidden bg-window p-4 sm:p-6"
    >
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute -top-40 -right-40 h-80 w-80 rounded-full bg-warning-bg blur-3xl"></div>
        <div className="absolute -bottom-40 -left-40 h-80 w-80 rounded-full bg-warning-bg blur-3xl"></div>
      </div>

      <div className="relative z-10 w-full max-w-lg rounded-card border border-border-subtle bg-card p-8 text-center">
        <div className="relative mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-card bg-warning/10">
          <FiInfo
            className="relative z-10 h-10 w-10 text-warning"
            aria-hidden="true"
          />
        </div>

        <h3 className="mb-4 text-2xl font-bold text-fg">
          Viaje no disponible públicamente
        </h3>

        <p className="mb-8 text-base leading-relaxed text-muted">
          Este viaje fue desactivado por el administrador y no está visible en
          la vista pública.
        </p>

        <BackLink
          respaldo={ROUTES.packages}
          className="flex w-full justify-center rounded-card bg-accent-bg px-6 py-3 font-semibold text-white transition-all duration-300 hover:scale-[1.02]"
        />
      </div>
    </div>
  );
}

function AccessDeniedMessage() {
  return (
    <div
      role="alert"
      className="relative flex min-h-dvh items-center justify-center overflow-hidden bg-window p-4 sm:p-6"
    >
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute -top-40 -right-40 h-80 w-80 rounded-full bg-destructive-bg blur-3xl"></div>
        <div className="absolute -bottom-40 -left-40 h-80 w-80 rounded-full bg-accent-bg blur-3xl"></div>
      </div>

      <div className="relative z-10 w-full max-w-lg rounded-card border border-destructive/25 bg-card p-8 text-center">
        {/* Icono de acceso denegado */}
        <div className="relative mx-auto mb-6 flex h-24 w-24 items-center justify-center rounded-full bg-destructive/10">
          <div className="absolute inset-0 animate-ping rounded-full bg-destructive-bg/10"></div>
          <FiShield
            className="relative z-10 h-12 w-12 text-destructive"
            aria-hidden="true"
          />
        </div>

        {/* Título */}
        <h3 className="mb-4 text-3xl font-bold text-fg">⛔ Acceso Denegado</h3>

        {/* Mensaje principal */}
        <div className="mb-6 rounded-card border border-destructive/25 bg-destructive/10 p-4">
          <p className="mb-2 text-base font-semibold text-destructive">
            No tienes permiso para ver este viaje
          </p>
          <p className="text-sm leading-relaxed text-destructive">
            Este es un viaje <strong>privado exclusivo</strong> y solo está
            disponible para usuarios autorizados específicos.
          </p>
        </div>

        {/* Información adicional */}
        <p className="mb-6 text-sm leading-relaxed text-muted">
          Si crees que deberías tener acceso a este contenido, por favor
          contacta con un administrador del sistema.
        </p>

        {/* Botones de acción */}
        <div className="flex flex-col gap-3">
          <Link
            to={ROUTES.home}
            className="block w-full rounded-card bg-accent-bg px-6 py-3 text-center font-semibold text-white transition-all duration-300 hover:scale-[1.02]"
          >
            🏠 Ir al Inicio
          </Link>

          <Link
            to={ROUTES.packages}
            className="block w-full rounded-card bg-accent-bg px-6 py-3 text-center font-semibold text-white transition-all duration-300 hover:scale-[1.02]"
          >
            ✈️ Ver Viajes Disponibles
          </Link>

          <BackLink className="flex w-full justify-center rounded-card bg-divider px-6 py-3 font-medium text-fg" />
        </div>
      </div>
    </div>
  );
}

type FichaProps = {
  paquete: PaqueteDetallado;
  url: string | undefined;
  tanda: number;
  isLiked: boolean;
  setIsLiked: (isLiked: boolean) => void;
  contactInfo: Contacto;
  contactLoading: boolean;
};

/**
 * Todo lo que se ve de un paquete.
 *
 * Con `memo` y sin leer aquí la dirección, que cambia al abrir una foto y al pasar
 * a la siguiente: en la página, cada foto volvía a calcular todas las secciones.
 */
const Ficha = memo(function Ficha({
  paquete,
  url,
  tanda,
  isLiked,
  setIsLiked,
  contactInfo,
  contactLoading,
}: FichaProps) {
  const { openWhatsApp, getPhoneHref, onPhoneClick, ToastPortal, showToast } =
    useContactActions();

  const isMobile = () => {
    // `userAgentData` es Chromium y aun no esta en los tipos del DOM.
    const ua = navigator as Navigator & {
      userAgentData?: { mobile?: boolean };
    };
    if (ua.userAgentData?.mobile) {
      return true;
    }
    return /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(
      navigator.userAgent,
    );
  };

  const handleShare = async () => {
    const shareData = {
      title: paquete.titulo ?? "Viadca Viajes",
      text: `¡Echa un vistazo a este increíble paquete de viaje: ${paquete.titulo}!`,
      url: window.location.href,
    };

    if (isMobile() && navigator.share) {
      try {
        await navigator.share(shareData);
      } catch (err) {
        if ((err as Error)?.name !== "AbortError") {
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
      } catch {
        // Fallback con input temporal
        try {
          const tmp = document.createElement("input");
          tmp.value = urlText;
          document.body.appendChild(tmp);
          tmp.select();
          document.execCommand("copy");
          document.body.removeChild(tmp);
          copied = true;
        } catch {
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

  // Moneda y precios
  const moneda = sanitizeMoneda(paquete?.moneda);
  const precioTotalFormatted = formatPrecio(paquete?.precio_total, moneda);
  const precioOriginalFormatted = formatPrecio(
    (parseFloat(String(paquete?.precio_total ?? "")) || 0) +
      (parseFloat(String(paquete?.descuento ?? "")) || 0),
    moneda,
  );
  const personasValue = parseInt(String(paquete?.personas ?? ""), 10);
  const personasValidas = !isNaN(personasValue) && personasValue > 0;
  const precioPorPersonaFormatted =
    personasValidas && paquete?.precio_total
      ? formatPrecio(
          (parseFloat(String(paquete?.precio_total ?? "")) || 0) /
            personasValue,
          moneda,
        )
      : null;

  // Desglose opcional: vuelo / hospedaje (nuevos campos del backend)
  const hasPrecioVuelo =
    paquete?.precio_vuelo != null &&
    parseFloat(String(paquete.precio_vuelo)) > 0;
  const hasPrecioHospedaje =
    paquete?.precio_hospedaje != null &&
    parseFloat(String(paquete.precio_hospedaje)) > 0;
  const precioVueloFormatted = hasPrecioVuelo
    ? formatPrecio(paquete.precio_vuelo, moneda)
    : null;
  const precioHospedajeFormatted = hasPrecioHospedaje
    ? formatPrecio(paquete.precio_hospedaje, moneda)
    : null;

  const reservar = () => {
    const codigo = paquete.codigoUrl || url;
    const currentUrl = window.location.href;
    openWhatsApp(
      `Hola, me interesa el viaje "${paquete.titulo}" (código ${codigo}).\n¿Podrían compartir más detalles sobre itinerario, disponibilidad y lo que incluye?\nURL: ${currentUrl}\nGracias.`,
    );
  };

  // Preparar textos y detección de “contenido largo” para acordeones en móvil
  const incluyeText = (paquete?.incluye || "").toString().trim();
  const noIncluyeText = (paquete?.no_incluye || "").toString().trim();

  return (
    <>
      <div className="min-h-dvh bg-window">
        {/* Toast global para acciones de contacto */}
        <ToastPortal />

        <PackageTopBar
          paquete={paquete}
          isLiked={isLiked}
          onFavorito={() => setIsLiked(!isLiked)}
          onCompartir={handleShare}
        />

        <MontajeEscalonado tanda={tanda}>
          <main id="main-content" className="relative">
            <PackageHero paquete={paquete} onReservar={reservar} />

            <div className="relative z-10 mx-auto max-w-7xl px-4 py-12">
              <div className="grid grid-cols-1 gap-8 xl:grid-cols-4">
                <MontajeEscalonado tanda={tanda}>
                  <div className="space-y-8 xl:col-span-3">
                    <MontajeEscalonado tanda={tanda}>
                      <AnimatedSection animation="fadeInUp" stagger={100}>
                        <section className="focus-within: rounded-card border border-border-subtle/70 bg-card p-6 backdrop-blur transition-all duration-300 hover:border-border-subtle/80 md:p-7">
                          <div className="mb-4 flex items-start gap-5">
                            <div className="flex h-14 w-14 items-center justify-center rounded-card bg-accent-bg">
                              <FiInfo className="h-7 w-7 text-white" />
                            </div>
                            <div className="flex-1">
                              <h2 className="text-2xl leading-tight font-bold text-fg sm:text-3xl">
                                Información del Paquete
                              </h2>
                              <p className="text-sm text-muted sm:text-base">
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
                            <section className="rounded-card border border-border-subtle/70 bg-card p-6 backdrop-blur transition-all duration-300 hover:border-border-subtle/80 md:p-7">
                              <div className="mb-4 flex items-start gap-5">
                                <div className="flex h-14 w-14 items-center justify-center rounded-card bg-warning-bg">
                                  <FiSun className="h-7 w-7 text-warning-fg" />
                                </div>
                                <div className="flex-1">
                                  <h2 className="text-2xl leading-tight font-bold text-fg sm:text-3xl">
                                    Pronóstico del Clima
                                  </h2>
                                  <p className="text-sm text-muted sm:text-base">
                                    El tiempo en{" "}
                                    {paquete.destinos[0].ciudad ||
                                      paquete.destinos[0].destino}
                                  </p>
                                </div>
                              </div>

                              <WeatherForecast
                                lat={paquete.destinos[0].destino_lat}
                                lon={paquete.destinos[0].destino_lng}
                              />
                            </section>
                          </AnimatedSection>
                        )}

                      <AnimatedSection animation="fadeInUp" delay={200}>
                        <section className="rounded-card border border-border-subtle/70 bg-card p-6 backdrop-blur transition-all duration-300 hover:border-border-subtle/80 md:p-7">
                          <div className="mb-5 flex items-start gap-5">
                            <div className="flex h-14 w-14 items-center justify-center rounded-card bg-accent-bg">
                              <FiMapPin className="h-7 w-7 text-white" />
                            </div>
                            <div className="flex-1">
                              <h2 className="text-2xl leading-tight font-bold text-fg sm:text-3xl">
                                Ruta del Viaje
                              </h2>
                              <p className="text-sm text-muted sm:text-base">
                                Explora todos los destinos de tu aventura
                              </p>
                              {paquete?.destinos &&
                                paquete.destinos.length > 1 && (
                                  <div className="mt-3 rounded-control border border-accent/25 bg-accent/10 px-3 py-2">
                                    <span className="text-sm font-medium text-accent">
                                      Ruta:{" "}
                                      {paquete.destinos
                                        .map((d) => d.ciudad || d.destino)
                                        .join(" → ")}
                                    </span>
                                  </div>
                                )}
                            </div>
                          </div>

                          <div className="h-64 overflow-hidden rounded-card border border-border-subtle sm:h-80 md:h-96">
                            <RouteMapDeferred paquete={paquete} />
                          </div>
                        </section>
                      </AnimatedSection>

                      {paquete.itinerarios &&
                        paquete.itinerarios.length > 0 && (
                          <AnimatedSection animation="fadeInUp" delay={250}>
                            <section className="rounded-card border border-border-subtle/70 bg-card p-6 backdrop-blur transition-all duration-300 hover:border-border-subtle/80 md:p-7">
                              <div className="mb-4 flex items-start gap-5">
                                <div className="flex h-14 w-14 items-center justify-center rounded-card bg-success-bg">
                                  <FiCalendar className="h-7 w-7 text-success-fg" />
                                </div>
                                <div className="flex-1">
                                  <h2 className="text-2xl leading-tight font-bold text-fg sm:text-3xl">
                                    Itinerario Detallado
                                  </h2>
                                  <p className="text-sm text-muted sm:text-base">
                                    Tu aventura día a día, planificada con
                                    precisión
                                  </p>
                                </div>
                              </div>

                              <Itinerary itinerario={paquete.itinerarios} />
                            </section>
                          </AnimatedSection>
                        )}

                      {paquete.hotel && (
                        <AnimatedSection animation="fadeInUp" delay={300}>
                          <section className="rounded-card border border-border-subtle/70 bg-card p-6 backdrop-blur transition-all duration-300 hover:border-border-subtle/80 md:p-7">
                            <div className="mb-4 flex items-start gap-5">
                              <div className="flex h-14 w-14 items-center justify-center rounded-card bg-warning-bg">
                                <FiHome className="h-7 w-7 text-warning-fg" />
                              </div>
                              <div className="flex-1">
                                <h2 className="text-2xl leading-tight font-bold text-fg sm:text-3xl">
                                  Tu Alojamiento
                                </h2>
                                <p className="text-sm text-muted sm:text-base">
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
                            <section className="group flex h-full flex-col rounded-card border border-border-subtle bg-card p-6 transition-all duration-500">
                              <div className="mb-6 flex items-center gap-4">
                                <div className="flex h-12 w-12 items-center justify-center rounded-card bg-warning-bg transition-transform duration-300 md:group-hover:scale-110">
                                  <FiInfo className="h-6 w-6 text-warning-fg" />
                                </div>
                                <div>
                                  <h3 className="text-xl font-bold text-fg sm:text-2xl">
                                    Notas Importantes
                                  </h3>
                                  <p className="text-sm text-muted">
                                    Información adicional
                                  </p>
                                </div>
                              </div>

                              <div className="flex-1 rounded-card bg-warning/10 p-0 backdrop-blur-sm">
                                <ExpandableContent
                                  nombre="notas"
                                  collapsedHeight={192}
                                  className="p-4"
                                >
                                  <p className="text-sm leading-relaxed whitespace-pre-line text-fg">
                                    {paquete.notas}
                                  </p>
                                </ExpandableContent>
                              </div>
                            </section>
                          </AnimatedSection>
                        )}

                        {paquete.requisitos && (
                          <AnimatedSection animation="fadeInUp" delay={150}>
                            <section className="group flex h-full flex-col rounded-card border border-border-subtle bg-card p-6 transition-all duration-500">
                              <div className="mb-6 flex items-center gap-4">
                                <div className="flex h-12 w-12 items-center justify-center rounded-card bg-accent-bg transition-transform duration-300 md:group-hover:scale-110">
                                  <FiCheckSquare className="h-6 w-6 text-white" />
                                </div>
                                <div>
                                  <h3 className="text-xl font-bold text-fg sm:text-2xl">
                                    Requisitos
                                  </h3>
                                  <p className="text-sm text-muted">
                                    Lo que necesitas
                                  </p>
                                </div>
                              </div>

                              <div className="rounded-card bg-accent/10 p-4 backdrop-blur-sm">
                                <Requirements requisitos={paquete.requisitos} />
                              </div>
                            </section>
                          </AnimatedSection>
                        )}

                        {paquete.incluye && (
                          <AnimatedSection animation="fadeInUp" delay={200}>
                            <section className="group rounded-card border border-border-subtle bg-card p-6 transition-all duration-500">
                              <div className="mb-6 flex items-center gap-4">
                                <div className="flex h-12 w-12 items-center justify-center rounded-card bg-success-bg transition-transform duration-300 md:group-hover:scale-110">
                                  <FiCheckSquare className="h-6 w-6 text-success-fg" />
                                </div>
                                <div>
                                  <h3 className="text-xl font-bold text-fg sm:text-2xl">
                                    ¿Qué Incluye?
                                  </h3>
                                  <p className="text-sm text-muted">
                                    Servicios contemplados
                                  </p>
                                </div>
                              </div>

                              <div className="flex-1 rounded-card bg-success/10 p-0 backdrop-blur-sm">
                                <ExpandableContent
                                  nombre="incluye"
                                  collapsedHeight={192}
                                  className="p-4"
                                >
                                  <p className="text-sm leading-relaxed whitespace-pre-line text-fg">
                                    {incluyeText}
                                  </p>
                                </ExpandableContent>
                              </div>
                            </section>
                          </AnimatedSection>
                        )}

                        {paquete.no_incluye && (
                          <AnimatedSection animation="fadeInUp" delay={250}>
                            <section className="group flex h-full flex-col rounded-card border border-border-subtle bg-card p-6 transition-all duration-500">
                              <div className="mb-6 flex items-center gap-4">
                                <div className="flex h-12 w-12 items-center justify-center rounded-card bg-fg transition-transform duration-300 md:group-hover:scale-110">
                                  <FiX className="h-6 w-6 text-window" />
                                </div>
                                <div>
                                  <h3 className="text-xl font-bold text-fg sm:text-2xl">
                                    No Incluye
                                  </h3>
                                  <p className="text-sm text-muted">
                                    Gastos adicionales
                                  </p>
                                </div>
                              </div>

                              <div className="flex-1 rounded-card bg-window p-0 backdrop-blur-sm">
                                <ExpandableContent
                                  nombre="no-incluye"
                                  collapsedHeight={192}
                                  className="p-4"
                                >
                                  <p className="text-sm leading-relaxed whitespace-pre-line text-fg">
                                    {noIncluyeText}
                                  </p>
                                </ExpandableContent>
                              </div>
                            </section>
                          </AnimatedSection>
                        )}
                      </div>
                    </MontajeEscalonado>
                  </div>

                  <aside className="xl:col-span-1">
                    <div className="sticky top-24 space-y-6 lg:space-y-7">
                      <AnimatedSection animation="fadeInUp" delay={150}>
                        <div className="group relative rounded-card bg-accent/10 p-[2px] transition-all duration-500">
                          <div className="h-full w-full rounded-card border border-border-subtle bg-card p-5 backdrop-blur lg:p-6 xl:p-7">
                            {/* Desde `xl` esta tarjeta es una columna de unos 225 px: el
                                precio baja de cuerpo porque con más se corta. */}
                            <div className="mb-6 max-w-full space-y-4 overflow-x-hidden text-center">
                              {paquete.descuento &&
                              parseFloat(String(paquete.descuento)) > 0 ? (
                                <>
                                  <div className="inline-flex max-w-full animate-[fadeIn_0.6s_ease] flex-wrap items-baseline justify-center gap-x-2">
                                    <span className="text-base leading-snug font-medium tracking-wide text-muted/80 line-through sm:text-lg">
                                      {precioOriginalFormatted}
                                    </span>
                                    {precioOriginalFormatted && (
                                      <span className="text-[11px] font-medium tracking-wider text-muted uppercase sm:text-xs">
                                        ({moneda})
                                      </span>
                                    )}
                                  </div>

                                  <div className="inline-flex max-w-full flex-wrap items-baseline justify-center gap-x-2 gap-y-1 px-2">
                                    <span
                                      className="inline-block text-3xl leading-none font-extrabold text-success sm:text-4xl lg:text-[2.5rem] xl:text-3xl"
                                      style={{
                                        whiteSpace: "nowrap",
                                        display: "inline-block",
                                      }}
                                    >
                                      {precioTotalFormatted}
                                    </span>
                                    {precioTotalFormatted && (
                                      <span className="text-sm font-semibold tracking-wide text-success">
                                        {moneda}
                                      </span>
                                    )}
                                  </div>
                                  <span className="block text-sm text-muted">
                                    {personasValidas &&
                                    precioPorPersonaFormatted
                                      ? `${precioPorPersonaFormatted} por persona (para ${personasValue} ${personasValue > 1 ? "viajeros" : "viajero"})`
                                      : "Precio total del paquete"}
                                  </span>
                                  <div className="inline-flex items-center rounded-full bg-destructive-bg px-3 py-1.5 text-[11px] font-semibold tracking-wide text-white">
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
                                      className="inline-block text-3xl leading-none font-extrabold text-accent sm:text-4xl lg:text-[2.5rem] xl:text-3xl"
                                      style={{
                                        whiteSpace: "nowrap",
                                        display: "inline-block",
                                      }}
                                    >
                                      {precioTotalFormatted}
                                    </span>
                                    {precioTotalFormatted && (
                                      <span className="text-sm font-semibold tracking-wide text-accent">
                                        {moneda}
                                      </span>
                                    )}
                                  </div>
                                  <span className="block text-sm text-muted">
                                    {personasValidas &&
                                    precioPorPersonaFormatted
                                      ? `${precioPorPersonaFormatted} por persona (para ${personasValue} ${personasValue > 1 ? "viajeros" : "viajero"})`
                                      : "Precio total del paquete"}
                                  </span>
                                </>
                              )}
                              <p className="mx-auto max-w-[22rem] px-3 text-[11px] leading-relaxed font-medium text-muted/90">
                                Tarifas sujetas a cambios por disponibilidad y
                                temporada
                              </p>
                            </div>

                            {paquete.anticipo &&
                              parseFloat(String(paquete.anticipo)) > 0 && (
                                <div className="mb-6 flex flex-wrap items-center gap-4 rounded-card border border-accent/25 bg-accent/10 p-3.5">
                                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-control bg-accent-bg text-white ring-4 ring-white/40">
                                    <FiDollarSign className="h-7 w-7 drop-shadow" />
                                  </div>
                                  <div className="flex-1">
                                    <div className="flex flex-wrap items-center gap-x-2 gap-y-1 leading-tight">
                                      <h3 className="text-[13px] font-bold tracking-wide text-accent">
                                        Anticipo requerido
                                      </h3>
                                      <span className="text-sm font-semibold text-accent">
                                        {formatPrecio(paquete.anticipo, moneda)}
                                      </span>
                                      <span className="text-[11px] font-semibold text-accent">
                                        {moneda}
                                      </span>
                                    </div>
                                    <p className="mt-0.5 text-[11px] font-medium text-accent">
                                      Asegura tu lugar hoy
                                    </p>
                                  </div>
                                </div>
                              )}

                            {(hasPrecioVuelo || hasPrecioHospedaje) && (
                              <div className="mb-6 rounded-card border border-border-subtle bg-card p-4">
                                <h4 className="mb-3 flex items-center gap-2 text-xs font-semibold tracking-wide text-fg uppercase">
                                  <FiDollarSign className="h-4 w-4 text-muted" />
                                  Desglose de precios
                                </h4>
                                <ul className="space-y-1.5 text-[13px] text-muted">
                                  {hasPrecioVuelo && (
                                    <li className="group/item flex items-center justify-between">
                                      <span className="flex items-center gap-1">
                                        <span className="h-1.5 w-1.5 rounded-full bg-accent-bg/80 transition-transform group-hover/item:scale-110" />
                                        Vuelo
                                      </span>
                                      <span className="flex items-baseline gap-1 font-medium text-fg">
                                        {precioVueloFormatted}
                                        <span className="text-[10px] font-semibold text-muted">
                                          {moneda}
                                        </span>
                                      </span>
                                    </li>
                                  )}
                                  {hasPrecioHospedaje && (
                                    <li className="group/item flex items-center justify-between">
                                      <span className="flex items-center gap-1">
                                        <span className="h-1.5 w-1.5 rounded-full bg-accent-bg/80 transition-transform group-hover/item:scale-110" />
                                        Hospedaje
                                      </span>
                                      <span className="flex items-baseline gap-1 font-medium text-fg">
                                        {precioHospedajeFormatted}
                                        <span className="text-[10px] font-semibold text-muted">
                                          {moneda}
                                        </span>
                                      </span>
                                    </li>
                                  )}
                                  <li className="mt-1 flex items-center justify-between border-t border-border-subtle pt-2">
                                    <span className="font-semibold tracking-wide text-fg">
                                      Total
                                    </span>
                                    <span className="flex items-baseline gap-1 font-bold text-accent">
                                      {precioTotalFormatted}
                                      <span className="text-[10px] font-bold text-accent">
                                        {moneda}
                                      </span>
                                    </span>
                                  </li>
                                </ul>
                              </div>
                            )}

                            <button
                              className="relative mb-5 w-full overflow-hidden rounded-card bg-accent-bg px-5 py-3.5 font-semibold text-white transition-all duration-300 hover:scale-[1.015] focus:outline-none focus-visible:ring-4 focus-visible:ring-accent/30 active:scale-[0.98]"
                              aria-label="Reservar aventura para este paquete turístico"
                              onClick={reservar}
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
                                className="flex h-11 min-h-[44px] items-center justify-center gap-2 rounded-control border border-success/25 bg-success/10 text-success transition-all duration-200 hover:bg-success/10"
                                aria-label="Llamar para más información"
                              >
                                <FiPhone
                                  className="h-5 w-5"
                                  aria-hidden="true"
                                />
                                <span className="text-sm font-medium">
                                  Llamar
                                </span>
                              </a>
                              <button
                                onClick={reservar}
                                className="flex h-11 min-h-[44px] items-center justify-center gap-2 rounded-control border border-success/25 bg-success/10 text-success transition-all duration-200 hover:bg-success/10"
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
                </MontajeEscalonado>
              </div>
            </div>
          </main>

          {/* Divisor suave */}
          <div className="mx-auto max-w-7xl px-4">
            <div className="h-px bg-gradient-to-r from-transparent via-border-subtle to-transparent" />
          </div>

          {/* Espacio para no chocar con CTA móvil fijo */}
          <div className="h-20 sm:hidden" />

          {/* Más paquetes recomendados */}
          <RecommendedPackages currentCodigoUrl={url} currentId={paquete?.id} />

          {/* Trust bar (confianza) */}
          <TrustBar />

          {/* Footer del sitio (mismo del Home) */}
          <Footer contactInfo={contactInfo} contactLoading={contactLoading} />
        </MontajeEscalonado>

        {/* CTA pegajosa en móviles eliminada por preferencia de diseño */}
      </div>
    </>
  );
});

function PackageViewPage() {
  const { url } = useParams();
  // Al volver a una ficha que se dejó a medias hace falta toda su altura.
  const [tanda] = useState(() => (scrollDe(indiceActual()) ? Infinity : 1));
  // Aquí y no en la barra, que se desmonta con toda la ficha si falla un refresco.
  const [isLiked, setIsLiked] = useState(false);
  const { paquete, loading, error, accessDenied, refetch } = usePackage(url);
  const { contactInfo, loading: contactLoading } = useContactInfo();

  // Con `useMemo` porque `og:updated_time` lleva la hora: calculados en cada
  // render, los metadatos salían siempre distintos y se reescribía todo el `<head>`.
  const seoConfig = useMemo((): ConfigSEO => {
    if (paquete) {
      return {
        title: generateSEOTitle(paquete),
        description: generateSEODescription(paquete),
        keywords: generatePackageKeywords(paquete),
        canonical: `${SITE_ORIGIN}/paquetes/${url}`,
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
    }
    if (loading) {
      return { title: "Cargando viaje | Viadca Viajes", noindex: true };
    }
    if (error) {
      return { title: "Error al cargar viaje | Viadca Viajes", noindex: true };
    }
    return { title: "Viaje no encontrado | Viadca Viajes", noindex: true };
  }, [paquete, url, loading, error]);
  useSEO(seoConfig);

  /*
    Sin pantalla de carga: no se pinta nada hasta que el paquete está.
    La navegación ya espera el chunk antes de cambiar de página, así que lo
    único que se espera aquí es la petición, y un fantasma de la ficha decía
    menos de lo que estorbaba.
  */
  if (loading) return null;
  if (accessDenied) return <AccessDeniedMessage />;
  if (error) {
    const errorMessage = error || "Ocurrió un error al cargar el paquete.";

    return (
      <ErrorMessage message={errorMessage} onRetry={() => void refetch()} />
    );
  }
  if (!paquete) return <NotFoundMessage />;
  if (paquete.activo === false) return <InactivePackageMessage />;

  return (
    <Ficha
      paquete={paquete}
      url={url}
      tanda={tanda}
      isLiked={isLiked}
      setIsLiked={setIsLiked}
      contactInfo={contactInfo}
      contactLoading={contactLoading}
    />
  );
}

export default PackageViewPage;
