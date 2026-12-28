import { useContext } from "react";
import type { MouseEvent, ReactNode } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { ArrowLeft } from "lucide-react";

import { useAuthSessionStore } from "@/app/authSessionStore";
import { destinoDeVuelta, nombreDeDestino } from "@/app/destinos";
import { RastroContext, indiceActual } from "@/app/rastro";
import { cn } from "@/shared/utils/cn";

/**
 * "Volver", a la página de la que venía la persona. Todos los de la app son
 * este componente.
 *
 * Antes cada página lo resolvía por su cuenta: unas iban a un destino fijo y
 * la ficha de paquete miraba `document.referrer`, que en una SPA no cambia al
 * navegar. Medido: de `/paquetes?q=europa` a una ficha, su "Volver" acababa en
 * la portada.
 *
 * **Retrocede en el historial, no enlaza**, y por eso recupera los filtros y el
 * scroll de la lista. La etiqueta dice a dónde va, y "Volver" se reserva para
 * cuando de verdad se vuelve: sin página detrás —un enlace compartido, una
 * pestaña nueva— es un "Ir a…" hacia `respaldo`.
 */
export type BackLinkProps = {
  /** A dónde lleva sin página detrás. Sin `respaldo`, ahí no se pinta nada. */
  respaldo?: string;
  /** **Sustituye** al aspecto por defecto, no se suma a él. */
  className?: string;
  /** `sr-only` deja solo la flecha sin perder el nombre accesible. */
  textoClassName?: string;
  /** Sustituye a la flecha y al texto, para un "Cancelar". */
  children?: ReactNode;
};

/**
 * El aspecto de un "Volver" suelto en la página. El relleno le da los 44 px de
 * alto que pide un dedo, y el margen negativo los descuenta para que no mueva
 * lo que tiene alrededor.
 */
const SUELTO =
  "-my-2.5 py-2.5 font-medium text-fg transition-colors hover:text-accent";

const esClicNormal = (evento: MouseEvent) =>
  evento.button === 0 &&
  !evento.metaKey &&
  !evento.ctrlKey &&
  !evento.shiftKey &&
  !evento.altKey;

const BackLink = ({
  respaldo,
  className,
  textoClassName,
  children,
}: BackLinkProps) => {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const previas = useContext(RastroContext);
  const haySesion = useAuthSessionStore((estado) => estado.hasSession);

  const destino = destinoDeVuelta(previas, pathname, haySesion);
  const ruta = destino?.ruta ?? respaldo;
  if (!ruta) return null;

  const etiqueta = destino
    ? `Volver ${destino.nombre}`
    : `Ir ${nombreDeDestino(ruta) ?? "a la página anterior"}`;

  const volver = (evento: MouseEvent) => {
    // Un clic con modificador abre otra pestaña: que lo resuelva el enlace.
    if (!esClicNormal(evento)) return;
    // El segundo clic de un doble clic volvería una página de más.
    if (evento.detail > 1) {
      evento.preventDefault();
      return;
    }
    const indice = indiceActual();
    if (!destino || indice === null) return;
    evento.preventDefault();
    // Se cuenta desde donde está el historial **ahora**: si ya se está
    // volviendo y el chunk tarda, aquí da cero y no se retrocede otra vez.
    const pasos = indice - destino.indice;
    if (pasos > 0) void navigate(-pasos);
  };

  return (
    <Link
      to={ruta}
      onClick={volver}
      title={textoClassName ? etiqueta : undefined}
      className={cn(
        "group inline-flex items-center gap-2",
        className ?? SUELTO,
      )}
    >
      {children ?? (
        <>
          <ArrowLeft
            size={20}
            aria-hidden="true"
            className="shrink-0 transition-transform group-hover:-translate-x-1"
          />
          <span className={textoClassName}>{etiqueta}</span>
        </>
      )}
    </Link>
  );
};

export default BackLink;
