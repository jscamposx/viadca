import { FiMonitor, FiMoon, FiSun } from "react-icons/fi";

import {
  PREFERENCIAS_DE_TEMA,
  useThemeStore,
  type PreferenciaDeTema,
} from "@/app/themeStore";
import { cn } from "@/shared/utils/cn";

/**
 * Selector de apariencia: claro, oscuro, automático.
 *
 * Es un control segmentado, que es el patrón de Adwaita para una elección
 * corta y excluyente (lo mismo que hace GNOME en sus preferencias). Semántica
 * de `radiogroup`, no tres botones sueltos: para un lector de pantalla es
 * **una** pregunta con tres respuestas, y las flechas del teclado recorren el
 * grupo en vez de tabular por cada opción.
 *
 * El revelado circular sale del segmento que se pulsa, y de ahí el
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
  { etiqueta: string; orden: number; Icono: typeof FiSun }
> = {
  claro: { etiqueta: "Claro", orden: 0, Icono: FiSun },
  oscuro: { etiqueta: "Oscuro", orden: 1, Icono: FiMoon },
  sistema: { etiqueta: "Automático", orden: 2, Icono: FiMonitor },
};

/**
 * Se deriva de la lista canónica en vez de escribirse a mano al lado: una
 * segunda lista literal es una que se queda corta sin que nada avise.
 */
const ORDEN: readonly PreferenciaDeTema[] = [...PREFERENCIAS_DE_TEMA].sort(
  (a, b) => OPCIONES[a].orden - OPCIONES[b].orden,
);

export type ThemeSwitcherProps = {
  /** El nav sobre la imagen de héroe pinta en blanco. */
  onImage?: boolean;
  /** En el panel móvil hay sitio para la palabra, no solo el icono. */
  conEtiquetas?: boolean;
  className?: string;
};

const ThemeSwitcher = ({
  onImage = false,
  conEtiquetas = false,
  className,
}: ThemeSwitcherProps) => {
  const preferencia = useThemeStore((estado) => estado.preferencia);
  const cambiarTema = useThemeStore((estado) => estado.cambiarTema);

  return (
    <div
      role="radiogroup"
      aria-label="Apariencia"
      className={cn(
        "inline-flex items-center gap-0.5 rounded-full border p-0.5",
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
              "flex items-center gap-1.5 rounded-full px-2.5 py-1.5 text-xs font-medium",
              "focus-visible:ring-2 focus-visible:ring-accent focus-visible:outline-none",
              activa
                ? "bg-accent-bg text-accent-fg"
                : onImage
                  ? "text-white/80 hover:bg-white/15 hover:text-white"
                  : "text-muted hover:bg-card hover:text-fg",
            )}
          >
            <Icono className="h-4 w-4 shrink-0" aria-hidden="true" />
            {conEtiquetas && <span>{etiqueta}</span>}
          </button>
        );
      })}
    </div>
  );
};

export default ThemeSwitcher;
