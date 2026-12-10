import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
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
export type LightboxModalProps = {
  /** URLs ya resueltas. */
  images?: string[];
  startIndex?: number;
  isOpen?: boolean;
  onClose?: () => void;
  onIndexChange?: (index: number) => void;
};

export default function LightboxModal({
  images = [],
  startIndex = 0,
  isOpen = false,
  onClose,
  onIndexChange,
}: LightboxModalProps) {
  const [index, setIndex] = useState(startIndex);
  const imgWrapperRef = useRef<HTMLDivElement>(null);
  const imgRef = useRef<HTMLImageElement>(null);
  const [scale, setScale] = useState(1);
  const [translate, setTranslate] = useState({ x: 0, y: 0 });
  const lastTouchRef = useRef({ t: 0, x: 0, y: 0 });
  const pinchRef = useRef({ active: false, dist: 0, startScale: 1 });
  const panRef = useRef({ dragging: false, x: 0, y: 0 });

  /**
   * Los dos navegadores, estables mientras no cambie el numero de
   * imagenes. Van aqui arriba y no junto al resto porque un array de
   * dependencias se evalua **en el render**, no cuando el efecto corre:
   * antes funcionaban declarados mas abajo solo porque nadie los
   * nombraba en un array.
   *
   * Mueven el indice con la forma funcional de `setIndex`, asi que no
   * capturan un indice viejo; lo unico que capturan es `images.length`.
   */
  const goPrev = useCallback(
    () => setIndex((i) => (i - 1 + images.length) % images.length),
    [images.length],
  );
  const goNext = useCallback(
    () => setIndex((i) => (i + 1) % images.length),
    [images.length],
  );

  /**
   * El bloqueo del scroll va en su propio efecto, y no junto al listener
   * de teclado como estaba.
   *
   * Si se re-ejecutara al cambiar un manejador, `originalOverflow` se
   * leeria ya como `"hidden"` y la limpieza restauraria `"hidden"` en vez
   * del valor real: el scroll de la pagina se quedaria bloqueado al
   * cerrar el visor. Depende solo de si esta abierto.
   */
  useEffect(() => {
    if (!isOpen) return;
    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = originalOverflow;
    };
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose?.();
      if (e.key === "ArrowRight") goNext();
      if (e.key === "ArrowLeft") goPrev();
    };
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [isOpen, onClose, goNext, goPrev]);

  useEffect(() => {
    if (isOpen) setIndex(startIndex);
  }, [isOpen, startIndex]);

  useEffect(() => {
    onIndexChange?.(index);
  }, [index, onIndexChange]);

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
  useEffect(() => {
    if (!isOpen) return;
    const el = imgWrapperRef.current;
    if (!el) return;

    let startX = 0;
    let startY = 0;
    let isSwiping = false;
    let moved = false;

    const getDistance = (t1: Touch, t2: Touch) => {
      const dx = t1.clientX - t2.clientX;
      const dy = t1.clientY - t2.clientY;
      return Math.sqrt(dx * dx + dy * dy);
    };

    const onTouchStart = (e: TouchEvent) => {
      const [dedo1, dedo2] = e.touches;
      if (e.touches.length === 1 && dedo1) {
        startX = dedo1.clientX;
        startY = dedo1.clientY;
        isSwiping = true;
        moved = false;
        panRef.current.dragging = scale > 1; // solo pan cuando zoom>1
        panRef.current.x = translate.x;
        panRef.current.y = translate.y;
      } else if (dedo1 && dedo2) {
        pinchRef.current.active = true;
        pinchRef.current.dist = getDistance(dedo1, dedo2);
        pinchRef.current.startScale = scale;
      }
    };

    const onTouchMove = (e: TouchEvent) => {
      const [dedo1, dedo2] = e.touches;
      if (pinchRef.current.active && dedo1 && dedo2) {
        const newDist = getDistance(dedo1, dedo2);
        const newScale = Math.min(
          3,
          Math.max(
            1,
            (newDist / pinchRef.current.dist) * pinchRef.current.startScale,
          ),
        );
        setScale(newScale);
        moved = true;
        return;
      }

      if (!isSwiping || e.touches.length !== 1 || !dedo1) return;
      const dx = dedo1.clientX - startX;
      const dy = dedo1.clientY - startY;

      if (scale > 1 && panRef.current.dragging) {
        setTranslate({ x: panRef.current.x + dx, y: panRef.current.y + dy });
        moved = true;
        return;
      }

      // Swipe horizontal para cambiar imagen
      if (Math.abs(dx) > Math.abs(dy) && Math.abs(dx) > 30) {
        moved = true;
      }
    };

    const onTouchEnd = (e: TouchEvent) => {
      if (pinchRef.current.active && e.touches.length < 2) {
        pinchRef.current.active = false;
      }

      const soltado = e.changedTouches[0];
      if (!moved && e.changedTouches.length === 1 && soltado) {
        // Double tap para zoom toggle
        const now = Date.now();
        const last = lastTouchRef.current;
        const dt = now - last.t;
        const x = soltado.clientX;
        const y = soltado.clientY;
        if (dt < 250) {
          const nextScale = scale > 1 ? 1 : 2;
          setScale(nextScale);
          if (nextScale === 1) setTranslate({ x: 0, y: 0 });
        }
        lastTouchRef.current = { t: now, x, y };
      }

      if (
        isSwiping &&
        !pinchRef.current.active &&
        scale === 1 &&
        e.changedTouches.length === 1 &&
        soltado
      ) {
        const dx = soltado.clientX - startX;
        if (Math.abs(dx) > 50) {
          if (dx < 0) goNext();
          else goPrev();
        }
      }

      isSwiping = false;
      panRef.current.dragging = false;
    };

    el.addEventListener("touchstart", onTouchStart, { passive: true });
    el.addEventListener("touchmove", onTouchMove, { passive: true });
    el.addEventListener("touchend", onTouchEnd, { passive: true });

    return () => {
      el.removeEventListener("touchstart", onTouchStart);
      el.removeEventListener("touchmove", onTouchMove);
      el.removeEventListener("touchend", onTouchEnd);
    };
  }, [isOpen, scale, translate.x, translate.y, goNext, goPrev]);

  // Importante: el guard debe ir después de declarar TODOS los hooks
  if (!isOpen) return null;

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Visor de imágenes"
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/90 backdrop-blur-sm"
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
        onClick={() => onClose?.()}
      />

      {/* Controles */}
      <button
        aria-label="Cerrar"
        onClick={onClose}
        className="absolute top-3 right-3 z-20 touch-manipulation rounded-full border border-white/20 bg-black/40 p-3 text-white backdrop-blur-sm hover:bg-black/50"
      >
        <FiX className="h-6 w-6" />
      </button>

      <button
        aria-label={scale > 1 ? "Restablecer tamaño" : "Ampliar imagen"}
        aria-pressed={scale > 1}
        onClick={toggleZoom}
        className="absolute top-3 right-20 z-20 touch-manipulation rounded-full border border-white/20 bg-black/40 p-3 text-white backdrop-blur-sm hover:bg-black/50"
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
            className="absolute top-1/2 left-3 z-20 hidden h-12 w-12 -translate-y-1/2 touch-manipulation items-center justify-center rounded-full border border-white/20 bg-black/40 text-white backdrop-blur-sm hover:bg-black/50 md:left-6 md:flex md:h-14 md:w-14"
          >
            <FiChevronLeft className="h-7 w-7 md:h-8 md:w-8" />
          </button>
          <button
            aria-label="Siguiente"
            onClick={goNext}
            className="absolute top-1/2 right-3 z-20 hidden h-12 w-12 -translate-y-1/2 touch-manipulation items-center justify-center rounded-full border border-white/20 bg-black/40 text-white backdrop-blur-sm hover:bg-black/50 md:right-6 md:flex md:h-14 md:w-14"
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
        ref={imgWrapperRef}
        role="presentation"
        onDoubleClick={toggleZoom}
        className="z-10 flex h-full max-h-[85vh] w-full max-w-[95vw] items-center justify-center overflow-hidden px-4 select-none"
      >
        <img
          ref={imgRef}
          src={images[index]}
          alt={`Imagen ${index + 1}`}
          className="max-h-none max-w-none rounded-control object-contain"
          draggable={false}
          style={{
            transform: `translate(${translate.x}px, ${translate.y}px) scale(${scale})`,
            maxWidth: scale === 1 ? "100%" : "none",
            maxHeight: scale === 1 ? "100%" : "none",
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
