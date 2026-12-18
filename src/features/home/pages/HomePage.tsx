import {
  Suspense,
  lazy,
  useCallback,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import { useLocation } from "react-router-dom";
import UnifiedNav from "@/app/layout/UnifiedNav";
import { useContactInfo } from "@/shared/hooks/useContactInfo";
import { useSEO } from "@/shared/hooks/useSEO";
import Hero from "@/features/home/components/Hero";
import { SITE_ORIGIN } from "@/shared/siteOrigin";

const Carousel = lazy(() => import("@/features/home/components/Carousel"));
const Features = lazy(() => import("@/features/home/components/Features"));
const GrowthSection = lazy(
  () => import("@/features/home/components/GrowthSection"),
);
const Reviews = lazy(() => import("@/features/home/components/Reviews"));
const GetStartedSection = lazy(
  () => import("@/features/home/components/GetStartedSection"),
);
const LegalFoot = lazy(() => import("@/features/home/components/LegalFoot"));
const Logos = lazy(() => import("@/features/home/components/Logos"));
const Footer = lazy(() => import("@/app/layout/Footer"));

const EVENTOS_DE_DESPLAZAMIENTO: Array<keyof WindowEventMap> = [
  "scroll",
  "wheel",
  "touchstart",
  "keydown",
];

/** Recalcula ScrollTrigger cuando las secciones diferidas terminan de montarse. */
const RefrescarScrollTrigger = () => {
  useEffect(() => {
    let cancelado = false;
    void import("gsap/ScrollTrigger")
      .then(({ ScrollTrigger }) => {
        if (cancelado) return;
        ScrollTrigger.refresh(true);
      })
      .catch(() => {});
    return () => {
      cancelado = true;
    };
  }, []);
  return null;
};

/** Monta las secciones bajo el pliegue al interactuar, acercarse al viewport o abrir un `#ancla`. */
const SeccionesBajoPliegue = ({ children }: { children: ReactNode }) => {
  const [visible, setVisible] = useState(
    () =>
      typeof IntersectionObserver === "undefined" ||
      (typeof window !== "undefined" &&
        (window.location.hash.length > 0 || window.scrollY > 0)),
  );

  const sentinelRef = useCallback(
    (node: HTMLDivElement | null) => {
      if (visible || !node || typeof IntersectionObserver === "undefined") {
        return;
      }
      const activar = () => {
        setVisible(true);
      };
      const observer = new IntersectionObserver(
        (entries) => {
          if (entries.some((entry) => entry.isIntersecting)) {
            activar();
          }
        },
        { rootMargin: "200px 0px" },
      );
      observer.observe(node);
      for (const ev of EVENTOS_DE_DESPLAZAMIENTO) {
        window.addEventListener(ev, activar, { passive: true, once: true });
      }
      return () => {
        observer.disconnect();
        for (const ev of EVENTOS_DE_DESPLAZAMIENTO) {
          window.removeEventListener(ev, activar);
        }
      };
    },
    [visible],
  );

  if (!visible) {
    return (
      <div ref={sentinelRef} className="min-h-screen" aria-hidden="true" />
    );
  }

  return (
    <Suspense fallback={<div className="min-h-screen" aria-hidden="true" />}>
      {children}
      <RefrescarScrollTrigger />
    </Suspense>
  );
};

const Home = () => {
  const { contactInfo, loading: contactLoading } = useContactInfo();
  const location = useLocation();

  const canonical = `${SITE_ORIGIN}${location.pathname}`;

  useSEO({
    title:
      "Agencia de viajes en Durango | Viadca: paquetes nacionales e internacionales",
    description:
      "Agencia de viajes en Durango. Paquetes nacionales e internacionales, tours, bloqueos anticipados y pagos en meses con costo financiero. Asesoría personalizada y soporte 24/7.",
    keywords: [
      "agencia de viajes Durango",
      "agencia de viajes en Durango",
      "viajes Durango",
      "tours desde Durango",
      "paquetes nacionales",
      "paquetes internacionales",
      "bloqueos de viaje",
      "pagos a meses",
      "viajar desde Durango",
      "cotizar viaje Durango",
      "viajes todo incluido",
      "viajes familiares",
      "viajes corporativos",
      "turismo Durango",
      "mejores agencias de viajes Durango",
    ],
    canonical,
    themeColor: "#0f172a",
    og: {
      title: "Viadca | Agencia de viajes en Durango",
      description:
        "Paquetes nacionales e internacionales, bloqueos anticipados y soporte 24/7. Cotiza tu viaje con Viadca.",
      url: canonical,
      image: `${SITE_ORIGIN}/HomePage/Hero-Image.avif`,
      type: "website",
    },
    twitter: {
      card: "summary_large_image",
      title: "Viadca | Agencia de viajes en Durango",
      description:
        "Viaja con respaldo: paquetes nacionales e internacionales, bloqueos anticipados y pagos en meses.",
      image: `${SITE_ORIGIN}/HomePage/Hero-Image.avif`,
    },
    jsonLd: [
      {
        "@context": "https://schema.org",
        "@type": "TravelAgency",
        name: "Viadca Agencia de Viajes",
        url: canonical,
        image: `${SITE_ORIGIN}/HomePage/Hero-Image.avif`,
        logo: `${SITE_ORIGIN}/HomePage/logo1.avif`,
        description:
          "Agencia de viajes en Durango: paquetes nacionales e internacionales, bloqueos anticipados, pagos en meses con costo financiero y soporte 24/7.",
        address: {
          "@type": "PostalAddress",
          addressLocality: "Durango",
          addressRegion: "DGO",
          addressCountry: "MX",
        },
        areaServed: ["Durango", "México"],
        priceRange: "$$",
        aggregateRating: {
          "@type": "AggregateRating",
          ratingValue: "5.0",
          reviewCount: "24",
        },
        review: [
          {
            "@type": "Review",
            reviewBody:
              "Me ayudó mucho para planear y hacer realidad mi viaje a Las Vegas.",
            author: {
              "@type": "Person",
              name: "Ana Victoria Huerta Alcantar",
            },
            reviewRating: {
              "@type": "Rating",
              ratingValue: "5",
              bestRating: "5",
            },
          },
        ],
      },
    ],
  });

  return (
    <>
      <UnifiedNav transparentOnTop={false} hideNavLinks />
      <main
        id="main-content"
        role="main"
        aria-label="Contenido principal"
        className="min-h-dvh overflow-x-hidden bg-window"
      >
        <Hero />
        <SeccionesBajoPliegue>
          <Carousel />
          <Features />
          <GrowthSection />
          <Reviews />
          <GetStartedSection />
          <LegalFoot />
          <Logos />
          <Footer contactInfo={contactInfo} contactLoading={contactLoading} />
        </SeccionesBajoPliegue>
      </main>
    </>
  );
};

export default Home;
