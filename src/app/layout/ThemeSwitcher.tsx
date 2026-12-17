import { useEffect, useRef, useState } from "react";
import { Droplet, Monitor, Moon, Sun, type LucideIcon } from "lucide-react";

import {
  ACENTOS,
  PREFERENCIAS_DE_TEMA,
  useThemeStore,
  type Acento,
  type PreferenciaDeTema,
} from "@/app/themeStore";
import useCierreAnimado from "@/shared/hooks/useCierreAnimado";
import { cn } from "@/shared/utils/cn";
import useMenuConHover from "./useMenuConHover";

/**
 * Selector de tema: apariencia (claro / oscuro / automático) y acento.
 *
 * Son dos preguntas distintas y por eso son dos `radiogroup`, no uno de
 * dieciséis combinaciones: la apariencia y el color son ortogonales — un
 * acento verde vale igual en claro que en oscuro.
 *
 * En escritorio viven dentro de un popover que cuelga de un icono, porque
 * once controles no caben en la barra. En el panel móvil se pintan en línea:
 * ahí hay sitio, y **en táctil no hay hover**, así que un popover sería un
 * toque de más para algo que ya está en un panel abierto.
 *
 * El revelado circular sale del control que se pulsa, y de ahí el
 * `event.currentTarget`: el tema nuevo crece desde donde estaba el dedo.
 */

/**
 * El `Record` sobre `PreferenciaDeTema` es lo que fuerza que estén las tres:
 * si mañana se añade una preferencia al store, esto **no compila** hasta que
 * tenga su etiqueta, su icono y su sitio.
 *
 * `orden` existe porque el orden visual no es el del store: aquí el
 * automático va al final, como en las preferencias de GNOME, mientras que en
 * el store `sistema` va primero por ser el valor por defecto.
 */
const OPCIONES: Record<
  PreferenciaDeTema,
  { etiqueta: string; orden: number; Icono: LucideIcon }
> = {
  claro: { etiqueta: "Claro", orden: 0, Icono: Sun },
  oscuro: { etiqueta: "Oscuro", orden: 1, Icono: Moon },
  sistema: { etiqueta: "Automático", orden: 2, Icono: Monitor },
};

/**
 * Se deriva de la lista canónica en vez de escribirse a mano al lado: una
 * segunda lista literal es una que se queda corta sin que nada avise.
 */
const ORDEN: readonly PreferenciaDeTema[] = [...PREFERENCIAS_DE_TEMA].sort(
  (a, b) => OPCIONES[a].orden - OPCIONES[b].orden,
);

/**
 * Igual que `OPCIONES`: un `Record` sobre el tipo, para que añadir un acento
 * al store sin nombrarlo aquí no compile.
 *
 * La muestra de color **no** puede usar `bg-accent`, porque eso pinta el
 * acento *vigente* y las ocho saldrían iguales. Cada una lleva su hex, que es
 * el mismo valor que `theme.css` declara para el tema claro de ese acento.
 */
const COLORES: Record<Acento, { etiqueta: string; muestra: string }> = {
  viadca: { etiqueta: "Azul Viadca", muestra: "#0b4fa3" },
  teal: { etiqueta: "Turquesa", muestra: "#1e7d8d" },
  verde: { etiqueta: "Verde", muestra: "#33813e" },
  naranja: { etiqueta: "Naranja", muestra: "#c64900" },
  rojo: { etiqueta: "Rojo", muestra: "#e01c33" },
  rosa: { etiqueta: "Rosa", muestra: "#ca3781" },
  morado: { etiqueta: "Morado", muestra: "#a24ebc" },
  pizarra: { etiqueta: "Pizarra", muestra: "#607585" },
};

export const Apariencia = ({
  onImage,
  conEtiquetas,
  className,
}: {
  onImage?: boolean;
  conEtiquetas?: boolean;
  className?: string;
}) => {
  const preferencia = useThemeStore((estado) => estado.preferencia);
  const cambiarTema = useThemeStore((estado) => estado.cambiarTema);

  return (
    <div
      role="radiogroup"
      aria-label="Apariencia"
      className={cn(
        "inline-flex max-w-full items-center gap-0.5 rounded-full border p-0.5",
        conEtiquetas && "w-full justify-between",
        onImage
          ? "border-white/25 bg-black/25 backdrop-blur-sm"
          : "border-border-subtle bg-window",
        className,
      )}
    >
      {ORDEN.map((valor) => {
        const { etiqueta, Icono } = OPCIONES[valor];
        const activa = preferencia === valor;

        return (
          <button
            key={valor}
            type="button"
            role="radio"
            aria-checked={activa}
            // El `title` es para el ratón; el nombre accesible sale del
            // `aria-label`, porque con `conEtiquetas` apagado no hay texto.
            aria-label={etiqueta}
            title={etiqueta}
            onClick={(evento) => {
              cambiarTema(valor, evento.currentTarget);
            }}
            className={cn(
              "flex items-center gap-1.5 rounded-full px-2 py-1.5 text-xs font-medium sm:px-2.5",
              conEtiquetas && "min-w-0 flex-1 justify-center",
              "focus-visible:ring-2 focus-visible:ring-accent focus-visible:outline-none",
              activa
                ? "bg-accent-bg text-accent-fg"
                : onImage
                  ? "text-white/80 hover:bg-white/15 hover:text-white"
                  : "text-muted hover:bg-card hover:text-fg",
            )}
          >
            <Icono className="h-4 w-4 shrink-0" aria-hidden="true" />
            {conEtiquetas && <span className="truncate">{etiqueta}</span>}
          </button>
        );
      })}
    </div>
  );
};

