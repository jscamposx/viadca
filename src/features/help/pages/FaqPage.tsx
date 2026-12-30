import { useMemo } from "react";
import { Link } from "react-router-dom";
import {
  AnimatedSection,
  useSectionReveal,
} from "@/shared/hooks/useScrollAnimations";
import FaqSchema from "@/features/help/components/FaqSchema";
import { useSEO } from "@/shared/hooks/useSEO";
import Footer from "@/app/layout/Footer";
import { useContactInfo } from "@/shared/hooks/useContactInfo";
import { useRecordado } from "@/shared/hooks/useRecordado";
import UnifiedNav from "@/app/layout/UnifiedNav";
import { useContactActions } from "@/shared/hooks/useContactActions";
import { SITE_ORIGIN } from "@/shared/siteOrigin";

// Estructuramos las FAQs en categorías con preguntas y respuestas.
type CategoriaDeFaq = {
  id: string;
  title: string;
  description: string;
  faqs: { q: string; a: string }[];
};

const faqCategories: CategoriaDeFaq[] = [
  {
    id: "conoce-viadca",
    title: "Conoce Viadca Viajes",
    description:
      "Nuestra identidad, respaldo y por qué somos tu mejor elección.",
    faqs: [
      {
        q: "¿Quiénes son Viadca Viajes y qué experiencia tienen?",
        a: `Somos Viadca Viajes, una agencia de viajes establecida en Durango dedicada a diseñar y organizar aventuras memorables. Formamos parte de la red de Zafiro Tours, lo que nos permite combinar la atención cercana de una agencia local con el respaldo y poder de negociación de un gran grupo internacional.`,
      },
      {
        q: "¿Por qué debería reservar con Viadca Viajes en lugar de hacerlo por mi cuenta en internet?",
        a: `Ofrecemos asesoría experta y personalizada: analizamos tus preferencias, presupuesto y estilo de viaje para construir un itinerario a medida, nos encargamos de la logística completa y te brindamos asistencia humana antes, durante y después del viaje, algo que los portales masivos no ofrecen.`,
      },
      {
        q: "¿Qué significa que Viadca sea parte de Zafiro Tours?",
        a: `Nos otorga acceso a tarifas preferenciales, ofertas exclusivas y una red global de proveedores verificados, garantizando calidad, seguridad y respaldo financiero adicional para tus reservas.`,
      },
      {
        q: "¿Tienen una oficina física en Durango que pueda visitar?",
        a: `Sí. Estamos en Calle Mascareñas 803, Victoria de Durango Zona Centro Oriente, CP 34000, Durango, México. Puedes visitarnos para recibir asesoría personalizada y resolver todas tus dudas.`,
      },
      {
        q: "¿Están afiliados a asociaciones o cuentan con certificaciones?",
        a: "Sí, operamos bajo el paraguas de Zafiro Tours y seguimos estándares de calidad, seguridad y protección al consumidor del sector turístico. Esto te brinda respaldo adicional y transparencia.",
      },
      {
        q: "¿Cómo garantizan la selección de sus proveedores?",
        a: "Validamos reputación, cumplimiento legal, reseñas verificadas, políticas de seguridad y la calidad del servicio. Renovamos acuerdos y monitoreamos satisfacción post‑viaje para mantener sólo a los mejores.",
      },
    ],
  },
  {
    id: "destinos-paquetes",
    title: "Destinos y Paquetes",
    description: "Tipos de viajes, personalización y servicios especiales.",
    faqs: [
      {
        q: "¿Qué tipo de viajes y destinos ofrecen?",
        a: `Viajes nacionales por México, internacionales (Europa, Asia, Sudamérica, Norteamérica, Medio Oriente, África), cruceros y viajes temáticos como lunas de miel, ecoturismo, viajes familiares y gastronómicos.`,
      },
      {
        q: "¿Pueden organizar viajes a medida o personalizados?",
        a: `Sí. Creamos itinerarios a medida según tus intereses, ritmo, presupuesto y fechas. Seleccionamos hoteles, actividades y traslados específicos para una experiencia única.`,
      },
      {
        q: "¿Manejan paquetes de viaje para grupos, congresos o convenciones?",
        a: `Sí. Organizamos viajes de incentivos y corporativos, grupos familiares o de amigos y viajes de interés especial (estudiantes, clubes, etc.), gestionando tarifas grupales y logística integral.`,
      },
      {
        q: '¿Qué incluyen generalmente sus paquetes de viaje "todo incluido"?',
        a: `Normalmente: vuelos redondos, alojamiento, traslados aeropuerto-hotel, alimentos y bebidas, actividades/entretenimiento del hotel, impuestos y propinas (según paquete). Detallamos inclusiones exactas en cada cotización.`,
      },
      {
        q: "¿Ofrecen paquetes especiales para lunas de miel o bodas de destino?",
        a: `Sí. Diseñamos experiencias románticas con detalles especiales (cenas privadas, spa, excursiones) y coordinamos bodas de destino para la pareja e invitados.`,
      },
      {
        q: "¿Puedo combinar varios destinos o países en un mismo viaje?",
        a: "Sí. Diseñamos itinerarios multidestino optimizando conexiones, tiempos de traslado y presupuesto. Recomendamos planificar con antelación para asegurar disponibilidad.",
      },
      {
        q: "¿Incluyen experiencias locales auténticas?",
        a: "Podemos integrar clases culinarias, tours guiados por expertos locales, visitas exclusivas, actividades sostenibles y experiencias inmersivas fuera de lo masivo.",
      },
    ],
  },
  {
    id: "reservas-pagos",
    title: "Reservas, Pagos y Preparativos",
    description: "Cómo cotizar, métodos de pago y documentación necesaria.",
    faqs: [
      {
        q: "¿Cómo puedo solicitar una cotización para un viaje?",
        a: `Puedes hacerlo vía formulario web (viadca.app), teléfono (618-109-8565), WhatsApp o visitándonos en oficina. Un asesor te contactará para preparar una propuesta personalizada.`,
      },
      {
        q: "¿Qué métodos de pago aceptan? ¿Ofrecen meses sin intereses?",
        a: `Aceptamos transferencias, depósitos y tarjetas (Visa, MasterCard, American Express). Frecuentemente contamos con promociones de meses sin intereses con bancos participantes; consulta al cotizar.`,
      },
      {
        q: "¿Cuál es el proceso de reserva una vez que acepto la cotización?",
        a: `Pago inicial para asegurar espacios, confirmación de servicios (vuelos, hotel, tours), plan de pagos hasta la fecha límite y entrega final de documentos de viaje e itinerario.`,
      },
      {
        q: "¿Qué documentación necesito para mi viaje (pasaporte, visas)?",
        a: `Viajes nacionales: identificación oficial vigente. Internacionales: pasaporte con al menos 6 meses de vigencia al regreso; algunos destinos requieren visa. Te orientamos sobre requisitos pero es responsabilidad del viajero tramitar documentos.`,
      },
      {
        q: "¿Con cuánta anticipación debo reservar mi viaje?",
        a: `Internacionales largos: 6–9 meses (más en alta demanda). Cruceros: 8–12 meses. Nacionales: 2–4 meses (más para puentes/feriados). Reservar temprano mejora tarifas y disponibilidad.`,
      },
      {
        q: "¿Puedo congelar una tarifa mientras decido?",
        a: "En algunos servicios (vuelos o circuitos) podemos gestionar “opciones” de reserva por horas o pocos días. Depende del proveedor. Consúltalo al cotizar.",
      },
      {
        q: "¿Emitirán factura fiscal (CFDI)?",
        a: "Sí. Podemos emitir CFDI conforme a la normativa vigente en México. Facilítanos tus datos fiscales al confirmar tu reserva.",
      },
    ],
  },
  {
    id: "seguros-cancelaciones",
    title: "Seguros y Asistencia",
    description: "Protección, cambios y soporte durante el viaje.",
    faqs: [
      {
        q: "¿Es necesario contratar un seguro de viaje? ¿Ustedes lo ofrecen?",
        a: `Sí, lo recomendamos. Cubre asistencia médica, cancelación, interrupción, equipaje y soporte 24/7. Ofrecemos pólizas de compañías líderes adaptadas a tu viaje.`,
      },
      {
        q: "¿Cuál es su política de cancelación?",
        a: `Varía según proveedores (aerolíneas, hoteles, navieras). Antes del pago te entregamos condiciones y penalizaciones específicas para que tomes decisiones informadas.`,
      },
      {
        q: "¿Qué sucede si necesito hacer cambios en mi reserva después de haber pagado?",
        a: `La mayoría de cambios (fechas, nombres) son posibles, sujetos a políticas y cargos de proveedores y diferencias tarifarias. Contáctanos pronto para minimizar costos.`,
      },
      {
        q: "¿Qué tipo de asistencia ofrecen si tengo un problema durante mi viaje?",
        a: `Te damos contactos de emergencia y te apoyamos ante retrasos, incidencias médicas o cambios de último minuto, coordinando con proveedores y aseguradora.`,
      },
      {
        q: "¿El seguro cubre cancelación por enfermedad o COVID-19?",
        a: "Ofrecemos pólizas con coberturas médicas y de cancelación ampliadas (incluyendo COVID-19 según plan). Te detallamos exclusiones antes de comprar.",
      },
      {
        q: "¿Qué hago si se retrasa o cancela mi vuelo?",
        a: "Te asistimos coordinando alternativas con aerolínea, reemisión de cupones, cambios de tramos y reacomodos en itinerario para minimizar impacto.",
      },
    ],
  },
];

