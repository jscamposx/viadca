import { useRef, useState } from "react";
import { Plus, X } from "lucide-react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { useBodyScrollLock } from "@/shared/hooks/useBodyScrollLock";
import { usePrefersReducedMotion } from "@/shared/hooks/usePrefersReducedMotion";

gsap.registerPlugin(ScrollTrigger);

/** Un bloque de la seccion, con el detalle que abre su modal. */
type Caracteristica = {
  id: string;
  title: string;
  description: string;
  image: string;
  alt: string;
  modalDetails?: { headline: string; text: string }[];
};

const FEATURES_DATA: Caracteristica[] = [
  {
    id: "tailor",
    title: "Viajes a tu medida",
    description:
      "Diseñamos tu viaje con vuelos, hotel y traslados ajustados a fechas, presupuesto y preferencias.",
    image: "/HomePage/feat-medida.avif",
    alt: "Planeación de viaje con mapas y maletas",
    modalDetails: [
      {
        headline: "Itinerarios personalizados",
        text: "Escogemos horarios y conexiones cómodas con proveedores confiables.",
      },
      {
        headline: "Flexibilidad",
        text: "Opciones con cambios permitidos y políticas claras antes de pagar.",
      },
      {
        headline: "Ajustes y upgrades",
        text: "Revisamos opciones de categoría de hotel, traslados privados y asistencia en aeropuerto para mejorar tu experiencia.",
      },
    ],
  },
  {
    id: "docs",
    title: "Asesoría y documentación",
    description:
      "Te indicamos qué visas, seguros y requisitos sanitarios necesitas antes de viajar.",
    image: "/HomePage/feat-documentacion.avif",
    alt: "Documentación de viaje y pasaportes",
    modalDetails: [
      {
        headline: "Revisión de requisitos",
        text: "Validamos pasaporte, visas y vacunas según tu destino.",
      },
      {
        headline: "Seguros de viaje",
        text: "Coberturas médicas, equipaje y cancelación recomendadas para tu ruta.",
      },
      {
        headline: "Checklists y recordatorios",
        text: "Enviamos recordatorios de check-in, visados electrónicos y tiempos de llegada al aeropuerto.",
      },
    ],
  },
  {
    id: "care",
    title: "Soporte dedicado 24/7",
    description:
      "Acompañamiento de nuestro equipo antes, durante y después del viaje para ajustes, reprogramaciones o emergencias.",
    image: "/HomePage/feat-asesoria.avif",
    alt: "Asesoría de viaje personalizada",
    modalDetails: [
      {
        headline: "Gestión de cambios",
        text: "Te ayudamos con vuelos, hoteles y traslados cuando surgen imprevistos.",
      },
      {
        headline: "Comunicación clara",
        text: "Canales directos por WhatsApp y teléfono con tiempos de respuesta rápidos.",
      },
      {
        headline: "Seguimiento en destino",
        text: "Confirmamos servicios clave (traslados, tours) y damos soporte en español durante el viaje.",
      },
    ],
  },
  {
    id: "perks",
    title: "Beneficios y pagos flexibles",
    description:
      "Accede a promos, pagos en meses con costo financiero y tarifas negociadas para maximizar tu presupuesto.",
    image: "/HomePage/feat-pagos.avif",
    alt: "Pagos y beneficios para viajes",
    modalDetails: [
      {
        headline: "Financiamiento",
        text: "Pagos en meses con costo financiero y anticipos para asegurar tu lugar.",
      },
      {
        headline: "Tarifas negociadas",
        text: "Mejores condiciones con hoteles, tours y cruceros aliados.",
      },
      {
        headline: "Extras y amenidades",
        text: "Buscamos upgrades, desayunos incluidos o late check-out según disponibilidad del proveedor.",
      },
    ],
  },
];

