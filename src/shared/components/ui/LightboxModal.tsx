import {
  useCallback,
  useEffect,
  useEffectEvent,
  useRef,
  useState,
} from "react";
import type { Touch as ReactTouch, TouchEvent as ReactTouchEvent } from "react";
import { createPortal } from "react-dom";

import { useBodyScrollLock } from "@/shared/hooks/useBodyScrollLock";
import useCierreAnimado from "@/shared/hooks/useCierreAnimado";
import { cn } from "@/shared/utils/cn";
import {
  FiX,
  FiChevronLeft,
  FiChevronRight,
  FiZoomIn,
  FiZoomOut,
} from "react-icons/fi";

// LightboxModal: visor a pantalla completa, accesible y sin dependencias externas
// Props:
// - images: string[] (URLs ya resueltas)
// - startIndex: number
// - isOpen: boolean
// - onClose: () => void
// - onIndexChange?: (index: number) => void
// - instantaneo?: boolean
export type LightboxModalProps = {
  /** URLs ya resueltas. */
  images?: string[];
  startIndex?: number;
  isOpen?: boolean;
  onClose?: () => void;
  onIndexChange?: (index: number) => void;
  /** Se abre o se cierra sin animarse. Se mira solo cuando cambia `isOpen`. */
  instantaneo?: boolean;
};

/**
 * Un elemento es alcanzable con el tabulador solo si **ni el ni ninguno de
 * sus ancestros** esta oculto.
 *
 * El recorrido no es decorativo, y esto se midio en el navegador:
 * `getComputedStyle` de un hijo dentro de un padre con `display: none`
 * devuelve el display **propio del hijo** —`flex`, no `none`—. Mirar solo
 * el elemento daba por visibles las dos flechas de la pareja oculta, que
 * es justo el defecto que se queria evitar: paradas de tabulador en
 * controles que no se ven.
 *
 * `offsetParent === null` lo resolveria en el navegador, pero en jsdom es
 * **siempre** null y dejaria la lista vacia, con lo que las pruebas del
 * trap pasarian sin comprobar nada. El recorrido funciona en los dos
 * sitios: sin CSS cargado, nada esta oculto y pasan todos.
 */
const esVisible = (nodo: HTMLElement, tope: HTMLElement): boolean => {
  let actual: HTMLElement | null = nodo;
  while (actual) {
    const estilo = getComputedStyle(actual);
    if (estilo.display === "none" || estilo.visibility === "hidden") {
      return false;
    }
    if (actual === tope) break;
    actual = actual.parentElement;
  }
  return true;
};

