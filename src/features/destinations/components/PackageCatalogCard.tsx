import { memo } from "react";
import { Link } from "react-router-dom";
import { FiArrowRight, FiClock, FiMapPin } from "react-icons/fi";
import { toPackage } from "@/app/routes";
import Badge from "@/shared/components/ui/Badge";
import OptimizedImage from "@/shared/components/ui/OptimizedImage";
import { formatPrecio, sanitizeMoneda } from "@/shared/utils/priceUtils";
import { cn } from "@/shared/utils/cn";
import type { PaqueteIndexado } from "../catalogoPaquetes";

const IMAGEN_DE_RESPALDO =
  "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=800&q=80&auto=format&fit=crop";

/** El precio sin centavos: en una tarjeta "$51,900.00" es ruido. */
const precioCorto = (valor: number | null, moneda: string) =>
  valor === null
    ? ""
    : formatPrecio(Math.round(valor), moneda).replace(/[.,]00$/, "");

/**
 * Tarjeta del catálogo de `/paquetes`.
 *
 * **Toda la tarjeta es el enlace**: el `<Link>` del título lleva un
 * `after:absolute after:inset-0` que cubre la superficie entera. Antes el
 * único enlace era un "Ver más" de 72×20 px en una esquina, y la tarjeta de
 * 340×396 que lo rodeaba no hacía nada al pulsarla. Se hace así y no
 * envolviendo el `<article>` en un `<a>` para que el lector de pantalla
 * anuncie un enlace con el título, no un enlace con toda la tarjeta leída.
 *
 * `data-superficie` sigue en el `<article>`: es lo que mide la transición de
 * página para crecer desde la tarjeta (ver "La forma de navegar").
 *
 * Plana, como pide Adwaita: borde de 1 px y el hover cambia el borde, no la
 * elevación. La única escala es la de la foto dentro de su marco.
 */
const PackageCatalogCard = ({
  item,
  prioridad = false,
}: {
  item: PaqueteIndexado;
  /** Las primeras tarjetas a la vista cargan su imagen sin esperar. */
  prioridad?: boolean;
}) => {
  const { paquete, destino, destinosExtra, dias, precio, enOferta, tipo } =
    item;
  const titulo = paquete.titulo || "Paquete de viaje";
  const moneda = sanitizeMoneda(paquete.moneda);
  const precioTexto = precioCorto(precio, moneda);

  return (
    <article
      data-superficie
      className={cn(
        "group relative flex h-full flex-col overflow-hidden rounded-card border border-border-subtle bg-card",
        "transition-colors duration-200 hover:border-accent/40",
        "focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-accent",
      )}
    >
      <div className="relative aspect-[4/3] overflow-hidden bg-divider">
        <OptimizedImage
          src={paquete.primera_imagen || IMAGEN_DE_RESPALDO}
          alt={destino ? `${titulo} — ${destino}` : titulo}
          className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
          width={640}
          height={480}
          responsive
          placeholder={false}
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, (max-width: 1280px) 33vw, 300px"
          lazy={!prioridad}
          priority={prioridad}
          fadeIn={!prioridad}
        />

        <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
          {enOferta && (
            <Badge tone="warning" className="font-semibold">
              Oferta
            </Badge>
          )}
          {tipo && (
            <Badge tone="accent" className="font-semibold">
              {tipo}
            </Badge>
          )}
        </div>

        {dias !== null && dias > 0 && (
          <span className="absolute bottom-3 left-3 inline-flex items-center gap-1 rounded-full bg-black/60 px-2.5 py-1 text-xs font-semibold text-white backdrop-blur-sm">
            <FiClock className="h-3.5 w-3.5" aria-hidden="true" />
            {dias} {dias === 1 ? "día" : "días"}
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col gap-3 p-4">
        <div className="min-w-0 space-y-1.5">
          {destino && (
            <p className="flex items-center gap-1.5 text-xs font-medium text-muted">
              <FiMapPin
                className="h-3.5 w-3.5 shrink-0 text-accent"
                aria-hidden="true"
              />
              <span className="truncate">{destino}</span>
              {destinosExtra > 0 && (
                <span className="shrink-0 text-muted">· +{destinosExtra}</span>
              )}
            </p>
          )}
          <h3 className="line-clamp-2 text-base leading-snug font-semibold text-fg">
            <Link
              to={toPackage(aCodigo(item))}
              className="after:absolute after:inset-0 after:content-[''] focus-visible:outline-none"
            >
              {titulo}
            </Link>
          </h3>
        </div>

        <div className="mt-auto flex items-end justify-between gap-3 border-t border-divider pt-3">
          <div>
            <span className="block text-[11px] font-medium tracking-wide text-muted uppercase">
              Desde
            </span>
            {precioTexto ? (
              <span className="text-lg leading-tight font-bold text-fg">
                {precioTexto}
                <span className="ml-1 text-xs font-semibold text-muted">
                  {moneda}
                </span>
              </span>
            ) : (
              <span className="text-sm font-semibold text-muted">
                Consultar precio
              </span>
            )}
          </div>
          <span
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-accent/10 text-accent transition-colors group-hover:bg-accent-bg group-hover:text-accent-fg"
            aria-hidden="true"
          >
            <FiArrowRight className="h-4 w-4" />
          </span>
        </div>
      </div>
    </article>
  );
};

const aCodigo = (item: PaqueteIndexado) =>
  item.paquete.codigoUrl || String(item.paquete.id ?? "");

/**
 * `memo` porque el objeto `item` sale del índice, que solo se rehace cuando
 * cambia la respuesta de la API: al filtrar, las tarjetas que siguen en
 * pantalla reciben la misma referencia y no se vuelven a pintar.
 */
export default memo(PackageCatalogCard);
