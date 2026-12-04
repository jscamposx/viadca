import React from "react";
import { Link } from "react-router-dom";
import PageTransition from "../../../components/ui/PageTransition";
import UnifiedNav from "../../../components/layout/UnifiedNav";
import Footer from "../../../shared/components/layout/Footer";
import { useContactActions } from "../../../hooks/useContactActions";
import { useContactInfo } from "../../../hooks/useContactInfo";
import {
  FiFileText,
  FiDollarSign,
  FiCreditCard,
  FiAlertCircle,
  FiGlobe,
  FiShield,
  FiRefreshCw,
  FiCheck,
  FiAlertTriangle,
} from "react-icons/fi";
import { FaWhatsapp } from "react-icons/fa";
import { ROUTES } from "../../../app/routes";
import LegalSection from "../components/LegalSection";
import { usePageSeo } from "../../../app/usePageSeo";

const TermsPage = () => {
  usePageSeo(ROUTES.terms);
  const lastUpdate = "Agosto 2025";
  const { openWhatsApp, getPhoneHref, onPhoneClick, ToastPortal } =
    useContactActions();
  const { contactInfo } = useContactInfo();

  const whatsappMsg =
    "Hola, tengo dudas sobre sus términos y condiciones. ¿Podrían orientarme?";

  // Clase reutilizable para mantener consistencia con la página de privacidad

  return (
    <>
      <UnifiedNav
        contactInfo={contactInfo}
        transparentOnTop={false}
        hideNavLinks={true}
      />
      <PageTransition>
        <div className="flex min-h-screen flex-col bg-card font-sans selection:bg-warning/10 selection:text-warning md:bg-window">
          {/* --- HERO SECTION --- */}
          <div className="relative overflow-hidden border-b border-border-subtle bg-card pt-32 pb-12 md:border-none">
            <div className="relative mx-auto max-w-4xl px-6 text-center lg:px-8">
              <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-warning/25 bg-warning/10 px-3 py-1 text-xs font-bold tracking-wider text-warning uppercase">
                <FiFileText className="h-3.5 w-3.5" />
                Marco Legal
              </div>

              <h1 className="mb-4 text-3xl font-extrabold tracking-tight text-fg md:text-5xl">
                Términos y Condiciones
              </h1>

              <p className="mx-auto mb-6 max-w-2xl text-lg leading-relaxed text-muted">
                Claridad ante todo. Conoce las reglas del juego y las
                condiciones que rigen nuestros servicios de viajes y turismo.
              </p>

              <div className="inline-block rounded-full border border-border-subtle bg-window px-4 py-1.5 text-sm font-medium text-muted">
                Última actualización: {lastUpdate}
              </div>
            </div>
          </div>

          {/* --- MAIN CONTENT --- */}
          <main className="relative z-20 flex-grow px-0 pb-24 md:-mt-6 md:px-6 lg:px-8">
            <div className="mx-auto max-w-6xl space-y-0 md:space-y-8">
              {/* --- INTRODUCCIÓN --- */}
              <LegalSection>
                <div className="flex flex-col items-center gap-6 text-center md:flex-row md:items-start md:text-left">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-card bg-warning/10 text-2xl text-warning md:h-16 md:w-16 md:text-3xl">
                    <FiFileText />
                  </div>
                  <div>
                    <h2 className="mb-2 text-xl font-bold text-fg">
                      Objeto del Servicio
                    </h2>
                    <p className="text-base leading-relaxed text-muted md:text-lg">
                      VIADCA actúa como intermediario entre tú y los proveedores
                      de servicios (aerolíneas, hoteles, tours). La contratación
                      final se realiza con ellos, pero nosotros te acompañamos
                      en todo el proceso.
                    </p>

                    {/* Chips de proveedores */}
                    <div className="mt-4 flex flex-wrap justify-center gap-2 md:justify-start">
                      {[
                        "Aerolíneas",
                        "Hoteles",
                        "Operadores Locales",
                        "Aseguradoras",
                      ].map((tag, i) => (
                        <span
                          key={i}
                          className="rounded-control border border-border-subtle bg-divider px-3 py-1 text-xs font-semibold text-muted"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </LegalSection>

              {/* --- GRID DE CONTENIDO (2 Columnas en Desktop) --- */}
              <div className="grid grid-cols-1 gap-0 md:grid-cols-2 md:gap-6">
                {/* Bloque: Precios */}
                <LegalSection>
                  <div className="mb-6 flex items-center gap-3">
                    <div className="rounded-control bg-success/10 p-2 text-success">
                      <FiDollarSign className="h-5 w-5" />
                    </div>
                    <h2 className="text-lg font-bold text-fg md:text-xl">
                      Precios y Disponibilidad
                    </h2>
                  </div>
                  <ul className="space-y-4 text-muted">
                    <li className="flex items-start gap-3">
                      <FiCheck className="mt-1 shrink-0 text-success" />
                      <span className="text-sm">
                        Los precios son dinámicos y pueden cambiar hasta la
                        emisión del boleto.
                      </span>
                    </li>
                    <li className="flex items-start gap-3">
                      <FiCheck className="mt-1 shrink-0 text-success" />
                      <span className="text-sm">
                        Las tarifas no se garantizan sin una confirmación
                        definitiva o voucher.
                      </span>
                    </li>
                    <li className="flex items-start gap-3">
                      <FiCheck className="mt-1 shrink-0 text-success" />
                      <span className="text-sm">
                        Los cupos promocionales son limitados.
                      </span>
                    </li>
                  </ul>
                </LegalSection>

                {/* Bloque: Pagos */}
                <LegalSection>
                  <div className="mb-6 flex items-center gap-3">
                    <div className="rounded-control bg-accent/10 p-2 text-accent">
                      <FiCreditCard className="h-5 w-5" />
                    </div>
                    <h2 className="text-lg font-bold text-fg md:text-xl">
                      Pagos y Cancelaciones
                    </h2>
                  </div>
                  <div className="space-y-4 text-muted">
                    <p className="text-sm">
                      Las reglas de juego las pone cada proveedor:
                    </p>
                    <div className="rounded-card border border-border-subtle bg-window p-4 text-sm">
                      <strong>Importante:</strong> Algunas tarifas son{" "}
                      <span className="font-medium text-destructive">
                        no reembolsables
                      </span>
                      . Te informaremos las condiciones específicas antes de que
                      pagues.
                    </div>
                    <p className="text-sm text-muted">
                      Cualquier devolución se tramitará según los tiempos y
                      procesos de la aerolínea u hotel.
                    </p>
                  </div>
                </LegalSection>

                {/* Bloque: Documentación */}
                <LegalSection>
                  <div className="mb-6 flex items-center gap-3">
                    <div className="rounded-control bg-accent/10 p-2 text-accent">
                      <FiGlobe className="h-5 w-5" />
                    </div>
                    <h2 className="text-lg font-bold text-fg md:text-xl">
                      Documentación de Viaje
                    </h2>
                  </div>
                  <p className="mb-4 text-sm text-muted">
                    Es tu responsabilidad contar con pasaporte vigente, visas y
                    vacunas necesarias.
                  </p>
                  <div className="bg-accent/10/50 flex items-start gap-3 rounded-control border border-accent/25 p-3 text-sm text-accent">
                    <FiAlertCircle className="mt-0.5 shrink-0" />
                    <span>
                      Recomendación: Verifica los requisitos migratorios al
                      menos 60 días antes de viajar.
                    </span>
                  </div>
                </LegalSection>

                {/* Bloque: Responsabilidad */}
                <LegalSection>
                  <div className="mb-6 flex items-center gap-3">
                    <div className="rounded-control bg-destructive/10 p-2 text-destructive">
                      <FiAlertTriangle className="h-5 w-5" />
                    </div>
                    <h2 className="text-lg font-bold text-fg md:text-xl">
                      Limitación de Responsabilidad
                    </h2>
                  </div>
                  <p className="mb-4 text-sm text-muted">
                    No somos responsables por retrasos de aerolíneas, clima o
                    situaciones de fuerza mayor.
                  </p>
                  <div className="rounded-card border border-border-subtle bg-window p-4">
                    <h4 className="mb-1 text-xs font-semibold text-fg uppercase">
                      Fuerza Mayor
                    </h4>
                    <p className="text-xs text-muted">
                      Incluye desastres naturales, pandemias, huelgas o actos
                      gubernamentales fuera de nuestro control.
                    </p>
                  </div>
                </LegalSection>
              </div>

              {/* --- FOOTER DEL CONTENIDO (Uso del sitio & Modificaciones) --- */}
              <div className="grid grid-cols-1 gap-0 md:grid-cols-2 md:gap-6">
                {/* Uso */}
                <LegalSection>
                  <div className="flex gap-4">
                    <FiShield className="mt-1 h-6 w-6 text-muted" />
                    <div>
                      <h3 className="font-bold text-fg">
                        Uso Correcto del Sitio
                      </h3>
                      <p className="mt-1 text-sm text-muted">
                        Queda prohibido el scraping, extracción masiva de datos
                        o intentos de ataque al servidor.
                      </p>
                    </div>
                  </div>
                </LegalSection>

                {/* Modificaciones */}
                <LegalSection>
                  <div className="flex gap-4">
                    <FiRefreshCw className="mt-1 h-6 w-6 text-muted" />
                    <div>
                      <h3 className="font-bold text-fg">Modificaciones</h3>
                      <p className="mt-1 text-sm text-muted">
                        Podemos actualizar estos términos. Te notificaremos
                        cambios importantes vía email si estás suscrito.
                      </p>
                    </div>
                  </div>
                </LegalSection>
              </div>

              {/* --- CTA FINAL --- */}
              <div className="mt-12 border-t border-border-subtle px-6 pt-10 md:border-transparent md:px-0">
                <div className="flex flex-col items-center justify-between gap-8 rounded-card border border-border-subtle bg-card p-6 md:border-none md:bg-transparent md:p-0 lg:flex-row">
                  <div className="max-w-lg text-center lg:text-left">
                    <h3 className="mb-2 text-2xl font-bold text-fg">
                      ¿Dudas sobre la letra pequeña?
                    </h3>
                    <p className="text-muted">
                      Estamos aquí para explicarte cualquier punto con total
                      transparencia antes de que reserves.
                    </p>
                  </div>

                  <div className="flex w-full shrink-0 flex-col gap-3 sm:w-auto sm:flex-row">
                    <button
                      type="button"
                      onClick={() => openWhatsApp(whatsappMsg)}
                      className="inline-flex items-center justify-center gap-2 rounded-card bg-accent-bg px-6 py-3 font-medium text-accent-fg transition-colors hover:bg-accent-bg-hover"
                    >
                      <FaWhatsapp className="h-5 w-5" />
                      Consultar en WhatsApp
                    </button>
                    <a
                      href={getPhoneHref()}
                      onClick={onPhoneClick}
                      className="inline-flex items-center justify-center gap-2 rounded-card border border-border-subtle bg-window px-6 py-3 font-medium text-fg transition-colors hover:bg-divider"
                    >
                      Llamar a Soporte
                    </a>
                  </div>
                </div>
              </div>

              <div className="pt-8 pb-4 text-center">
                <Link
                  to={ROUTES.home}
                  className="text-sm font-semibold text-muted transition-colors hover:text-warning"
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

export default TermsPage;
