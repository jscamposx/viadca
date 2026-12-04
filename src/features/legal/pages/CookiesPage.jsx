import React from "react";
import { Link } from "react-router-dom";
import PageTransition from "../../../components/ui/PageTransition";
import UnifiedNav from "../../../components/layout/UnifiedNav";
import Footer from "../../../shared/components/layout/Footer";
import { useContactActions } from "../../../hooks/useContactActions";
import { useContactInfo } from "../../../hooks/useContactInfo";
import {
  FiSettings,
  FiLayers,
  FiUsers,
  FiBell,
  FiCheck,
  FiInfo,
  FiToggleRight,
  FiShield,
} from "react-icons/fi";
import { FaCookieBite, FaWhatsapp } from "react-icons/fa";
import { ROUTES } from "../../../app/routes";
import LegalSection from "../components/LegalSection";
import { usePageSeo } from "../../../app/usePageSeo";

const CookiesPage = () => {
  usePageSeo(ROUTES.cookies);
  const lastUpdate = "Agosto 2025";
  const { openWhatsApp, getPhoneHref, onPhoneClick, ToastPortal } =
    useContactActions();
  const { contactInfo } = useContactInfo();
  const whatsappMsg =
    "Hola, tengo dudas sobre su política de cookies. ¿Podrían brindarme más información?";

  // Clase reutilizable para consistencia de diseño
  // Móvil: Flush (plano) | Escritorio: Card (tarjeta flotante)

  return (
    <>
      <UnifiedNav
        contactInfo={contactInfo}
        transparentOnTop={false}
        hideNavLinks={true}
      />
      <PageTransition>
        <div className="flex min-h-screen flex-col bg-card font-sans selection:bg-accent/10 selection:text-accent md:bg-window">
          {/* --- HERO SECTION --- */}
          <div className="relative overflow-hidden border-b border-border-subtle bg-card pt-32 pb-12 md:border-none">
            <div className="relative mx-auto max-w-4xl px-6 text-center lg:px-8">
              <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-accent/25 bg-accent/10 px-3 py-1 text-xs font-bold tracking-wider text-accent uppercase">
                <FaCookieBite className="h-3.5 w-3.5" />
                Transparencia Digital
              </div>

              <h1 className="mb-4 text-3xl font-extrabold tracking-tight text-fg md:text-5xl">
                Política de Cookies
              </h1>

              <p className="mx-auto mb-6 max-w-2xl text-lg leading-relaxed text-muted">
                No usamos "magia negra", usamos tecnología para mejorar tu
                experiencia. Aquí te explicamos qué guardamos y para qué.
              </p>

              <div className="inline-block rounded-full border border-border-subtle bg-window px-4 py-1.5 text-sm font-medium text-muted">
                Última actualización: {lastUpdate}
              </div>
            </div>
          </div>

          {/* --- MAIN CONTENT --- */}
          <main className="relative z-20 flex-grow px-0 pb-24 md:-mt-6 md:px-6 lg:px-8">
            <div className="mx-auto max-w-6xl space-y-0 md:space-y-8">
              {/* --- BLOQUE 1: ¿QUÉ SON? --- */}
              <LegalSection>
                <div className="flex flex-col items-center gap-6 text-center md:flex-row md:items-start md:text-left">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-card bg-accent/10 text-2xl text-accent md:h-16 md:w-16 md:text-3xl">
                    <FaCookieBite />
                  </div>
                  <div>
                    <h2 className="mb-2 text-xl font-bold text-fg">
                      ¿Qué son las Cookies?
                    </h2>
                    <p className="text-base leading-relaxed text-muted md:text-lg">
                      Son pequeños archivos de texto que se guardan en tu
                      navegador cuando visitas nuestra web. No son virus ni
                      espías; funcionan como una "memoria" para recordar tus
                      preferencias (como tu idioma o moneda) y agilizar tu
                      próxima visita.
                    </p>
                  </div>
                </div>
              </LegalSection>

              {/* --- GRID (2 COLUMNAS) --- */}
              <div className="grid grid-cols-1 gap-0 md:grid-cols-2 md:gap-6">
                {/* Columna: Tipos de Cookies */}
                <LegalSection>
                  <div className="mb-6 flex items-center gap-3">
                    <div className="rounded-control bg-accent/10 p-2 text-accent">
                      <FiLayers className="h-5 w-5" />
                    </div>
                    <h2 className="text-lg font-bold text-fg md:text-xl">
                      Las que usamos
                    </h2>
                  </div>

                  <div className="space-y-5">
                    <div className="flex gap-4">
                      <div className="mt-1 h-fit w-fit shrink-0 rounded-full bg-accent/10 p-1 text-xs text-accent">
                        <FiShield />
                      </div>
                      <div>
                        <strong className="block text-sm text-fg">
                          Esenciales
                        </strong>
                        <p className="text-sm text-muted">
                          Imprescindibles para que la web funcione (seguridad,
                          navegación).
                        </p>
                      </div>
                    </div>
                    <div className="flex gap-4">
                      <div className="mt-1 h-fit w-fit shrink-0 rounded-full bg-warning/10 p-1 text-xs text-warning">
                        <FiLayers />
                      </div>
                      <div>
                        <strong className="block text-sm text-fg">
                          Analíticas
                        </strong>
                        <p className="text-sm text-muted">
                          Nos ayudan a entender qué secciones gustan más (Google
                          Analytics).
                        </p>
                      </div>
                    </div>
                    <div className="flex gap-4">
                      <div className="mt-1 h-fit w-fit shrink-0 rounded-full bg-success/10 p-1 text-xs text-success">
                        <FiToggleRight />
                      </div>
                      <div>
                        <strong className="block text-sm text-fg">
                          Preferencias
                        </strong>
                        <p className="text-sm text-muted">
                          Recuerdan tus elecciones previas.
                        </p>
                      </div>
                    </div>
                  </div>
                </LegalSection>

                {/* Columna: Gestión / Control */}
                <LegalSection>
                  <div className="mb-6 flex items-center gap-3">
                    <div className="rounded-control bg-accent/10 p-2 text-accent">
                      <FiSettings className="h-5 w-5" />
                    </div>
                    <h2 className="text-lg font-bold text-fg md:text-xl">
                      Tú tienes el control
                    </h2>
                  </div>

                  <p className="mb-6 text-sm text-muted">
                    Puedes configurar tu navegador para bloquear o eliminar las
                    cookies en cualquier momento.
                  </p>

                  <div className="bg-accent/10/50 rounded-card border border-accent/25 p-5">
                    <h3 className="mb-2 flex items-center gap-2 text-sm font-semibold text-accent">
                      <FiCheck className="text-accent" /> Recomendación
                    </h3>
                    <p className="text-xs leading-relaxed text-accent/80">
                      Para la mejor experiencia de reserva, sugerimos mantener
                      activas las <strong>Esenciales</strong> y de{" "}
                      <strong>Preferencias</strong>. Si las bloqueas todas,
                      algunas funciones del sitio podrían fallar.
                    </p>
                  </div>
                </LegalSection>

                {/* Columna: Terceros */}
                <LegalSection>
                  <div className="mb-6 flex items-center gap-3">
                    <div className="rounded-control bg-accent/10 p-2 text-accent">
                      <FiUsers className="h-5 w-5" />
                    </div>
                    <h2 className="text-lg font-bold text-fg md:text-xl">
                      Cookies de Terceros
                    </h2>
                  </div>
                  <p className="mb-4 text-sm text-muted">
                    Usamos herramientas externas confiables que pueden instalar
                    sus propias cookies:
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {[
                      "Google Analytics",
                      "Google Maps",
                      "YouTube",
                      "Facebook Pixel",
                    ].map((item, i) => (
                      <span
                        key={i}
                        className="rounded-control border border-border-subtle bg-divider px-3 py-1 text-xs font-semibold text-muted"
                      >
                        {item}
                      </span>
                    ))}
                  </div>
                </LegalSection>

                {/* Columna: Actualizaciones */}
                <LegalSection>
                  <div className="mb-6 flex items-center gap-3">
                    <div className="rounded-control bg-warning/10 p-2 text-warning">
                      <FiBell className="h-5 w-5" />
                    </div>
                    <h2 className="text-lg font-bold text-fg md:text-xl">
                      Cambios en la Política
                    </h2>
                  </div>
                  <div className="flex items-start gap-4">
                    <FiInfo className="mt-1 shrink-0 text-muted" />
                    <p className="text-sm text-muted">
                      Si realizamos cambios importantes en cómo usamos las
                      cookies, te avisaremos mediante un banner visible en la
                      web al menos 7 días antes.
                    </p>
                  </div>
                </LegalSection>
              </div>

              {/* --- CTA FINAL --- */}
              <div className="mt-12 border-t border-border-subtle px-6 pt-10 md:border-transparent md:px-0">
                <div className="flex flex-col items-center justify-between gap-8 rounded-card border border-border-subtle bg-card p-6 md:border-none md:bg-transparent md:p-0 lg:flex-row">
                  <div className="max-w-lg text-center lg:text-left">
                    <h3 className="mb-2 text-2xl font-bold text-fg">
                      ¿Problemas técnicos?
                    </h3>
                    <p className="text-muted">
                      Si tienes dificultades navegando o dudas sobre tu
                      privacidad, nuestro equipo técnico está listo para
                      ayudarte.
                    </p>
                  </div>

                  <div className="flex w-full shrink-0 flex-col gap-3 sm:w-auto sm:flex-row">
                    <button
                      type="button"
                      onClick={() => openWhatsApp(whatsappMsg)}
                      className="inline-flex items-center justify-center gap-2 rounded-card bg-accent-bg px-6 py-3 font-medium text-white transition-colors hover:bg-accent-bg"
                    >
                      <FaWhatsapp className="h-5 w-5" />
                      Soporte Técnico
                    </button>
                    <a
                      href={getPhoneHref()}
                      onClick={onPhoneClick}
                      className="inline-flex items-center justify-center gap-2 rounded-card border border-border-subtle bg-window px-6 py-3 font-medium text-fg transition-colors hover:bg-divider"
                    >
                      Llamar
                    </a>
                  </div>
                </div>
              </div>

              <div className="pt-8 pb-4 text-center">
                <Link
                  to={ROUTES.home}
                  className="text-sm font-semibold text-muted transition-colors hover:text-accent"
                >
                  &larr; Volver al inicio
                </Link>
              </div>
            </div>
          </main>
          <Footer contactInfo={contactInfo} />
        </div>
      </PageTransition>
      <ToastPortal />
    </>
  );
};

export default CookiesPage;
