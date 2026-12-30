import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight, Check } from "lucide-react";
import defaultVideo from "/videos/destinations-hero.mp4";

const heroVideo1 = "/videos/video1.1.mp4";
const heroVideo2 = "/videos/video2.webm";
const heroVideo3 = "/videos/video3.webm";
import { useContactActions } from "@/shared/hooks/useContactActions";
import { usePrefersReducedMotion } from "@/shared/hooks/usePrefersReducedMotion";
import { ROUTES } from "@/app/routes";
import { cn } from "@/shared/utils/cn";

/** Un bloque de contenido del héroe, uno por pestaña. */
type ContenidoDelHeroe = {
  label: string;
  title: string;
  desc: string;
  features: string[];
  videoMp4: string;
  /** Hay pestañas sin webm: solo se emite la fuente cuando existe. */
  videoWebm: string | null;
  poster?: string;
};

const contentData = {
  mexico: {
    label: "México",
    title: "Explora México con Viadca",
    desc: "Vuelos y hoteles en los destinos más queridos: playas, pueblos mágicos y escapadas urbanas.",
    features: [
      "Paquetes con vuelo + hotel",
      "Traslados y seguros opcionales",
      "Pagos en meses con costo financiero",
    ],
    videoMp4: defaultVideo,
    videoWebm: heroVideo1,
    poster: "/videos/video1-poster.avif",
  },
  internacionales: {
    label: "Internacionales",
    title: "Aventura fuera de México",
    desc: "Circuitos y escapadas internacionales con operadores confiables y soporte en ruta.",
    features: [
      "Guías y traslados incluidos",
      "Reprogramaciones con el equipo Viadca",
      "Contacto 24/7",
    ],
    videoMp4: defaultVideo,
    videoWebm: heroVideo2,
  },
  destacados: {
    label: "Destacados",
    title: "Selección destacada por Viadca",
    desc: "Rutas favoritas de nuestra comunidad con tarifas negociadas y extras incluidos.",
    features: [
      "Tarifas especiales",
      "Bloqueos anticipados",
      "Bonos y upgrades sujetos a disponibilidad",
    ],
    videoMp4: defaultVideo,
    videoWebm: heroVideo3,
  },
  todos: {
    label: "Todos",
    title: "Explora todos los paquetes",
    desc: "Consulta el catálogo completo y encuentra tu próximo viaje en minutos.",
    features: [
      "Filtros por destino y fecha",
      "Opciones familiares y corporativas",
      "Asesoría de nuestro equipo",
    ],
    videoMp4: defaultVideo,
    videoWebm: null,
  },
};

/** Las pestañas que existen, derivadas del propio contenido. */
type ClaveDePestana = keyof typeof contentData;