export const Colores = ({ className }: { className?: string }) => {
  const acento = useThemeStore((estado) => estado.acento);
  const cambiarAcento = useThemeStore((estado) => estado.cambiarAcento);

  return (
    <div
      role="radiogroup"
      aria-label="Color de acento"
      className={cn("flex flex-wrap items-center gap-1.5", className)}
    >
      {ACENTOS.map((valor) => {
        const { etiqueta, muestra } = COLORES[valor];
        const activo = acento === valor;

        return (
          <button
            key={valor}
            type="button"
            role="radio"
            aria-checked={activo}
            aria-label={etiqueta}
            title={etiqueta}
            onClick={(evento) => {
              cambiarAcento(valor, evento.currentTarget);
            }}
            className={cn(
              "h-7 w-7 rounded-full border-2 transition-transform",
              "focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-1 focus-visible:outline-none",
              activo
                ? "scale-110 border-fg"
                : "border-transparent hover:scale-110",
            )}
            /*
              El color va en `style` y no en una clase: son valores de dato,
              no de diseño, y Tailwind no puede generar una utilidad por cada
              hex de una lista. Es el mismo caso que los hex de marcas ajenas
              que la sección 6 ya exceptúa.
            */
            style={{ backgroundColor: muestra }}
          />
        );
      })}
    </div>
  );
};

const UBICACIONES = {
  abajo: "top-full right-0 mt-2 origin-top-right",
  arriba: "bottom-full left-0 mb-2 origin-bottom-left",
  derecha: "bottom-0 left-full ml-2 origin-bottom-left",
} as const;

export type UbicacionDePopover = keyof typeof UBICACIONES;

export type ThemeSwitcherProps = {
  /** El nav sobre la imagen de héroe pinta en blanco. */
  onImage?: boolean;
  /** En el panel móvil se pinta en línea, sin popover y con las palabras. */
  conEtiquetas?: boolean;
  /** Dirección en la que abre el popover respecto al botón en escritorio. */
  ubicacion?: UbicacionDePopover;
  className?: string;
};

const ThemeSwitcher = ({
  onImage = false,
  conEtiquetas = false,
  ubicacion = "abajo",
  className,
}: ThemeSwitcherProps) => {
  const [abierto, setAbierto] = useState(false);
  const envoltorioRef = useRef<HTMLDivElement>(null);
  const popoverRef = useRef<HTMLDivElement>(null);
  const { montado, cerrando } = useCierreAnimado(abierto, popoverRef);
  const alApuntar = useMenuConHover(setAbierto);

  // Escape y clic fuera, lo mismo que hace el menú de usuario.
  useEffect(() => {
    if (!abierto) return;
    const alPulsarFuera = (evento: MouseEvent) => {
      if (!(evento.target instanceof Node)) return;
      if (envoltorioRef.current?.contains(evento.target)) return;
      setAbierto(false);
    };
    const alTeclear = (evento: KeyboardEvent) => {
      if (evento.key === "Escape") setAbierto(false);
    };
    document.addEventListener("mousedown", alPulsarFuera);
    document.addEventListener("keydown", alTeclear);
    return () => {
      document.removeEventListener("mousedown", alPulsarFuera);
      document.removeEventListener("keydown", alTeclear);
    };
  }, [abierto]);

  if (conEtiquetas) {
    return (
      <div className={cn("flex flex-col gap-3", className)}>
        <Apariencia onImage={onImage} conEtiquetas />
        <Colores />
      </div>
    );
  }

  return (
    <div
      ref={envoltorioRef}
      className={cn("relative", className)}
      {...alApuntar}
    >
      <button
        type="button"
        onClick={() => {
          setAbierto(!abierto);
        }}
        aria-haspopup="menu"
        aria-expanded={abierto}
        aria-label="Tema y color"
        title="Tema y color"
        className={cn(
          "flex h-9 w-9 items-center justify-center rounded-full border",
          "focus-visible:ring-2 focus-visible:ring-accent focus-visible:outline-none",
          onImage
            ? "border-white/25 bg-black/25 text-white backdrop-blur-sm hover:bg-black/40"
            : "border-border-subtle bg-window text-accent hover:bg-card",
        )}
      >
        {/*
          El icono se pinta con `currentColor`, que es `text-accent`: así el
          control **es** la muestra del acento vigente y cambia de color con
          él, que es justo lo que se pidió.
        */}
        <Droplet className="h-4 w-4" aria-hidden="true" />
      </button>

      {montado && (
        <div
          ref={popoverRef}
          role="menu"
          className={cn(
            "absolute z-50 w-60 max-w-[calc(100vw-2rem)] rounded-popover border border-border-subtle bg-view p-3 shadow-popover",
            UBICACIONES[ubicacion],
            cerrando ? "animate-ventana-sale" : "animate-ventana-entra",
          )}
        >
          <p className="mb-2 text-xs font-semibold text-muted">Apariencia</p>
          <Apariencia className="w-full justify-between" />

          <p className="mt-4 mb-2 text-xs font-semibold text-muted">Color</p>
          <Colores />
        </div>
      )}
    </div>
  );
};

export default ThemeSwitcher;
