import { FiArrowRight } from "react-icons/fi";
import { cn } from "@/shared/utils/cn";
import { Card } from "@/shared/components/ui";
import type { CanalDeContacto } from "../contactTypes";

/**
 * Tarjetas de canal. Antes cada una traía su propio degradado, su fondo y su
 * color de botón (verde, azul, morado); ahora las tres comparten el acento.
 *
 * Y son <button> de verdad: antes el contenedor era un <div onClick>, así que
 * no se alcanzaba con el teclado (regla 4.3).
 */
const ContactChannelCards = ({ canales }: { canales: CanalDeContacto[] }) => (
  <ul className="mb-12 grid gap-4 md:grid-cols-3">
    {canales.map((canal) => (
      <li key={canal.id}>
        <Card padding="none" className="h-full overflow-hidden">
          <button
            type="button"
            onClick={canal.action}
            className={cn(
              "group flex h-full w-full flex-col items-start gap-1 p-6 text-left",
              "transition-colors hover:bg-window focus-visible:outline-accent",
              "focus-visible:outline-2 focus-visible:-outline-offset-2",
            )}
          >
            <span className="mb-4 flex h-12 w-12 items-center justify-center rounded-control border border-border-subtle bg-window text-accent">
              <canal.icon className="h-6 w-6" aria-hidden="true" />
            </span>
            <span className="text-lg font-semibold text-fg">{canal.title}</span>
            <span className="text-sm text-muted">{canal.description}</span>
            {canal.value && (
              <span className="mt-3 font-mono text-sm text-fg">
                {canal.value}
              </span>
            )}
            <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-medium text-accent">
              Contactar
              <FiArrowRight
                className="h-4 w-4 transition-transform group-hover:translate-x-0.5"
                aria-hidden="true"
              />
            </span>
          </button>
        </Card>
      </li>
    ))}
  </ul>
);

export default ContactChannelCards;