const Hero = () => {
  const reducedMotion = usePrefersReducedMotion();
  const [activeTab, setActiveTab] = useState<ClaveDePestana>("mexico");
  const [cargarVideo, setCargarVideo] = useState(false);
  const [videoListo, setVideoListo] = useState(false);
  const mostrarVideo = cargarVideo && !reducedMotion;
  // El vídeo opaco encima: a partir de aquí el póster no se ve, pero se pinta.
  const videoTapaPoster = mostrarVideo && videoListo;
  const containerRef = useRef(null);
  const rightSideWrapperRef = useRef(null);
  const videoInnerRef = useRef(null);
  const overlayRef = useRef(null);
  const textRef = useRef(null);
  const leftContentRef = useRef(null);
  const leftContentInnerRef = useRef(null);
  const { openWhatsApp, onPhoneClick, getPhoneHref, ToastPortal } =
    useContactActions();

  useEffect(() => {
    if (reducedMotion) return;
    let cancelled = false;
    let started = false;
    let ctx: { revert: () => void } | null = null;
    const eventos: Array<keyof WindowEventMap> = [
      "scroll",
      "wheel",
      "touchstart",
      "keydown",
    ];

    const limpiarEventos = () => {
      for (const ev of eventos) {
        window.removeEventListener(ev, init);
      }
    };

    const init = () => {
      if (started || cancelled) return;
      started = true;
      limpiarEventos();

      void Promise.all([import("gsap"), import("gsap/ScrollTrigger")])
        .then(([{ default: gsap }, { ScrollTrigger }]) => {
          if (cancelled || !containerRef.current) return;
          gsap.registerPlugin(ScrollTrigger);
          /*
            El pin y la animación van en dos disparadores. En uno solo, cada
            `refresh()` renderiza la línea de tiempo entera hasta el final y de
            vuelta, por si la animación moviera el elemento fijado. Esta mueve a
            sus hijos, nunca al contenedor, así que ese trabajo se tiraba.

            No hace falta un `ScrollTrigger.refresh()` al terminar: crear un pin
            ya deja uno pedido para el fotograma siguiente.

            `refreshPriority` los mide antes que a los de las secciones, que al
            volver a la portada se crean primero: sin él se medían sin el hueco
            del pin y sus entradas corrían 2.250 px antes, sin que nadie las viera.
          */
          const fijarYAnimar = (end: string) => {
            const tramo = {
              trigger: containerRef.current,
              start: "top top",
              end,
              refreshPriority: 1,
            };
            const tl = gsap.timeline({ scrollTrigger: { ...tramo, scrub: 1 } });
            ScrollTrigger.create({ ...tramo, pin: true });
            return tl;
          };
          ctx = gsap.context(() => {
            const mm = gsap.matchMedia();
            mm.add("(min-width: 1024px)", () => {
              gsap.set(leftContentRef.current, {
                width: "0%",
                height: "100%",
                opacity: 0,
              });
              const tl = fijarYAnimar("+=250%");
              tl.to(videoInnerRef.current, {
                width: "95vw",
                height: "95vh",
                borderRadius: "0px",
                duration: 1,
              });
              tl.to(
                overlayRef.current,
                {
                  opacity: 1,
                  backdropFilter: "blur(16px)",
                  backgroundColor: "rgba(0,0,0,0.4)",
                  duration: 1,
                },
                ">-0.5",
              );
              tl.fromTo(
                textRef.current,
                { y: 50, opacity: 0 },
                { y: 0, opacity: 1, duration: 1 },
                "<",
              );
              tl.to(
                textRef.current,
                { y: -50, opacity: 0, duration: 0.5 },
                "+=0.2",
              );
              tl.addLabel("splitMove");
              tl.to(
                leftContentRef.current,
                { width: "50%", opacity: 1, duration: 2 },
                "splitMove",
              );
              tl.fromTo(
                leftContentInnerRef.current,
                { y: 50, opacity: 0 },
                { y: 0, opacity: 1, duration: 1.5 },
                "splitMove+=0.5",
              );
              tl.to(
                rightSideWrapperRef.current,
                { width: "50%", padding: "2rem", duration: 2 },
                "splitMove",
              );
              tl.to(
                videoInnerRef.current,
                {
                  width: "100%",
                  height: "70vh",
                  borderRadius: "32px",
                  duration: 2,
                },
                "splitMove",
              );
              tl.to(
                overlayRef.current,
                { opacity: 0, duration: 1 },
                "splitMove+=1",
              );
            });

            mm.add("(max-width: 1023px)", () => {
              gsap.set(leftContentRef.current, {
                width: "100%",
                height: "0%",
                opacity: 0,
              });
              const tl = fijarYAnimar("+=200%");

              tl.to(videoInnerRef.current, {
                width: "100%",
                height: "100vh",
                borderRadius: "0px",
                duration: 1,
              });
              tl.to(
                rightSideWrapperRef.current,
                { padding: "0px", duration: 1 },
                "<",
              );
              tl.to(
                overlayRef.current,
                {
                  opacity: 1,
                  backdropFilter: "blur(12px)",
                  backgroundColor: "rgba(0,0,0,0.4)",
                  duration: 1,
                },
                ">-0.5",
              );
              tl.fromTo(
                textRef.current,
                { y: 30, opacity: 0 },
                { y: 0, opacity: 1, duration: 1 },
                "<",
              );
              tl.to(textRef.current, { opacity: 0, duration: 0.5 }, "+=0.2");

              tl.addLabel("mobileSplit");

              tl.to(
                rightSideWrapperRef.current,
                { height: "35%", width: "100%", padding: "1rem", duration: 2 },
                "mobileSplit",
              );
              tl.to(
                videoInnerRef.current,
                {
                  width: "100%",
                  height: "100%",
                  borderRadius: "20px",
                  duration: 2,
                },
                "mobileSplit",
              );
              tl.to(
                leftContentRef.current,
                { height: "65%", width: "100%", opacity: 1, duration: 2 },
                "mobileSplit",
              );
              tl.fromTo(
                leftContentInnerRef.current,
                { y: 30, opacity: 0 },
                { y: 0, opacity: 1, duration: 1.5 },
                "mobileSplit+=0.5",
              );
              tl.to(
                overlayRef.current,
                { opacity: 0, duration: 1 },
                "mobileSplit+=1",
              );
            });
          }, containerRef);
        })
        .catch(() => {
          // Si falla la carga del chunk de animación, el hero sigue siendo usable sin scroll-pin.
        });
    };

    if (window.scrollY > 0) {
      init();
    } else {
      for (const ev of eventos) {
        window.addEventListener(ev, init, { passive: true, once: true });
      }
    }

    return () => {
      cancelled = true;
      limpiarEventos();
      ctx?.revert();
    };
  }, [reducedMotion]);

  useEffect(() => {
    const conexion = (
      navigator as Navigator & {
        connection?: { saveData?: boolean; effectiveType?: string };
      }
    ).connection;
    if (
      reducedMotion ||
      conexion?.saveData === true ||
      conexion?.effectiveType === "slow-2g" ||
      conexion?.effectiveType === "2g"
    ) {
      return;
    }

    if (window.matchMedia("(max-width: 1023px)").matches) {
      const eventosInteraccion: Array<keyof WindowEventMap> = [
        "scroll",
        "touchstart",
        "pointerdown",
        "keydown",
      ];
      const activar = () => {
        for (const ev of eventosInteraccion) {
          window.removeEventListener(ev, activar);
        }
        setCargarVideo(true);
      };
      for (const ev of eventosInteraccion) {
        window.addEventListener(ev, activar, { passive: true, once: true });
      }
      return () => {
        for (const ev of eventosInteraccion) {
          window.removeEventListener(ev, activar);
        }
      };
    }

    let timeoutId: number | null = null;
    const programar = () => {
      timeoutId = window.setTimeout(() => {
        timeoutId = null;
        setCargarVideo(true);
      }, 0);
    };

    if (document.readyState === "complete") {
      programar();
      return () => {
        if (timeoutId !== null) window.clearTimeout(timeoutId);
      };
    }

    window.addEventListener("load", programar, { once: true });
    return () => {
      window.removeEventListener("load", programar);
      if (timeoutId !== null) window.clearTimeout(timeoutId);
    };
  }, [reducedMotion]);

  const currentContent: ContenidoDelHeroe = contentData[activeTab];

  return (
    <div className="w-full overflow-x-hidden bg-card pt-30 corto:pt-20">
      <section className="relative mx-auto flex w-full max-w-375 flex-col items-center justify-center px-6 pt-4 pb-12 md:pt-10 md:pb-20 corto:pb-6">
        <div className="mb-4 flex w-full max-w-177 justify-center md:mb-0">
          <span className="block text-center text-[15px] font-bold tracking-wide text-fg uppercase amplio:text-[28px] amplio:-tracking-[0.14px]">
            Agencia de viajes
          </span>
        </div>
        <div className="mt-2 mb-8 w-full max-w-307.5 md:mt-4 md:mb-12">
          <h1 className="text-center text-[42px] leading-[1.05] font-medium tracking-tight text-fg amplio:text-[90px] amplio:leading-none amplio:-tracking-[2.7px]">
            Vive experiencias únicas <br /> y viaja tranquilo con Viadca
          </h1>
        </div>
        <div className="flex w-full max-w-full flex-row flex-wrap items-center justify-center gap-2 px-2 sm:px-0">
          <button
            type="button"
            onClick={() =>
              openWhatsApp(
                "Hola, quiero cotizar mi viaje con Viadca. ¿Me ayudas con opciones?",
              )
            }
            className="group inline-flex min-h-[46px] cursor-pointer items-center justify-center rounded-full border-2 border-fg bg-card px-4 py-2 text-xs leading-tight font-semibold whitespace-nowrap text-fg transition-colors duration-200 hover:bg-window sm:min-h-[48px] sm:px-5 sm:py-2.5 sm:text-sm md:px-6 md:py-3 md:text-base"
          >
            <span className="block transition-transform duration-300 group-hover:scale-[0.952]">
              Consultar en WhatsApp
            </span>
          </button>
          <a
            href={getPhoneHref()}
            onClick={onPhoneClick}
            className="group inline-flex min-h-[46px] cursor-pointer items-center justify-center rounded-full border-2 border-fg bg-fg px-4 py-2 text-xs leading-tight font-semibold whitespace-nowrap text-window transition-colors duration-200 hover:bg-fg sm:min-h-[48px] sm:px-5 sm:py-2.5 sm:text-sm md:px-6 md:py-3 md:text-base"
          >
            <span className="block transition-transform duration-300 group-hover:scale-[0.952]">
              Llamar ahora
            </span>
          </a>
        </div>
      </section>

      <div
        ref={containerRef}
        className={cn(
          "relative flex w-full flex-col items-stretch overflow-hidden bg-card lg:flex-row",
          reducedMotion ? "min-h-[70vh] lg:min-h-[80vh]" : "h-screen",
        )}
      >
        <div
          ref={leftContentRef}
          className={cn(
            "relative z-30 order-2 flex w-full flex-col justify-start overflow-hidden border-r border-border-subtle bg-card lg:order-1 lg:h-full lg:justify-center",
            reducedMotion
              ? "h-auto opacity-100 lg:w-1/2"
              : "h-0 opacity-0 lg:w-0",
          )}
        >
          <div
            ref={leftContentInnerRef}
            /*
              Con movimiento, el contenido mide desde el principio lo que medirá
              al final (el panel acaba en el 65 % del alto en móvil y en el 50 %
              del ancho en escritorio) y el panel, que recorta, lo destapa. Si
              midiera lo que el panel, el texto se recolocaría línea a línea en
              cada fotograma. El `0.5rem` es el hueco de la barra de scroll,
              que `vw` cuenta y el contenedor no.
            */
            className={cn(
              "mx-auto flex w-full max-w-xl flex-col justify-start px-6 py-8 lg:justify-center lg:px-12 lg:py-0",
              reducedMotion
                ? "h-full"
                : "h-[65vh] shrink-0 lg:h-full lg:w-[calc(50vw-0.5rem)]",
            )}
          >
            {/* TABS */}
            <div className="no-scrollbar mask-gradient -mx-2 mb-4 flex min-h-[56px] items-center gap-2 overflow-x-auto px-2 pb-3 lg:mb-8 lg:flex-wrap lg:pb-0">
              {(Object.keys(contentData) as ClaveDePestana[]).map((key) => (
                <button
                  key={key}
                  onClick={() => {
                    setActiveTab(key);
                    if (!reducedMotion) {
                      setCargarVideo(true);
                      setVideoListo(false);
                    }
                  }}
                  className={`inline-flex h-10 cursor-pointer items-center justify-center rounded-full border px-3 text-[11px] leading-none font-semibold whitespace-nowrap transition-all duration-200 sm:px-4 sm:text-sm ${
                    activeTab === key
                      ? "border-fg bg-fg text-window"
                      : "border-border-subtle bg-card text-fg hover:border-border-subtle"
                  }`}
                >
                  {contentData[key].label}
                </button>
              ))}
            </div>

            <div className="mb-4 hidden h-px w-full bg-divider lg:mb-8 lg:block"></div>

            <div className="space-y-4 lg:space-y-6">
              <h2 className="text-3xl leading-tight font-bold text-fg lg:text-5xl">
                {currentContent.title}
              </h2>
              <p className="text-base leading-relaxed text-muted lg:text-lg">
                {currentContent.desc}
              </p>

              <div>
                <p className="mb-2 pt-2 text-sm font-bold tracking-wide text-fg uppercase">
                  Te ayudamos con:
                </p>
                <ul className="space-y-2">
                  {currentContent.features.map(
                    (item: string, index: number) => (
                      <li
                        key={index}
                        className="flex items-start text-base font-medium text-fg"
                      >
                        <div className="mt-1 mr-3 shrink-0 rounded-full bg-fg p-0.5">
                          <Check className="h-3 w-3 text-white" />
                        </div>
                        {item}
                      </li>
                    ),
                  )}
                </ul>
              </div>

              <div className="pt-2">
                <Link
                  to={ROUTES.packages}
                  className="group inline-flex items-center text-base font-bold text-fg transition-all hover:underline lg:text-lg"
                >
                  Ver paquetes
                  <ArrowUpRight className="ml-2 h-4 w-4 transition-transform group-hover:translate-x-1 group-hover:-translate-y-1 lg:h-5 lg:w-5" />
                </Link>
              </div>
            </div>
          </div>
        </div>

        <div
          ref={rightSideWrapperRef}
          className={cn(
            "relative z-20 order-1 flex items-center justify-center p-4 lg:order-2",
            reducedMotion ? "w-full lg:w-1/2 lg:p-8" : "h-full grow lg:p-0",
          )}
        >
          <div
            ref={videoInnerRef}
            className={cn(
              "relative overflow-hidden rounded-card bg-black",
              reducedMotion
                ? "h-[45vh] w-full lg:h-[70vh]"
                : "h-full w-full lg:h-[80vh] lg:w-[85%]",
            )}
          >
            {currentContent.poster ? (
              <img
                src={currentContent.poster}
                alt=""
                aria-hidden="true"
                width={576}
                height={1024}
                loading="eager"
                decoding="async"
                fetchPriority="high"
                /*
                  La caja cambia de tamaño en cada fotograma del recorrido, y con
                  ella se volvía a escalar y rasterizar esta imagen **debajo de un
                  vídeo que la tapa entera**. Se oculta cuando acaba el fundido del
                  vídeo (500 ms), no antes, para que por detrás no asome el negro
                  de la caja.
                */
                className={cn(
                  "absolute inset-0 z-0 h-full w-full object-cover",
                  videoTapaPoster &&
                    "invisible transition-[visibility] delay-500 duration-0",
                )}
              />
            ) : null}
            {mostrarVideo ? (
              <video
                key={activeTab}
                autoPlay
                muted
                loop
                playsInline
                preload="metadata"
                poster={currentContent.poster}
                aria-hidden="true"
                onPlaying={() => setVideoListo(true)}
                // Si se rompe ya empezado, deja de tapar y vuelve el póster.
                onError={() => setVideoListo(false)}
                className={cn(
                  "absolute inset-0 z-0 h-full w-full object-cover transition-opacity duration-500",
                  videoListo || !currentContent.poster
                    ? "opacity-100"
                    : "opacity-0",
                )}
              >
                {currentContent.videoWebm ? (
                  <source
                    src={currentContent.videoWebm}
                    type={
                      currentContent.videoWebm.endsWith(".mp4")
                        ? "video/mp4"
                        : "video/webm"
                    }
                  />
                ) : null}
                {currentContent.videoMp4 ? (
                  <source src={currentContent.videoMp4} type="video/mp4" />
                ) : null}
              </video>
            ) : null}

            <div
              ref={overlayRef}
              className="pointer-events-none absolute inset-0 z-10 opacity-0"
              style={{ backdropFilter: "blur(0px)" }}
            ></div>

            {/*
              Centra el envoltorio, no el texto. La capa que anima GSAP mide así
              siempre lo mismo y se rasteriza una vez; cuando ella misma era el
              `inset-0`, heredaba el tamaño de la caja y se repintaba entera en
              cada fotograma.
            */}
            <div className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center">
              <div
                ref={textRef}
                className="w-max max-w-screen shrink-0 p-4 text-center opacity-0"
              >
                <h2 className="text-3xl leading-tight font-bold text-white drop-shadow-lg lg:text-6xl">
                  Planea tu siguiente viaje <br /> con Viadca.
                </h2>
              </div>
            </div>
          </div>
        </div>
      </div>
      <ToastPortal />
    </div>
  );
};

export default Hero;