// Convertimos a items planos para Schema
const allFaqItems = faqCategories.flatMap((cat) =>
  cat.faqs.map((f) => ({ question: f.q, answer: f.a })),
);

export default function FaqPage() {
  useSEO({
    title: "Preguntas Frecuentes - Centro de Ayuda Viadca Viajes",
    description:
      "Centro de ayuda oficial de Viadca Viajes: respuestas a preguntas sobre reservas, destinos, pagos, seguros y asistencia para viajar con confianza desde Durango.",
    canonical: `${SITE_ORIGIN}/preguntas-frecuentes`,
  });

  const { contactInfo, loading: contactLoading } = useContactInfo();
  const { openWhatsApp, getPhoneHref, onPhoneClick, ToastPortal } =
    useContactActions();
  const whatsappMsg =
    "Hola, tengo dudas después de leer las Preguntas Frecuentes. ¿Podrían ayudarme?";

  const toc = useMemo(
    () => faqCategories.map((c) => ({ id: c.id, title: c.title })),
    [],
  );

  const handleFaqClick = (question: string) => {
    if (window && window.dispatchEvent) {
      const ev = new CustomEvent("faq:open", { detail: { question } });
      window.dispatchEvent(ev);
    }
  };

  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      {
        "@type": "ListItem",
        position: 1,
        name: "Inicio",
        item: `${SITE_ORIGIN}/`,
      },
      {
        "@type": "ListItem",
        position: 2,
        name: "Preguntas Frecuentes",
        item: `${SITE_ORIGIN}/preguntas-frecuentes`,
      },
    ],
  };

  return (
    <>
      <UnifiedNav
        transparentOnTop={false}
        sectionLinks={toc.map((t) => ({ id: t.id, label: t.title }))}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />
      <main
        id="main-content"
        className="min-h-dvh bg-window px-4 pt-24 pb-12 sm:px-6 sm:pt-28 sm:pb-16 lg:px-8 lg:pt-28 lg:pb-20"
      >
        <div className="mx-auto grid max-w-7xl gap-10 lg:grid-cols-4">
          {/* Sidebar índice */}
          <aside className="hidden lg:col-span-1 lg:block">
            <nav aria-label="Índice FAQs" className="sticky top-28 space-y-4">
              <h2 className="text-sm font-semibold tracking-wide text-muted uppercase">
                Categorías
              </h2>
              <ul className="space-y-2 text-sm">
                {toc.map((item) => (
                  <li key={item.id}>
                    <Link
                      to={`#${item.id}`}
                      className="block rounded-control px-3 py-2 text-fg transition hover:bg-window hover:text-accent focus-visible:ring-2 focus-visible:ring-accent/30 focus-visible:outline-none"
                    >
                      {item.title}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          </aside>

          {/* Contenido principal */}
          <div className="min-w-0 space-y-16 lg:col-span-3">
            <header className="max-w-3xl space-y-6 lg:mt-8">
              <AnimatedSection animation="fadeInUp">
                <p className="text-sm font-semibold tracking-wide text-accent uppercase">
                  Centro de Ayuda
                </p>
                <h1 className="text-4xl leading-tight font-bold text-fg sm:text-5xl">
                  Preguntas Frecuentes
                </h1>
                <p className="text-lg text-muted">
                  Encuentra respuestas claras sobre cómo planificamos,
                  personalizamos y protegemos tu viaje. Información fiable,
                  actualizada y optimizada para ayudarte rápido.
                </p>
              </AnimatedSection>
            </header>

            {/* Navegación de categorías para mobile */}
            <div className="-mt-2 lg:hidden">
              <div className="no-scrollbar flex gap-2 overflow-x-auto py-2 pr-2">
                {toc.map((item) => (
                  <Link
                    key={item.id}
                    to={`#${item.id}`}
                    className="shrink-0 rounded-full bg-window px-3 py-1.5 text-sm text-fg ring-1 ring-border-subtle hover:bg-accent/10 hover:text-accent hover:ring-accent/30"
                  >
                    {item.title}
                  </Link>
                ))}
              </div>
            </div>

            {faqCategories.map((cat) => (
              <FaqCategorySection
                key={cat.id}
                cat={cat}
                onFaqClick={handleFaqClick}
              />
            ))}
          </div>
        </div>

        {/* JSON-LD para SEO */}
        <FaqSchema items={allFaqItems} />

        {/* --- CTA DE CONTACTO: DISEÑO LIMPIO Y ABIERTO --- */}
        <section className="mx-auto mt-24 max-w-7xl border-t border-border-subtle pt-12">
          <div className="flex flex-col items-start justify-between gap-8 lg:flex-row lg:items-center lg:gap-12">
            <div className="max-w-2xl space-y-5">
              <h2 className="text-3xl leading-tight font-bold text-fg">
                ¿Aún necesitas ayuda?
              </h2>
              <p className="text-base leading-relaxed text-muted sm:text-lg">
                Escríbenos y un asesor te responderá personalmente para
                planificar tu viaje o aclarar cualquier duda que no encontraste
                arriba.
              </p>

              {/* Badges simples y elegantes */}
              <ul className="flex flex-wrap gap-3">
                <li className="inline-flex items-center gap-2 rounded-full border border-border-subtle bg-window px-3 py-1.5 text-xs font-medium text-fg">
                  <span className="h-1.5 w-1.5 rounded-full bg-accent-bg" />
                  Asesoría personalizada
                </li>
                <li className="inline-flex items-center gap-2 rounded-full border border-border-subtle bg-window px-3 py-1.5 text-xs font-medium text-fg">
                  <span className="h-1.5 w-1.5 rounded-full bg-destructive-bg" />
                  Respuestas rápidas
                </li>
                <li className="inline-flex items-center gap-2 rounded-full border border-border-subtle bg-window px-3 py-1.5 text-xs font-medium text-fg">
                  <span className="h-1.5 w-1.5 rounded-full bg-accent-bg" />
                  Experiencia en viajes
                </li>
              </ul>
            </div>

            <div className="flex w-full shrink-0 flex-col gap-4 sm:w-auto sm:flex-row">
              <button
                type="button"
                onClick={() => openWhatsApp(whatsappMsg)}
                className="inline-flex items-center justify-center gap-2 rounded-card bg-accent-bg px-6 py-3.5 font-medium text-white transition-all duration-200 hover:-translate-y-0.5 hover:bg-accent-bg"
              >
                <svg
                  className="h-5 w-5"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M3 8l7.89 4.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
                  />
                </svg>
                WhatsApp
              </button>
              <a
                href={getPhoneHref()}
                onClick={onPhoneClick}
                className="inline-flex items-center justify-center gap-2 rounded-card border border-border-subtle bg-card px-6 py-3.5 font-medium text-fg transition-all duration-200 hover:border-border-subtle hover:bg-window"
              >
                <svg
                  className="h-5 w-5 text-muted group-hover:text-muted"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z"
                  />
                </svg>
                Llamar / Copiar
              </a>
            </div>
          </div>
        </section>
      </main>
      <Footer contactInfo={contactInfo} contactLoading={contactLoading} />
      <ToastPortal />
    </>
  );
}

// Subcomponente para manejar la animación por sección y escalonado de preguntas
function FaqCategorySection({
  cat,
  onFaqClick,
}: {
  cat: CategoriaDeFaq;
  onFaqClick: (pregunta: string) => void;
}) {
  const [sectionRef, visible] = useSectionReveal({
    threshold: 0.05,
    rootMargin: "0px 0px -10% 0px",
  });
  const [abiertas, setAbiertas] = useRecordado<string[]>(`ayuda-${cat.id}`, []);
  const alternar = (pregunta: string, abierta: boolean) => {
    // Al volver nacen ya abiertas, y el navegador avisa igual: eso no es abrirlas.
    if (abierta === abiertas.includes(pregunta)) return;
    setAbiertas((previas) =>
      abierta
        ? [...previas, pregunta]
        : previas.filter((otra) => otra !== pregunta),
    );
    if (abierta) onFaqClick(pregunta);
  };
  return (
    <section
      ref={sectionRef}
      id={cat.id}
      aria-labelledby={`${cat.id}-heading`}
      className="scroll-mt-24 space-y-8 sm:scroll-mt-28"
    >
      <AnimatedSection
        animation="fadeInUp"
        className="space-y-3"
        forceVisible={visible}
      >
        <h2
          id={`${cat.id}-heading`}
          className="text-2xl font-bold text-fg sm:text-3xl"
        >
          {cat.title}
        </h2>
        <p className="max-w-2xl text-muted">{cat.description}</p>
      </AnimatedSection>
      <div className="space-y-4">
        {cat.faqs.map((f, idx) => (
          <AnimatedSection
            key={idx}
            animation="fadeInUp"
            forceVisible={visible}
            stagger={90}
            index={idx}
          >
            <details
              className="group overflow-hidden rounded-card border border-border-subtle bg-card transition-all duration-300 hover:border-accent/25"
              open={abiertas.includes(f.q)}
              onToggle={(e) => alternar(f.q, e.currentTarget.open)}
            >
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 px-5 py-4 select-none focus-visible:outline-none sm:px-6">
                <h3 className="text-base font-semibold text-fg transition-colors group-hover:text-accent sm:text-lg">
                  {f.q}
                </h3>
                <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-window text-muted ring-1 ring-border-subtle transition-all duration-300 group-open:rotate-180 group-hover:bg-accent/10 group-hover:text-accent group-hover:ring-accent/30">
                  <svg
                    className="h-4 w-4"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                    aria-hidden="true"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M19 9l-7 7-7-7"
                    />
                  </svg>
                </span>
              </summary>
              <div className="-mt-1 px-5 pb-5 sm:px-6">
                <p className="border-t border-border-subtle pt-3 text-sm leading-relaxed whitespace-pre-line text-muted sm:text-base">
                  {f.a}
                </p>
              </div>
            </details>
          </AnimatedSection>
        ))}
      </div>
    </section>
  );
}
