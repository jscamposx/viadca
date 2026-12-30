import { Suspense, useCallback, useState } from "react";
import { useLocation } from "react-router-dom";
import type { FooterProps } from "@/app/layout/Footer";
import UnifiedNav from "@/app/layout/UnifiedNav";
import { indiceActual, scrollDe } from "@/app/rastro";
import { useContactInfo } from "@/shared/hooks/useContactInfo";
import { useSEO } from "@/shared/hooks/useSEO";
import Hero from "@/features/home/components/Hero";
import { SITE_ORIGIN } from "@/shared/siteOrigin";
import { conPrecarga } from "@/shared/utils/conPrecarga";

const {
  Componente: SeccionesDeInicio,
  precargar: pedirSecciones,
  cargado: hayTrozo,
} = conPrecarga(() => import("@/features/home/components/SeccionesDeInicio"));

const EVENTOS_DE_DESPLAZAMIENTO: Array<keyof WindowEventMap> = [
  "scroll",
  "wheel",
  "touchstart",
  "keydown",
];

/**
 * Monta las secciones bajo el pliegue al interactuar, al acercarse al viewport,
 * al abrir un `#ancla` o al volver a una portada que se dejó a medias: sin
 * ellas la página es más corta que la posición a la que hay que volver.
 *
 * Al interactuar o acercarse entran de una en una: todas juntas eran la tarea
 * más larga de la home, y caía justo en el primer gesto de scroll. En los demás
 * casos entran de golpe, porque ahí lo que falta es la altura.
 */
const SeccionesBajoPliegue = (pie: FooterProps) => {
  const [conPrisa, setConPrisa] = useState(
    () =>
      typeof IntersectionObserver === "undefined" ||
      window.location.hash.length > 0 ||
      window.scrollY > 0 ||
      Boolean(scrollDe(indiceActual())),
  );
  const [visible, setVisible] = useState(conPrisa);

  const sentinelRef = useCallback((node: HTMLDivElement | null) => {
    if (!node) return;
    const activar = (ev?: Event) => {
      // Fin baja hasta donde llegue la página cuando acabe este manejador. Con
      // el trozo en memoria da tiempo a que estén todas.
      if (ev?.type === "keydown" && hayTrozo()) {
        setConPrisa(true);
        setVisible(true);
        return;
      }
      // Primero el trozo y luego el montaje, para no pasar por el `fallback`. Si
      // no llega se queda el héroe, y el siguiente gesto lo vuelve a pedir.
      void pedirSecciones().then((llego) => {
        if (llego) setVisible(true);
      });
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
      window.addEventListener(ev, activar, { passive: true });
    }
    return () => {
      observer.disconnect();
      for (const ev of EVENTOS_DE_DESPLAZAMIENTO) {
        window.removeEventListener(ev, activar);
      }
    };
  }, []);

  if (!visible) {
    return (
      <div ref={sentinelRef} className="min-h-screen" aria-hidden="true" />
    );
  }

  return (
    <Suspense fallback={<div className="min-h-screen" aria-hidden="true" />}>
      <SeccionesDeInicio deGolpe={conPrisa} {...pie} />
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
        <SeccionesBajoPliegue
          contactInfo={contactInfo}
          contactLoading={contactLoading}
        />
      </main>
    </>
  );
};

export default Home;