export default function LightboxModal({
  images = [],
  startIndex = 0,
  isOpen = false,
  onClose,
  onIndexChange,
  instantaneo = false,
}: LightboxModalProps) {
  const [index, setIndex] = useState(startIndex);
  const dialogoRef = useRef<HTMLDivElement>(null);
  const { montado, cerrando } = useCierreAnimado(isOpen, dialogoRef);
  const [sinAnimar, setSinAnimar] = useState(instantaneo);
  const [scale, setScale] = useState(1);
  const [translate, setTranslate] = useState({ x: 0, y: 0 });
  const lastTouchRef = useRef(0);
  const pinchRef = useRef({
    active: false,
    dist: 0,
    startScale: 1,
    x: 0,
    y: 0,
  });
  const panRef = useRef({ dragging: false, x: 0, y: 0 });
  const gestureRef = useRef({
    startX: 0,
    startY: 0,
    isSwiping: false,
    moved: false,
  });

  const [prevIsOpen, setPrevIsOpen] = useState(isOpen);
  const [prevStartIndex, setPrevStartIndex] = useState(startIndex);
  if (isOpen !== prevIsOpen || startIndex !== prevStartIndex) {
    setPrevIsOpen(isOpen);
    setPrevStartIndex(startIndex);
    if (isOpen !== prevIsOpen) setSinAnimar(instantaneo);
    // Al cerrarse, sale con la foto que tenía.
    if (isOpen) setIndex(startIndex);
  }

  const goPrev = useCallback(() => {
    if (images.length === 0) return;
    const siguiente = (index - 1 + images.length) % images.length;
    setIndex(siguiente);
    onIndexChange?.(siguiente);
  }, [index, images.length, onIndexChange]);

  const goNext = useCallback(() => {
    if (images.length === 0) return;
    const siguiente = (index + 1) % images.length;
    setIndex(siguiente);
    onIndexChange?.(siguiente);
  }, [index, images.length, onIndexChange]);

  useBodyScrollLock(montado);

  const alPulsarTecla = useEffectEvent((e: KeyboardEvent) => {
    // Alt+← es «atrás» en el teclado, no la foto anterior.
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    if (e.key === "Escape") onClose?.();
    if (e.key === "ArrowRight") goNext();
    if (e.key === "ArrowLeft") goPrev();
  });

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => alPulsarTecla(e);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [isOpen]);

  /**
   * Foco: atrapar dentro, entrar al abrir, devolver al cerrar.
   *
   * El contenedor ya declaraba `role="dialog" aria-modal="true"`, y eso es
   * una **promesa** que el comportamiento no cumplia: `aria-modal` le dice
   * a un lector de pantalla que lo de fuera es inerte, pero no hace que
   * Tab se pare. Un usuario de teclado tabulaba del visor a los enlaces de
   * la pagina de detras, que siguen ahi y no se ven.
   *
   * **Por que a mano y no con la primitiva `Dialog` de Radix**, que es lo
   * que dice la excepcion razonada 3: convertir este componente es
   * reestructurar un widget de gestos —pinza, arrastre y doble toque—, y lo
   * que estaba roto era el foco, no el resto. Si algun dia este visor se
   * lleva a Radix, este efecto se borra entero.
   *
   * **Filtra por estilo computado a proposito.** Las flechas estan
   * **duplicadas** —una pareja `hidden md:flex` y otra `md:hidden`—, asi
   * que a cualquier ancho hay dos botones en el DOM con `display: none`.
   * Sin el filtro, Tab pararia en controles invisibles, que es justo el
   * defecto que la nota de accesibilidad describe. En jsdom no hay CSS
   * cargado, asi que alli pasan todos: el recuento real se midio en el
   * navegador, y las pruebas fijan que el ciclo **envuelve**.
   */
  useEffect(() => {
    if (!montado) return;
    const previo = document.activeElement;
    const ancho = window.innerWidth;
    const dialogo = dialogoRef.current;

    const enfocables = () => {
      if (!dialogo) return [];
      const nodos = dialogo.querySelectorAll<HTMLElement>(
        'button:not([disabled]), [href], input, select, textarea, [tabindex]:not([tabindex="-1"])',
      );
      return [...nodos].filter((n) => esVisible(n, dialogo));
    };

    enfocables()[0]?.focus();

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== "Tab") return;
      const lista = enfocables();
      const primero = lista[0];
      const ultimo = lista[lista.length - 1];
      if (!primero || !ultimo) {
        e.preventDefault();
        return;
      }
      const activo = document.activeElement;
      const dentro = activo instanceof Node && dialogo?.contains(activo);
      if (e.shiftKey && (activo === primero || !dentro)) {
        e.preventDefault();
        ultimo.focus();
      } else if (!e.shiftKey && (activo === ultimo || !dentro)) {
        e.preventDefault();
        primero.focus();
      }
    };

    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      // Sin mover la página: puede estar en otro sitio que al abrirlo. Salvo si se
      // giró el teléfono, que cambia el alto de todo lo que hay por encima.
      if (previo instanceof HTMLElement) {
        previo.focus({ preventScroll: window.innerWidth === ancho });
      }
    };
  }, [montado]);

  /**
   * Alternar zoom. Es la misma accion del doble clic y del boton de la
   * barra: el doble clic no se podia ejecutar sin raton, y era la unica
   * forma de ampliar.
   */
  const toggleZoom = () => {
    const siguiente = scale > 1 ? 1 : 2;
    setScale(siguiente);
    if (siguiente === 1) setTranslate({ x: 0, y: 0 });
  };

  // Gestos para mobile: swipe, pinch-to-zoom, double tap
  const getTouchDistance = (t1: ReactTouch, t2: ReactTouch) => {
    const dx = t1.clientX - t2.clientX;
    const dy = t1.clientY - t2.clientY;
    return Math.sqrt(dx * dx + dy * dy);
  };

  const handleTouchStart = (e: ReactTouchEvent<HTMLDivElement>) => {
    pinchRef.current.active = false;
    const dedo = e.touches[0];
    if (!dedo) return;
    // Con otro dedo puesto ni se desliza ni es un toque, aunque no se muevan.
    const solo = e.touches.length === 1;
    gestureRef.current = {
      startX: dedo.clientX,
      startY: dedo.clientY,
      isSwiping: solo,
      moved: !solo,
    };
    panRef.current.dragging = scale > 1; // solo pan cuando zoom>1
    panRef.current.x = translate.x;
    panRef.current.y = translate.y;
  };

  const handleTouchMove = (e: ReactTouchEvent<HTMLDivElement>) => {
    const dedo1 = e.touches[0];
    const dedo2 = e.touches[1];
    if (dedo1 && dedo2) {
      const newDist = getTouchDistance(dedo1, dedo2);
      // La pinza empieza aqui y no en `handleTouchStart`, que no se entera del
      // segundo dedo si cae fuera de la foto. Deja de ser deslizar: si no, al
      // levantarlos cambiaba de foto.
      if (!pinchRef.current.active) {
        pinchRef.current = {
          active: true,
          dist: newDist,
          startScale: scale,
          ...translate,
        };
        gestureRef.current.isSwiping = false;
        gestureRef.current.moved = true;
      }
      const { dist, startScale, x, y } = pinchRef.current;
      const newScale = Math.min(3, Math.max(1, (newDist / dist) * startScale));
      // Al encoger vuelve a su sitio a la vez que a su tamaño. Si no, arrastrada a
      // una esquina se quedaba alli, casi sin verse.
      const queda =
        newScale < startScale ? (newScale - 1) / (startScale - 1) : 1;
      setScale(newScale);
      setTranslate({ x: x * queda, y: y * queda });
      return;
    }

    if (!gestureRef.current.isSwiping || e.touches.length !== 1 || !dedo1) {
      return;
    }
    const dx = dedo1.clientX - gestureRef.current.startX;
    const dy = dedo1.clientY - gestureRef.current.startY;

    if (scale > 1 && panRef.current.dragging) {
      setTranslate({ x: panRef.current.x + dx, y: panRef.current.y + dy });
      gestureRef.current.moved = true;
      return;
    }

    // Hacia donde sea, ya no es un toque.
    if (Math.hypot(dx, dy) > 30) gestureRef.current.moved = true;
  };

  const handleTouchEnd = (e: ReactTouchEvent<HTMLDivElement>) => {
    if (pinchRef.current.active && e.touches.length < 2) {
      pinchRef.current.active = false;
    }

    const soltado = e.changedTouches[0];
    if (!gestureRef.current.moved && e.changedTouches.length === 1) {
      // Double tap para zoom toggle
      const now = Date.now();
      if (now - lastTouchRef.current < 250) {
        // El navegador manda despues un `dblclick`, que lo desharia.
        e.preventDefault();
        toggleZoom();
      }
      lastTouchRef.current = now;
    }

    if (
      gestureRef.current.isSwiping &&
      scale === 1 &&
      e.changedTouches.length === 1 &&
      soltado
    ) {
      const dx = soltado.clientX - gestureRef.current.startX;
      const dy = soltado.clientY - gestureRef.current.startY;
      if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) {
        if (dx < 0) goNext();
        else goPrev();
      }
    }

    gestureRef.current.isSwiping = false;
    panRef.current.dragging = false;
  };

  // Importante: el guard debe ir después de declarar TODOS los hooks
  if (!montado || (cerrando && sinAnimar)) return null;

  return createPortal(
    <div
      ref={dialogoRef}
      role="dialog"
      aria-modal="true"
      aria-label="Visor de imágenes"
      className={cn(
        // Sin `touch-none`, deslizar a la foto anterior es ademas el «atrás» del
        // navegador y cierra el visor, y la pinza amplia tambien la pagina.
        "fixed inset-0 z-[100] flex touch-none items-center justify-center bg-black/90 backdrop-blur-sm",
        // El contenedor es el que pinta el fondo, asi que le toca el
        // **fundido** y no la escala: escalar esto encogeria el rectangulo
        // negro, que es un efecto raro en un visor a pantalla completa.
        // La escala va en el envoltorio de la imagen, mas abajo.
        cerrando ? "animate-velo-sale" : !sinAnimar && "animate-velo-entra",
      )}
    >
      {/*
        Cerrar al pulsar el fondo es un atajo de raton, y por eso el fondo es
        un elemento propio y presentacional en vez de un `onClick` sobre el
        `role="dialog"`: para un lector de pantalla no es nada, y las dos vias
        reales de cierre —Escape y el boton Cerrar— ya existen. Antes el
        handler vivia en el contenedor del dialogo y filtraba por
        `e.target`, que es la misma logica con la semantica equivocada.
      */}
      <div
        role="presentation"
        className="absolute inset-0 z-0"
        onClick={onClose}
      />

      {/* Controles */}
      <button
        aria-label="Cerrar"
        onClick={onClose}
        className="absolute top-3 right-3 z-20 rounded-full border border-white/20 bg-black/40 p-3 text-white backdrop-blur-sm hover:bg-black/50"
      >
        <FiX className="h-6 w-6" />
      </button>

      <button
        aria-label={scale > 1 ? "Restablecer tamaño" : "Ampliar imagen"}
        aria-pressed={scale > 1}
        onClick={toggleZoom}
        className="absolute top-3 right-20 z-20 rounded-full border border-white/20 bg-black/40 p-3 text-white backdrop-blur-sm hover:bg-black/50"
      >
        {scale > 1 ? (
          <FiZoomOut className="h-6 w-6" />
        ) : (
          <FiZoomIn className="h-6 w-6" />
        )}
      </button>

      {images.length > 1 && (
        <>
          {/* Botones laterales: visibles solo en desktop/tablet */}
          <button
            aria-label="Anterior"
            onClick={goPrev}
            className="absolute top-1/2 left-3 z-20 hidden h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full border border-white/20 bg-black/40 text-white backdrop-blur-sm hover:bg-black/50 md:left-6 md:flex md:h-14 md:w-14"
          >
            <FiChevronLeft className="h-7 w-7 md:h-8 md:w-8" />
          </button>
          <button
            aria-label="Siguiente"
            onClick={goNext}
            className="absolute top-1/2 right-3 z-20 hidden h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full border border-white/20 bg-black/40 text-white backdrop-blur-sm hover:bg-black/50 md:right-6 md:flex md:h-14 md:w-14"
          >
            <FiChevronRight className="h-7 w-7 md:h-8 md:w-8" />
          </button>

          {/* Barra inferior en móvil con controles e indicador */}
          <div
            className="pointer-events-none absolute inset-x-0 bottom-0 z-20 flex justify-center md:hidden"
            style={{ paddingBottom: "max(8px, env(safe-area-inset-bottom))" }}
          >
            <div className="pointer-events-auto mb-1 flex items-center gap-6 rounded-full border border-white/20 bg-black/50 px-3 py-2 backdrop-blur-sm">
              <button
                aria-label="Anterior"
                onClick={goPrev}
                className="flex h-11 w-11 items-center justify-center rounded-full bg-white/5 text-white hover:bg-white/10"
              >
                <FiChevronLeft className="h-7 w-7" />
              </button>
              <span className="min-w-[64px] text-center text-sm text-white/90">
                {index + 1} / {images.length}
              </span>
              <button
                aria-label="Siguiente"
                onClick={goNext}
                className="flex h-11 w-11 items-center justify-center rounded-full bg-white/5 text-white hover:bg-white/10"
              >
                <FiChevronRight className="h-7 w-7" />
              </button>
            </div>
          </div>
        </>
      )}

      {/* Contenido */}
      <div
        role="presentation"
        onDoubleClick={toggleZoom}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
        className={cn(
          "z-10 flex h-full max-h-[85dvh] w-full max-w-[95vw] items-center justify-center overflow-hidden px-4 select-none",
          // Se puede animar `transform` aqui porque este envoltorio **no
          // tiene** transform propio: el zoom y el arrastre se aplican al
          // `<img>` de dentro, asi que las dos escalas se componen por
          // anidamiento en vez de pisarse. Si el zoom subiera algun dia a
          // este nodo, el keyframe lo machacaria.
          cerrando
            ? "animate-ventana-sale"
            : !sinAnimar && "animate-ventana-entra",
        )}
      >
        <img
          src={images[index]}
          alt={`Imagen ${index + 1}`}
          className="max-h-full max-w-full rounded-control object-contain"
          draggable={false}
          style={{
            transform: `translate(${translate.x}px, ${translate.y}px) scale(${scale})`,
            transition: pinchRef.current.active
              ? "none"
              : "transform 150ms ease-out",
          }}
        />
      </div>

      {/* Indicador: solo en desktop/tablet (en móvil está en la barra inferior) */}
      <div className="absolute bottom-3 left-1/2 z-20 hidden -translate-x-1/2 rounded-full border border-white/20 bg-black/30 px-3 py-1 text-sm text-white/90 backdrop-blur-sm md:block">
        {index + 1} / {images.length}
      </div>
    </div>,
    document.body,
  );
}
