import { FiSliders } from "react-icons/fi";
import { Monitor, Sparkles, ZapOff, type LucideIcon } from "lucide-react";

import { Apariencia, Colores } from "@/app/layout/ThemeSwitcher";
import {
  PREFERENCIAS_DE_MOVIMIENTO,
  useMotionStore,
  type PreferenciaDeMovimiento,
} from "@/app/motionStore";
import { cn } from "@/shared/utils/cn";

const OPCIONES_DE_MOVIMIENTO: Record<
  PreferenciaDeMovimiento,
  { etiqueta: string; orden: number; Icono: LucideIcon }
> = {
  normal: { etiqueta: "Normales", orden: 0, Icono: Sparkles },
  reducido: { etiqueta: "Reducidas", orden: 1, Icono: ZapOff },
  sistema: { etiqueta: "Automático", orden: 2, Icono: Monitor },
};

const ORDEN_DE_MOVIMIENTO: readonly PreferenciaDeMovimiento[] = [
  ...PREFERENCIAS_DE_MOVIMIENTO,
].sort(
  (a, b) => OPCIONES_DE_MOVIMIENTO[a].orden - OPCIONES_DE_MOVIMIENTO[b].orden,
);

const SelectorDeAnimaciones = () => {
  const preferencia = useMotionStore((estado) => estado.preferencia);
  const cambiarMovimiento = useMotionStore(
    (estado) => estado.cambiarMovimiento,
  );

  return (
    <div
      role="radiogroup"
      aria-label="Animaciones"
      className="inline-flex max-w-full flex-wrap items-center gap-0.5 rounded-full border border-border-subtle bg-window p-0.5"
    >
      {ORDEN_DE_MOVIMIENTO.map((valor) => {
        const { etiqueta, Icono } = OPCIONES_DE_MOVIMIENTO[valor];
        const activa = preferencia === valor;

        return (
          <button
            key={valor}
            type="button"
            role="radio"
            aria-checked={activa}
            aria-label={etiqueta}
            title={etiqueta}
            onClick={() => {
              cambiarMovimiento(valor);
            }}
            className={cn(
              "flex items-center gap-1.5 rounded-full px-2.5 py-1.5 text-xs font-medium",
              "focus-visible:ring-2 focus-visible:ring-accent focus-visible:outline-none",
              activa
                ? "bg-accent-bg text-accent-fg"
                : "text-muted hover:bg-card hover:text-fg",
            )}
          >
            <Icono className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{etiqueta}</span>
          </button>
        );
      })}
    </div>
  );
};

/**
 * Tarjeta de preferencias de apariencia y movimiento en el perfil.
 * Los cambios se aplican y persisten de inmediato sin botón de guardado.
 */
const ProfilePreferencesCard = () => (
  <section
    aria-labelledby="preferencias-perfil-titulo"
    className="rounded-card border border-border-subtle bg-card p-6 md:p-8"
  >
    <div className="mb-6 flex items-center gap-4 border-b border-border-subtle pb-6">
      <div className="rounded-card bg-accent/10 p-3 text-accent">
        <FiSliders size={22} aria-hidden="true" />
      </div>
      <div>
        <h3
          id="preferencias-perfil-titulo"
          className="text-lg font-bold text-fg"
        >
          Preferencias
        </h3>
        <p className="mt-1 text-xs text-muted md:text-sm">
          Personaliza el tema, el color de acento y las animaciones del sitio.
        </p>
      </div>
    </div>

    <div className="divide-y divide-divider">
      <div className="flex flex-col gap-3 py-5 first:pt-0 last:pb-0 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0">
          <p className="text-sm font-semibold text-fg">Tema</p>
          <p className="mt-0.5 text-xs text-muted">
            Elige entre claro, oscuro o seguir la configuración de tu
            dispositivo.
          </p>
        </div>
        <Apariencia conEtiquetas className="shrink-0 self-start sm:self-auto" />
      </div>

      <div className="flex flex-col gap-3 py-5 first:pt-0 last:pb-0 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0">
          <p className="text-sm font-semibold text-fg">Color de acento</p>
          <p className="mt-0.5 text-xs text-muted">
            Cambia el color principal de botones, enlaces y detalles.
          </p>
        </div>
        <Colores className="shrink-0" />
      </div>

      <div className="flex flex-col gap-3 py-5 first:pt-0 last:pb-0 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0">
          <p className="text-sm font-semibold text-fg">Animaciones</p>
          <p className="mt-0.5 text-xs text-muted">
            Reduce o desactiva las animaciones, transiciones y videos
            automáticos.
          </p>
        </div>
        <SelectorDeAnimaciones />
      </div>
    </div>
  </section>
);

export default ProfilePreferencesCard;
