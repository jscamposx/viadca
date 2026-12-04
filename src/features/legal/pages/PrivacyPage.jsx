import React from "react";
import { Link } from "react-router-dom";
import PageTransition from "../../../components/ui/PageTransition";
import UnifiedNav from "../../../components/layout/UnifiedNav";
import Footer from "../../../shared/components/layout/Footer";
import { useContactActions } from "../../../hooks/useContactActions";
import { useContactInfo } from "../../../hooks/useContactInfo";
import {
  FiShield,
  FiLock,
  FiDatabase,
  FiShare2,
  FiUserCheck,
  FiGlobe,
  FiServer,
  FiAlertTriangle,
  FiCheck,
} from "react-icons/fi";
import { FaWhatsapp, FaCookieBite } from "react-icons/fa";
import { ROUTES } from "../../../app/routes";
import LegalSection from "../components/LegalSection";
import { usePageSeo } from "../../../app/usePageSeo";

const PrivacyPage = () => {
  usePageSeo(ROUTES.privacy);
  const lastUpdate = "Agosto 2025";
  const { openWhatsApp, getPhoneHref, onPhoneClick, ToastPortal } =
    useContactActions();
  const { contactInfo } = useContactInfo();

  const whatsappMsg =
    "Hola, tengo dudas sobre su política de privacidad. ¿Podrían ayudarme?";

  // Clase reutilizable para los bloques de contenido
  // En móvil: Ancho completo, fondo blanco, borde inferior sutil, sin radio.
  // En escritorio (md): Tarjeta flotante, borde redondeado, sombra suave.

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
          {/* En móvil reducimos padding lateral para dar aire */}
          <div className="relative overflow-hidden border-b border-border-subtle pt-32 pb-12 md:border-none">
            <div className="relative mx-auto max-w-4xl px-6 text-center lg:px-8">
              <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-accent/25 bg-accent/10 px-3 py-1 text-xs font-bold tracking-wider text-accent uppercase">
                <FiShield className="h-3.5 w-3.5" />
                Legal & Transparencia
              </div>

              <h1 className="mb-4 text-3xl font-extrabold tracking-tight text-fg md:text-5xl">
                Política de Privacidad
              </h1>

              <p className="mx-auto mb-6 max-w-2xl text-lg leading-relaxed text-muted">
                Tu confianza es nuestra prioridad. Explicamos de forma clara y
                sin tecnicismos cómo protegemos tus datos en{" "}
                <span className="font-semibold text-fg">Viadca Viajes</span>.
              </p>

              <div className="inline-block rounded-full border border-border-subtle bg-window px-4 py-1.5 text-sm font-medium text-muted">
                Última actualización: {lastUpdate}
              </div>
            </div>
          </div>

          {/* --- MAIN CONTENT --- */}
          {/* px-0 en móvil para que los elementos toquen los bordes */}
          <main className="relative z-20 flex-grow px-0 pb-24 md:-mt-6 md:px-6 lg:px-8">
            <div className="mx-auto max-w-5xl space-y-0 md:space-y-8">
              {/* --- BLOQUE 1: INTRODUCCIÓN --- */}
              <LegalSection>
                <div className="flex flex-col items-start gap-6 md:flex-row">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-card bg-accent/10 text-2xl text-accent md:h-16 md:w-16 md:text-3xl">
                    <FiUserCheck />
                  </div>
                  <div>
                    <h2 className="mb-2 text-xl font-bold text-fg">
                      Compromiso de Privacidad
                    </h2>
                    <p className="text-base leading-relaxed text-muted md:text-lg">
                      Operamos bajo la estricta normativa vigente en México.{" "}
                      <strong>No vendemos tus datos.</strong> Toda la
                      información que nos compartes se utiliza exclusivamente
                      para diseñar, gestionar y asegurar tus experiencias de
                      viaje.
                    </p>
                  </div>
                </div>
              </LegalSection>

              {/* --- BLOQUE 2: GRID DATOS (2 columnas en escritorio, pila en móvil) --- */}
              <div className="grid grid-cols-1 gap-0 md:grid-cols-2 md:gap-6">
                {/* Columna Izquierda: Qué pedimos */}
                <LegalSection>
                  <div className="mb-6 flex items-center gap-3">
                    <div className="rounded-control bg-accent/10 p-2 text-accent">
                      <FiDatabase className="h-5 w-5" />
                    </div>
                    <h2 className="text-lg font-bold text-fg md:text-xl">
                      Datos Solicitados
                    </h2>
                  </div>
                  <ul className="space-y-6">
                    <li className="flex gap-4">
                      <div className="mt-1 shrink-0 text-accent">
                        <FiUserCheck />
                      </div>
                      <div>
                        <strong className="block text-sm font-semibold text-fg">
                          Identidad y Contacto
                        </strong>
                        <span className="mt-1 block text-sm text-muted">
                          Nombre completo, teléfono y correo electrónico para la
                          gestión de reservas.
                        </span>
                      </div>
                    </li>
                    <li className="flex gap-4">
                      <div className="mt-1 shrink-0 text-accent">
                        <FaCookieBite />
                      </div>
                      <div>
                        <strong className="block text-sm font-semibold text-fg">
                          Navegación (Cookies)
                        </strong>
                        <span className="mt-1 block text-sm text-muted">
                          Datos técnicos para mejorar la web.{" "}
                          <Link
                            to={ROUTES.cookies}
                            className="text-accent hover:underline"
                          >
                            Ver política
                          </Link>
                          .
                        </span>
                      </div>
                    </li>
                  </ul>
                </LegalSection>

                {/* Columna Derecha: Para qué */}
                <LegalSection>
                  <div className="mb-6 flex items-center gap-3">
                    <div className="rounded-control bg-success/10 p-2 text-success">
                      <FiGlobe className="h-5 w-5" />
                    </div>
                    <h2 className="text-lg font-bold text-fg md:text-xl">
                      Uso de la Información
                    </h2>
                  </div>
                  <div className="space-y-4">
                    {[
                      "Gestionar tus vuelos y hoteles.",
                      "Crear itinerarios a medida.",
                      "Facturación y trámites legales.",
                    ].map((text, i) => (
                      <div
                        key={i}
                        className="flex items-start gap-3 text-muted"
                      >
                        <FiCheck className="mt-0.5 h-5 w-5 shrink-0 text-success" />
                        <span className="text-sm md:text-base">{text}</span>
                      </div>
                    ))}

                    <div className="mt-6 border-t border-border-subtle pt-4">
                      <p className="text-xs text-muted">
                        Nota: Solo enviamos promociones con tu consentimiento
                        explícito.
                      </p>
                    </div>
                  </div>
                </LegalSection>
              </div>

              {/* --- BLOQUE 3: SEGURIDAD (Ya no es negro) --- */}
              {/* Cambiado a un fondo azul muy claro para diferenciarlo sin ser agresivo */}
              <div className="bg-accent/10/50 relative overflow-hidden border-b border-accent/25 p-6 md:rounded-card md:border md:border-accent/25 md:p-10">
                <div className="relative z-10">
                  <div className="mb-8 flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-card bg-accent/10 text-xl text-accent">
                      <FiLock />
                    </div>
                    <h2 className="text-xl font-bold text-fg md:text-2xl">
                      Seguridad de Alto Nivel
                    </h2>
                  </div>

                  <div className="grid gap-8 sm:grid-cols-3 md:gap-6">
                    <div className="flex flex-col gap-2">
                      <FiServer className="mb-1 h-6 w-6 text-accent" />
                      <h3 className="text-sm font-bold tracking-wide text-fg uppercase">
                        Encriptación
                      </h3>
                      <p className="text-sm text-muted">
                        Protocolos SSL/TLS para blindar tus datos en tránsito.
                      </p>
                    </div>
                    <div className="flex flex-col gap-2">
                      <FiShield className="mb-1 h-6 w-6 text-accent" />
                      <h3 className="text-sm font-bold tracking-wide text-fg uppercase">
                        Acceso Limitado
                      </h3>
                      <p className="text-sm text-muted">
                        Solo personal autorizado gestiona tu información
                        sensible.
                      </p>
                    </div>
                    <div className="flex flex-col gap-2">
                      <FiAlertTriangle className="mb-1 h-6 w-6 text-accent" />
                      <h3 className="text-sm font-bold tracking-wide text-fg uppercase">
                        Monitoreo
                      </h3>
                      <p className="text-sm text-muted">
                        Sistemas activos de detección de amenazas 24/7.
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* --- BLOQUE 4: COMPARTICIÓN --- */}
              <LegalSection>
                <div className="flex flex-col justify-between gap-6 md:flex-row md:items-center">
                  <div>
                    <div className="mb-3 flex items-center gap-3">
                      <FiShare2 className="h-5 w-5 text-destructive" />
                      <h2 className="text-lg font-bold text-fg md:text-xl">
                        Terceros Necesarios
                      </h2>
                    </div>
                    <p className="max-w-xl text-sm text-muted md:text-base">
                      Solo compartimos los datos estrictamente necesarios con
                      los proveedores que hacen posible tu viaje (tu nombre para
                      el boleto de avión, por ejemplo).
                    </p>
                  </div>

                  {/* Tags visuales */}
                  <div className="flex flex-wrap gap-2 md:justify-end">
                    {["Aerolíneas", "Hoteles", "Seguros", "Tours"].map(
                      (item, i) => (
                        <span
                          key={i}
                          className="rounded-control border border-border-subtle bg-divider px-3 py-1 text-xs font-semibold text-muted"
                        >
                          {item}
                        </span>
                      ),
                    )}
                  </div>
                </div>
              </LegalSection>

              {/* --- CTA FINAL --- */}
              <div className="mt-12 border-t border-border-subtle px-6 pt-10 md:border-transparent md:px-0">
                <div className="flex flex-col items-center justify-between gap-8 rounded-card border border-border-subtle bg-card p-6 md:border-none md:bg-transparent md:p-0 lg:flex-row">
                  <div className="max-w-lg text-center lg:text-left">
                    <h3 className="mb-2 text-2xl font-bold text-fg">
                      ¿Dudas sobre tus derechos ARCO?
                    </h3>
                    <p className="text-muted">
                      Tienes derecho a acceder, rectificar o cancelar tus datos
                      en cualquier momento.
                    </p>
                  </div>

                  <div className="flex w-full shrink-0 flex-col gap-3 sm:w-auto sm:flex-row">
                    <button
                      type="button"
                      onClick={() => openWhatsApp(whatsappMsg)}
                      className="inline-flex items-center justify-center gap-2 rounded-card bg-accent-bg px-6 py-3 font-medium text-white transition-colors hover:bg-accent-bg"
                    >
                      <FaWhatsapp className="h-5 w-5" />
                      Chat de Privacidad
                    </button>
                    <a
                      href={getPhoneHref()}
                      onClick={onPhoneClick}
                      className="inline-flex items-center justify-center gap-2 rounded-card border border-border-subtle bg-window px-6 py-3 font-medium text-fg transition-colors hover:bg-divider"
                    >
                      Soporte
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

export default PrivacyPage;
