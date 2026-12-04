import React from "react";
import { Link } from "react-router-dom";
import PageTransition from "../../../components/ui/PageTransition";
import UnifiedNav from "../../../components/layout/UnifiedNav";
import Footer from "../../home/components/Footer";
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

const CookiesPage = () => {
  const lastUpdate = "Agosto 2025";
  const { openWhatsApp, getPhoneHref, onPhoneClick, ToastPortal } =
    useContactActions();
  const { contactInfo } = useContactInfo();
  const whatsappMsg =
    "Hola, tengo dudas sobre su política de cookies. ¿Podrían brindarme más información?";

  // Clase reutilizable para consistencia de diseño
  // Móvil: Flush (plano) | Escritorio: Card (tarjeta flotante)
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
        <div className="flex min-h-screen flex-col bg-white font-sans selection:bg-purple-100 selection:text-purple-700 md:bg-slate-50">
          {/* --- HERO SECTION --- */}
          <div className="relative overflow-hidden border-b border-slate-100 bg-white pt-32 pb-12 md:border-none">
            <div className="relative mx-auto max-w-4xl px-6 text-center lg:px-8">
              <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-purple-100 bg-purple-50 px-3 py-1 text-xs font-bold tracking-wider text-purple-700 uppercase">
                <FaCookieBite className="h-3.5 w-3.5" />
                Transparencia Digital
              </div>

              <h1 className="mb-4 text-3xl font-extrabold tracking-tight text-slate-900 md:text-5xl">
                Política de Cookies
              </h1>

              <p className="mx-auto mb-6 max-w-2xl text-lg leading-relaxed text-slate-500">
                No usamos "magia negra", usamos tecnología para mejorar tu
                experiencia. Aquí te explicamos qué guardamos y para qué.
              </p>

              <div className="inline-block rounded-full border border-slate-200 bg-slate-50 px-4 py-1.5 text-sm font-medium text-slate-500">
                Última actualización: {lastUpdate}
              </div>
            </div>
          </div>

          {/* --- MAIN CONTENT --- */}
          <main className="relative z-20 flex-grow px-0 pb-24 md:-mt-6 md:px-6 lg:px-8">
            <div className="mx-auto max-w-6xl space-y-0 md:space-y-8">
              {/* --- BLOQUE 1: ¿QUÉ SON? --- */}
              <div className={sectionClass}>
                <div className="flex flex-col items-center gap-6 text-center md:flex-row md:items-start md:text-left">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-purple-50 text-2xl text-purple-600 md:h-16 md:w-16 md:text-3xl">
                    <FaCookieBite />
                  </div>
                  <div>
                    <h2 className="mb-2 text-xl font-bold text-slate-900">
                      ¿Qué son las Cookies?
                    </h2>
                    <p className="text-base leading-relaxed text-slate-600 md:text-lg">
                      Son pequeños archivos de texto que se guardan en tu
                      navegador cuando visitas nuestra web. No son virus ni
                      espías; funcionan como una "memoria" para recordar tus
                      preferencias (como tu idioma o moneda) y agilizar tu
                      próxima visita.
                    </p>
                  </div>
                </div>
              </div>

              {/* --- GRID (2 COLUMNAS) --- */}
              <div className="grid grid-cols-1 gap-0 md:grid-cols-2 md:gap-6">
                {/* Columna: Tipos de Cookies */}
                <div className={sectionClass}>
                  <div className="mb-6 flex items-center gap-3">
                    <div className="rounded-lg bg-indigo-50 p-2 text-indigo-600">
                      <FiLayers className="h-5 w-5" />
                    </div>
                    <h2 className="text-lg font-bold text-slate-900 md:text-xl">
                      Las que usamos
                    </h2>
                  </div>

                  <div className="space-y-5">
                    <div className="flex gap-4">
                      <div className="mt-1 h-fit w-fit shrink-0 rounded-full bg-blue-100 p-1 text-xs text-blue-600">
                        <FiShield />
                      </div>
                      <div>
                        <strong className="block text-sm text-slate-900">
                          Esenciales
                        </strong>
                        <p className="text-sm text-slate-500">
                          Imprescindibles para que la web funcione (seguridad,
                          navegación).
                        </p>
                      </div>
                    </div>
                    <div className="flex gap-4">
                      <div className="mt-1 h-fit w-fit shrink-0 rounded-full bg-amber-100 p-1 text-xs text-amber-600">
                        <FiLayers />
                      </div>
                      <div>
                        <strong className="block text-sm text-slate-900">
                          Analíticas
                        </strong>
                        <p className="text-sm text-slate-500">
                          Nos ayudan a entender qué secciones gustan más (Google
                          Analytics).
                        </p>
                      </div>
                    </div>
                    <div className="flex gap-4">
                      <div className="mt-1 h-fit w-fit shrink-0 rounded-full bg-emerald-100 p-1 text-xs text-emerald-600">
                        <FiToggleRight />
                      </div>
                      <div>
                        <strong className="block text-sm text-slate-900">
                          Preferencias
                        </strong>
                        <p className="text-sm text-slate-500">
                          Recuerdan tus elecciones previas.
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Columna: Gestión / Control */}
                <div className={sectionClass}>
                  <div className="mb-6 flex items-center gap-3">
                    <div className="rounded-lg bg-pink-50 p-2 text-pink-600">
                      <FiSettings className="h-5 w-5" />
                    </div>
                    <h2 className="text-lg font-bold text-slate-900 md:text-xl">
                      Tú tienes el control
                    </h2>
                  </div>

                  <p className="mb-6 text-sm text-slate-600">
                    Puedes configurar tu navegador para bloquear o eliminar las
                    cookies en cualquier momento.
                  </p>

                  <div className="rounded-xl border border-purple-100 bg-purple-50/50 p-5">
                    <h3 className="mb-2 flex items-center gap-2 text-sm font-semibold text-purple-900">
                      <FiCheck className="text-purple-600" /> Recomendación
                    </h3>
                    <p className="text-xs leading-relaxed text-purple-800/80">
                      Para la mejor experiencia de reserva, sugerimos mantener
                      activas las <strong>Esenciales</strong> y de{" "}
                      <strong>Preferencias</strong>. Si las bloqueas todas,
                      algunas funciones del sitio podrían fallar.
                    </p>
                  </div>
                </div>

                {/* Columna: Terceros */}
                <div className={sectionClass}>
                  <div className="mb-6 flex items-center gap-3">
                    <div className="rounded-lg bg-blue-50 p-2 text-blue-600">
                      <FiUsers className="h-5 w-5" />
                    </div>
                    <h2 className="text-lg font-bold text-slate-900 md:text-xl">
                      Cookies de Terceros
                    </h2>
                  </div>
                  <p className="mb-4 text-sm text-slate-600">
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
                        className="rounded-md border border-slate-200 bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-600"
                      >
                        {item}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Columna: Actualizaciones */}
                <div className={sectionClass}>
                  <div className="mb-6 flex items-center gap-3">
                    <div className="rounded-lg bg-orange-50 p-2 text-orange-600">
                      <FiBell className="h-5 w-5" />
                    </div>
                    <h2 className="text-lg font-bold text-slate-900 md:text-xl">
                      Cambios en la Política
                    </h2>
                  </div>
                  <div className="flex items-start gap-4">
                    <FiInfo className="mt-1 shrink-0 text-slate-400" />
                    <p className="text-sm text-slate-600">
                      Si realizamos cambios importantes en cómo usamos las
                      cookies, te avisaremos mediante un banner visible en la
                      web al menos 7 días antes.
                    </p>
                  </div>
                </div>
              </div>

              {/* --- CTA FINAL --- */}
              <div className="mt-12 border-t border-slate-100 px-6 pt-10 md:border-transparent md:px-0">
                <div className="flex flex-col items-center justify-between gap-8 rounded-2xl border border-slate-100 bg-white p-6 shadow-sm md:border-none md:bg-transparent md:p-0 md:shadow-none lg:flex-row">
                  <div className="max-w-lg text-center lg:text-left">
                    <h3 className="mb-2 text-2xl font-bold text-slate-900">
                      ¿Problemas técnicos?
                    </h3>
                    <p className="text-slate-500">
                      Si tienes dificultades navegando o dudas sobre tu
                      privacidad, nuestro equipo técnico está listo para
                      ayudarte.
                    </p>
                  </div>

                  <div className="flex w-full shrink-0 flex-col gap-3 sm:w-auto sm:flex-row">
                    <button
                      type="button"
                      onClick={() => openWhatsApp(whatsappMsg)}
                      className="inline-flex items-center justify-center gap-2 rounded-xl bg-purple-600 px-6 py-3 font-medium text-white shadow-sm transition-colors hover:bg-purple-700 hover:shadow-md"
                    >
                      <FaWhatsapp className="h-5 w-5" />
                      Soporte Técnico
                    </button>
                    <a
                      href={getPhoneHref()}
                      onClick={onPhoneClick}
                      className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-6 py-3 font-medium text-slate-700 transition-colors hover:bg-slate-100"
                    >
                      Llamar
                    </a>
                  </div>
                </div>
              </div>

              <div className="pt-8 pb-4 text-center">
                <Link
                  to={ROUTES.home}
                  className="text-sm font-semibold text-slate-400 transition-colors hover:text-purple-600"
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