const FeatureModal = ({
  feature,
  onClose,
}: {
  feature: Caracteristica;
  onClose: () => void;
}) => {
  const reducedMotion = usePrefersReducedMotion();
  const containerRef = useRef<HTMLDivElement>(null);
  const backdropRef = useRef<HTMLButtonElement>(null);
  const modalRef = useRef<HTMLDivElement>(null);
  const isClosing = useRef(false);

  useGSAP(
    () => {
      if (reducedMotion) return;
      gsap.fromTo(
        backdropRef.current,
        { opacity: 0 },
        { opacity: 1, duration: 0.3 },
      );
      gsap.fromTo(
        modalRef.current,
        { y: "100%" },
        { y: "0%", duration: 0.5, ease: "power3.out" },
      );
    },
    {
      scope: containerRef,
      dependencies: [reducedMotion],
      revertOnUpdate: true,
    },
  );

  const handleClose = () => {
    if (isClosing.current) return;
    isClosing.current = true;
    if (reducedMotion) {
      onClose();
      return;
    }
    const tl = gsap.timeline({ onComplete: onClose });
    tl.to(modalRef.current, { y: "100%", duration: 0.4, ease: "power3.in" });
    tl.to(backdropRef.current, { opacity: 0, duration: 0.4 }, "<");
  };

  useBodyScrollLock(true);

  if (!feature) return null;

  return (
    <div
      ref={containerRef}
      className="fixed inset-0 z-100 flex items-end justify-center md:items-center"
    >
      <button
        type="button"
        ref={backdropRef}
        aria-label="Cerrar"
        onClick={handleClose}
        className="absolute inset-0 cursor-pointer bg-black/60 backdrop-blur-[2px]"
      />
      <div
        ref={modalRef}
        className="relative flex h-full w-full flex-col overflow-hidden bg-card will-change-transform md:h-[92dvh] md:w-[96%] md:max-w-375 md:rounded-card"
      >
        <div className="flex shrink-0 items-start justify-between bg-card px-8 pt-10 pb-8 md:px-16 md:pt-14">
          <h2 className="max-w-4xl text-3xl font-bold tracking-tight text-fg md:text-5xl">
            {feature.title}
          </h2>
          <button
            onClick={handleClose}
            className="-mt-2 -mr-2 rounded-full p-3 transition-colors hover:bg-divider"
          >
            <X className="h-8 w-8 text-fg" />
          </button>
        </div>
        <div className="custom-scrollbar flex-1 overflow-y-auto px-8 pb-16 md:px-16">
          <div className="mt-8 grid grid-cols-1 gap-x-24 gap-y-12 md:grid-cols-2">
            {feature.modalDetails &&
              feature.modalDetails.map((item, idx) => (
                <div
                  key={idx}
                  className="flex flex-col gap-4 border-t border-border-subtle pt-8"
                >
                  <h4 className="text-lg leading-snug font-bold text-fg">
                    {item.headline}
                  </h4>
                  <p className="text-[17px] leading-relaxed font-light text-muted">
                    {item.text}
                  </p>
                </div>
              ))}
          </div>
          <div className="h-20"></div>
        </div>
      </div>
    </div>
  );
};

const Features = () => {
  const reducedMotion = usePrefersReducedMotion();
  const containerRef = useRef(null);
  const [selectedFeature, setSelectedFeature] = useState<Caracteristica | null>(
    null,
  );

  useGSAP(
    () => {
      if (reducedMotion) return;
      const rows = gsap.utils.toArray<HTMLElement>(".feature-card");
      rows.forEach((row) => {
        gsap.fromTo(
          row,
          { opacity: 0, y: 30 },
          {
            opacity: 1,
            y: 0,
            duration: 0.6,
            ease: "power2.out",
            scrollTrigger: {
              trigger: row,
              start: "top 85%",
              toggleActions: "play none none reverse",
            },
          },
        );
      });
    },
    {
      scope: containerRef,
      dependencies: [reducedMotion],
      revertOnUpdate: true,
    },
  );

  return (
    <>
      <section
        ref={containerRef}
        className="w-full bg-card px-6 py-24 md:px-12 corto:py-10"
      >
        <div className="mx-auto max-w-375">
          <div className="mb-16">
            <h2 className="mx-automax-w-375 text-center text-4xl leading-[1.05] tracking-[-0.02em] text-fg md:text-[64px]">
              Viaja con respaldo total en cada etapa
            </h2>
          </div>

          <div className="mt-16 border-t border-border-subtle"></div>

          <div className="flex flex-col">
            {FEATURES_DATA.map((feature, index) => (
              <div key={feature.id || index} className="feature-card group">
                {/* Once huecos de `gap-x-20` suman 880 px: no caben hasta `lg`. */}
                <div
                  className={`grid grid-cols-1 items-start gap-y-8 py-14 md:grid-cols-12 md:gap-x-10 lg:gap-x-20 ${
                    index !== 0 ? "border-t border-border-subtle" : ""
                  }`}
                >
                  <div className="col-span-1 w-full md:col-span-5">
                    <button
                      type="button"
                      aria-label={`Ver detalle: ${feature.title}`}
                      onClick={() => setSelectedFeature(feature)}
                      className="aspect-video w-full max-w-130 cursor-pointer overflow-hidden rounded-card bg-window focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                    >
                      <img
                        src={feature.image}
                        alt={feature.alt}
                        loading="lazy"
                        decoding="async"
                        className="h-full w-full transform object-cover transition-transform duration-700 hover:scale-105"
                      />
                    </button>
                  </div>

                  <div className="col-span-1 flex flex-col justify-start md:col-span-7">
                    <h3 className="mb-0 text-2xl leading-tight font-semibold text-fg">
                      {feature.title}
                    </h3>

                    <p className="mt-4 max-w-130 text-base leading-relaxed text-muted">
                      {feature.description}
                    </p>

                    <div className="mt-6">
                      <button
                        onClick={() => setSelectedFeature(feature)}
                        className="inline-flex items-center text-base font-bold text-fg decoration-2 underline-offset-4 transition-all hover:text-fg hover:underline"
                      >
                        Más información{" "}
                        <Plus className="ml-1 h-4 w-4 stroke-3" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {selectedFeature && (
        <FeatureModal
          feature={selectedFeature}
          onClose={() => setSelectedFeature(null)}
        />
      )}
    </>
  );
};

export default Features;
