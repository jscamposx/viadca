import React from "react";
import { Link } from "react-router-dom";
import PageTransition from "../../../components/ui/PageTransition";
import UnifiedNav from "../../../components/layout/UnifiedNav";
import Footer from "../../home/components/Footer";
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

const TermsPage = () => {
  const lastUpdate = "Agosto 2025";
  const { openWhatsApp, getPhoneHref, onPhoneClick, ToastPortal } =
    useContactActions();
  const { contactInfo } = useContactInfo();

  const whatsappMsg =
    "Hola, tengo dudas sobre sus términos y condiciones. ¿Podrían orientarme?";

  // Clase reutilizable para mantener consistencia con la página de privacidad
  const sectionClass =
    "bg-white p-6 md:p-10 border-b border-slate-100 md:border md:border-slate-200/60 md:rounded-3xl md:shadow-sm transition-all hover:shadow-md h-full";

  return (
    <>
      <UnifiedNav
        contactInfo={contactInfo}
        transparentOnTop={false}
        hideNavLinks={true}
      />
      <PageTransition>
        <div className="flex min-h-screen flex-col bg-white font-sans selection:bg-orange-100 selection:text-orange-700 md:bg-slate-50">
          {/* --- HERO SECTION --- */}
          <div className="relative overflow-hidden border-b border-slate-100 bg-white pt-32 pb-12 md:border-none">
            <div className="relative mx-auto max-w-4xl px-6 text-center lg:px-8">
              <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-orange-100 bg-orange-50 px-3 py-1 text-xs font-bold tracking-wider text-orange-700 uppercase">
                <FiFileText className="h-3.5 w-3.5" />
                Marco Legal
              </div>

              <h1 className="mb-4 text-3xl font-extrabold tracking-tight text-slate-900 md:text-5xl">
                Términos y Condiciones
              </h1>

              <p className="mx-auto mb-6 max-w-2xl text-lg leading-relaxed text-slate-500">
                Claridad ante todo. Conoce las reglas del juego y las
                condiciones que rigen nuestros servicios de viajes y turismo.
              </p>

              <div className="inline-block rounded-full border border-slate-200 bg-slate-50 px-4 py-1.5 text-sm font-medium text-slate-500">
                Última actualización: {lastUpdate}
              </div>
            </div>
          </div>

          {/* --- MAIN CONTENT --- */}
          <main className="relative z-20 flex-grow px-0 pb-24 md:-mt-6 md:px-6 lg:px-8">
            <div className="mx-auto max-w-6xl space-y-0 md:space-y-8">
              {/* --- INTRODUCCIÓN --- */}
              <div className={sectionClass}>
                <div className="flex flex-col items-center gap-6 text-center md:flex-row md:items-start md:text-left">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-orange-50 text-2xl text-orange-600 md:h-16 md:w-16 md:text-3xl">
                    <FiFileText />
                  </div>
                  <div>
                    <h2 className="mb-2 text-xl font-bold text-slate-900">
                      Objeto del Servicio
                    </h2>
                    <p className="text-base leading-relaxed text-slate-600 md:text-lg">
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
                          className="rounded-md border border-slate-200 bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-600"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              {/* --- GRID DE CONTENIDO (2 Columnas en Desktop) --- */}
              <div className="grid grid-cols-1 gap-0 md:grid-cols-2 md:gap-6">
                {/* Bloque: Precios */}
                <div className={sectionClass}>
                  <div className="mb-6 flex items-center gap-3">
                    <div className="rounded-lg bg-green-50 p-2 text-green-600">
                      <FiDollarSign className="h-5 w-5" />
                    </div>
                    <h2 className="text-lg font-bold text-slate-900 md:text-xl">
                      Precios y Disponibilidad
                    </h2>
                  </div>
                  <ul className="space-y-4 text-slate-600">
                    <li className="flex items-start gap-3">
                      <FiCheck className="mt-1 shrink-0 text-green-500" />
                      <span className="text-sm">
                        Los precios son dinámicos y pueden cambiar hasta la
                        emisión del boleto.
                      </span>
                    </li>
                    <li className="flex items-start gap-3">
                      <FiCheck className="mt-1 shrink-0 text-green-500" />
                      <span className="text-sm">
                        Las tarifas no se garantizan sin una confirmación
                        definitiva o voucher.
                      </span>
                    </li>
                    <li className="flex items-start gap-3">
                      <FiCheck className="mt-1 shrink-0 text-green-500" />
                      <span className="text-sm">
                        Los cupos promocionales son limitados.
                      </span>
                    </li>
                  </ul>
                </div>

                {/* Bloque: Pagos */}
                <div className={sectionClass}>
                  <div className="mb-6 flex items-center gap-3">
                    <div className="rounded-lg bg-blue-50 p-2 text-blue-600">
                      <FiCreditCard className="h-5 w-5" />
                    </div>
                    <h2 className="text-lg font-bold text-slate-900 md:text-xl">
                      Pagos y Cancelaciones
                    </h2>
                  </div>
                  <div className="space-y-4 text-slate-600">
                    <p className="text-sm">
                      Las reglas de juego las pone cada proveedor:
                    </p>
                    <div className="rounded-xl border border-slate-100 bg-slate-50 p-4 text-sm">
                      <strong>Importante:</strong> Algunas tarifas son{" "}
                      <span className="font-medium text-rose-600">
                        no reembolsables
                      </span>
                      . Te informaremos las condiciones específicas antes de que
                      pagues.
                    </div>
                    <p className="text-sm text-slate-500">
                      Cualquier devolución se tramitará según los tiempos y
                      procesos de la aerolínea u hotel.
                    </p>
                  </div>
                </div>

                {/* Bloque: Documentación */}
                <div className={sectionClass}>
                  <div className="mb-6 flex items-center gap-3">
                    <div className="rounded-lg bg-purple-50 p-2 text-purple-600">
                      <FiGlobe className="h-5 w-5" />
                    </div>
                    <h2 className="text-lg font-bold text-slate-900 md:text-xl">
                      Documentación de Viaje
                    </h2>
                  </div>
                  <p className="mb-4 text-sm text-slate-600">
                    Es tu responsabilidad contar con pasaporte vigente, visas y
                    vacunas necesarias.
                  </p>
                  <div className="flex items-start gap-3 rounded-lg border border-blue-100 bg-blue-50/50 p-3 text-sm text-blue-800">
                    <FiAlertCircle className="mt-0.5 shrink-0" />
                    <span>
                      Recomendación: Verifica los requisitos migratorios al
                      menos 60 días antes de viajar.
                    </span>
                  </div>
                </div>

                {/* Bloque: Responsabilidad */}
                <div className={sectionClass}>
                  <div className="mb-6 flex items-center gap-3">
                    <div className="rounded-lg bg-rose-50 p-2 text-rose-600">
                      <FiAlertTriangle className="h-5 w-5" />
                    </div>
                    <h2 className="text-lg font-bold text-slate-900 md:text-xl">
                      Limitación de Responsabilidad
                    </h2>
                  </div>
                  <p className="mb-4 text-sm text-slate-600">
                    No somos responsables por retrasos de aerolíneas, clima o
                    situaciones de fuerza mayor.
                  </p>
                  <div className="rounded-xl border border-slate-100 bg-slate-50 p-4">
                    <h4 className="mb-1 text-xs font-semibold text-slate-900 uppercase">
                      Fuerza Mayor
                    </h4>
                    <p className="text-xs text-slate-500">
                      Incluye desastres naturales, pandemias, huelgas o actos
                      gubernamentales fuera de nuestro control.
                    </p>
                  </div>
                </div>
              </div>

              {/* --- FOOTER DEL CONTENIDO (Uso del sitio & Modificaciones) --- */}
              <div className="grid grid-cols-1 gap-0 md:grid-cols-2 md:gap-6">
                {/* Uso */}
                <div className={sectionClass}>
                  <div className="flex gap-4">
                    <FiShield className="mt-1 h-6 w-6 text-slate-400" />
                    <div>
                      <h3 className="font-bold text-slate-900">
                        Uso Correcto del Sitio
                      </h3>
                      <p className="mt-1 text-sm text-slate-500">
                        Queda prohibido el scraping, extracción masiva de datos
                        o intentos de ataque al servidor.
                      </p>
                    </div>
                  </div>
                </div>

                {/* Modificaciones */}
                <div className={sectionClass}>
                  <div className="flex gap-4">
                    <FiRefreshCw className="mt-1 h-6 w-6 text-slate-400" />
                    <div>
                      <h3 className="font-bold text-slate-900">
                        Modificaciones
                      </h3>
                      <p className="mt-1 text-sm text-slate-500">
                        Podemos actualizar estos términos. Te notificaremos
                        cambios importantes vía email si estás suscrito.
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* --- CTA FINAL --- */}
              <div className="mt-12 border-t border-slate-100 px-6 pt-10 md:border-transparent md:px-0">
                <div className="flex flex-col items-center justify-between gap-8 rounded-2xl border border-slate-100 bg-white p-6 shadow-sm md:border-none md:bg-transparent md:p-0 md:shadow-none lg:flex-row">
                  <div className="max-w-lg text-center lg:text-left">
                    <h3 className="mb-2 text-2xl font-bold text-slate-900">
                      ¿Dudas sobre la letra pequeña?
                    </h3>
                    <p className="text-slate-500">
                      Estamos aquí para explicarte cualquier punto con total
                      transparencia antes de que reserves.
                    </p>
                  </div>

                  <div className="flex w-full shrink-0 flex-col gap-3 sm:w-auto sm:flex-row">
                    <button
                      type="button"
                      onClick={() => openWhatsApp(whatsappMsg)}
                      className="inline-flex items-center justify-center gap-2 rounded-xl bg-orange-600 px-6 py-3 font-medium text-white shadow-sm transition-colors hover:bg-orange-700 hover:shadow-md"
                    >
                      <FaWhatsapp className="h-5 w-5" />
                      Consultar en WhatsApp
                    </button>
                    <a
                      href={getPhoneHref()}
                      onClick={onPhoneClick}
                      className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-6 py-3 font-medium text-slate-700 transition-colors hover:bg-slate-100"
                    >
                      Llamar a Soporte
                    </a>
                  </div>
                </div>
              </div>

              <div className="pt-8 pb-4 text-center">
                <Link
                  to={ROUTES.home}
                  className="text-sm font-semibold text-slate-400 transition-colors hover:text-orange-600"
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
