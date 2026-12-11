import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal, flushSync } from "react-dom";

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
export type LightboxModalProps = {
  /** URLs ya resueltas. */
  images?: string[];
  startIndex?: number;
  isOpen?: boolean;
  onClose?: () => void;
  onIndexChange?: (index: number) => void;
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

/**
 * Cuanto se espera, como mucho, a que la animacion de salida acabe.
 *
 * Es un respaldo, no la duracion: lo normal es que `getAnimations()` resuelva
 * en los 167 ms de `--vd-duration-cerrar`. El plazo existe para que el visor
 * **nunca se quede sin cerrar** si una animacion no termina — una infinita,
 * una que el navegador no corre, una pestaña en segundo plano.
 */
const PLAZO_DE_CIERRE_MS = 400;

/**
 * Espera a que las animaciones del nodo acaben, con tres salidas inmediatas.
 *
 * Portado de `useAnimatedDialog` del proyecto "Casa Inteligente", que es
 * donde esta espera es imprescindible: alli el `<dialog>` nativo se cierra de
 * golpe con `close()`, asi que sin esperar no se ve ninguna salida. Aqui el
 * problema es el mismo por otra via — este visor es un portal propio con
 * `if (!isOpen) return null`, asi que en cuanto el padre voltea la bandera el
 * nodo desaparece del DOM.
 *
 * Las tres salidas inmediatas no son defensa por si acaso; cada una es un
 * caso real:
 *
 * 1. **`getAnimations` no existe**: jsdom no implementa la Web Animations
 *    API, asi que en las pruebas `nodo.getAnimations` es `undefined` y
 *    llamarlo lanzaria. Sin este guard la promesa se rechaza, `onClose` no se
 *    llama nunca y **el visor no se cierra en ninguna prueba**.
 * 2. **La lista viene vacia**: es lo que pasa con `prefers-reduced-motion`,
 *    donde las cuatro clases van a `animation: none`. Sin este guard el
 *    cierre tardaria los 400 ms del plazo en vez de ser inmediato, que es
 *    justo lo contrario de lo que pide esa preferencia.
 * 3. **El plazo gana la carrera**: ver `PLAZO_DE_CIERRE_MS`. No es
 *    hipotetico — medido, una pestaña en segundo plano estrangula la
 *    animacion y los 167 ms declarados tardaron **1.195 ms**. Con la pagina
 *    visible dan 182.
 *
 * Se lee del contenedor y no del subarbol a proposito: las dos animaciones de
 * salida duran lo mismo —medido, 182 y 183 ms—, asi que cuando la del
 * contenedor acaba la de la imagen tambien. Con `{ subtree: true }` entraria
 * cualquier otra animacion de dentro, una infinita incluida, y el cierre
 * pasaria a costar los 400 ms del plazo.
 */
const animacionesAsentadas = (nodo: HTMLElement): Promise<unknown> => {
  if (typeof nodo.getAnimations !== "function") return Promise.resolve();
  const enCurso = nodo.getAnimations().map((animacion) => animacion.finished);
  if (enCurso.length === 0) return Promise.resolve();
  return Promise.race([
    Promise.allSettled(enCurso),
    new Promise((listo) => setTimeout(listo, PLAZO_DE_CIERRE_MS)),
  ]);
};

export default function LightboxModal({
  images = [],
  startIndex = 0,
  isOpen = false,
  onClose,
  onIndexChange,
}: LightboxModalProps) {
  const [index, setIndex] = useState(startIndex);
  const dialogoRef = useRef<HTMLDivElement>(null);
  const imgWrapperRef = useRef<HTMLDivElement>(null);
  const imgRef = useRef<HTMLImageElement>(null);
  const [cerrando, setCerrando] = useState(false);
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

  /**
   * Cerrar con la animacion de salida puesta.
   *
   * Las tres vias de cierre —Escape, el fondo y el boton— pasan por aqui en
   * vez de llamar a `onClose` directo, porque el padre voltea su bandera y
   * este componente devuelve `null`: sin diferir la llamada, la salida no se
   * ve. Es el mismo trabajo que hace `useAnimatedDialog` en el proyecto de
   * origen, y por el mismo motivo.
   *
   * **El `flushSync` no es optativo**, y esto se midio en el navegador en vez
   * de razonarlo. Hay que tener la clase de salida aplicada en el DOM
   * **antes** de leer `getAnimations()`. Leyendo sin aplicarla, lo que
   * devuelve la lista es la animacion de **entrada** —`ventana-entra` sigue
   * ahi porque va con `both`— y su `.finished` resuelve en **0 ms**, porque
   * ya acabo. Asi que la promesa cumple de inmediato, `onClose` se llama en
   * el acto y la salida no se ve nunca. Con la clase aplicada antes, la lista
   * devuelve `ventana-sale` y espera sus 167 ms.
   *
   * En jsdom esto **no se puede probar**: sin Web Animations API el lector
   * sale por su primer guard, asi que las pruebas pasan con `flushSync` y sin
   * el. De ahi que la comprobacion sea la del navegador.
   *
   * **`cerrando` en las dependencias es el guard de doble cierre**: pulsar
   * Escape dos veces, o el fondo mientras ya se cierra, no reinicia nada.
   */
  const cerrar = useCallback(() => {
    if (cerrando) return;
    const dialogo = dialogoRef.current;
    if (!dialogo) {
      onClose?.();
      return;
    }
    flushSync(() => setCerrando(true));
    void animacionesAsentadas(dialogo).then(() => {
      onClose?.();
    });
  }, [cerrando, onClose]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") cerrar();
      if (e.key === "ArrowRight") goNext();
      if (e.key === "ArrowLeft") goPrev();
    };
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [isOpen, cerrar, goNext, goPrev]);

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
   * reestructurar un widget de gestos —pinza, arrastre y doble toque, con
   * `addEventListener` y `preventDefault` sobre `imgWrapperRef`— y esos
   * gestos **no se pueden verificar en este entorno**: necesitan un
   * dispositivo tactil y la ficha de un paquete, que pide backend. Lo que
   * esta roto es el foco, no el resto. Si algun dia este visor se lleva a
   * Radix, este efecto se borra entero.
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
    if (!isOpen) return;
    const previo = document.activeElement;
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
      if (previo instanceof HTMLElement) previo.focus();
    };
  }, [isOpen]);

  /**
   * Rearmar al cerrarse de verdad.
   *
   * Se resetea cuando el padre ya ha volteado `isOpen`, **no** justo despues
   * de llamar a `onClose`. El orden importa: con `cerrando` en `false` y el
   * visor todavia abierto hay un render con la clase de **entrada** puesta,
   * asi que la animacion de apertura se reproduce durante un frame antes de
   * desmontar. Un parpadeo.
   */
  useEffect(() => {
    if (!isOpen) setCerrando(false);
  }, [isOpen]);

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
      ref={dialogoRef}
      role="dialog"
      aria-modal="true"
      aria-label="Visor de imágenes"
      className={cn(
        "fixed inset-0 z-[100] flex items-center justify-center bg-black/90 backdrop-blur-sm",
        // El contenedor es el que pinta el fondo, asi que le toca el
        // **fundido** y no la escala: escalar esto encogeria el rectangulo
        // negro, que es un efecto raro en un visor a pantalla completa.
        // La escala va en el envoltorio de la imagen, mas abajo.
        cerrando ? "animate-velo-sale" : "animate-velo-entra",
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
        onClick={cerrar}
      />

      {/* Controles */}
      <button
        aria-label="Cerrar"
        onClick={cerrar}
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
        className={cn(
          "z-10 flex h-full max-h-[85dvh] w-full max-w-[95vw] items-center justify-center overflow-hidden px-4 select-none",
          // Se puede animar `transform` aqui porque este envoltorio **no
          // tiene** transform propio: el zoom y el arrastre se aplican al
          // `<img>` de dentro, asi que las dos escalas se componen por
          // anidamiento en vez de pisarse. Si el zoom subiera algun dia a
          // este nodo, el keyframe lo machacaria.
          cerrando ? "animate-ventana-sale" : "animate-ventana-entra",
        )}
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
