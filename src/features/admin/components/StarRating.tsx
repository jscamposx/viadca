import { cn } from "@/shared/utils/cn";

const VALORES = [1, 2, 3, 4, 5];

type PropsComunes = {
  rating?: number | string | null;
  label?: string;
};

/**
 * Valoración por estrellas, accesible.
 *
 * Antes era un `<span onClick>` por estrella: sin rol, sin tabIndex y sin
 * teclado, así que no se podía usar sin ratón ni existía para un lector de
 * pantalla. Ahora es un grupo de radios real, que además trae la navegación
 * con flechas de serie.
 *
 * `readOnly` es la variante de lectura: pinta la valoración de un hotel ya
 * guardado, sin controles. `HotelFinder` la usaba sin pasar `setRating`, así
 * que pulsar una estrella en la tarjeta reventaba.
 */
const StarRating = ({
  rating = 0,
  label = "Valoración",
  readOnly,
  setRating,
}: PropsComunes &
  (
    | { readOnly: true; setRating?: never }
    | { readOnly?: false; setRating: (valor: number) => void }
  )) => {
  const valor = Number(rating) || 0;

  if (readOnly) {
    return (
      <span
        role="img"
        aria-label={`${valor} de 5 estrellas`}
        className="flex shrink-0 items-center gap-0.5 text-lg leading-none whitespace-nowrap"
      >
        {VALORES.map((n) => (
          <span
            key={n}
            aria-hidden="true"
            className={n <= valor ? "text-warning-bg" : "text-muted"}
          >
            ★
          </span>
        ))}
      </span>
    );
  }

  return (
    <fieldset className="border-0 p-0">
      <legend className="sr-only">{label}</legend>
      <div className="flex flex-wrap items-center gap-0.5">
        {VALORES.map((n) => {
          const activa = n <= valor;
          return (
            <label
              key={n}
              className={cn(
                "inline-flex min-h-[36px] min-w-[36px] cursor-pointer items-center justify-center rounded-control p-1 text-2xl leading-none transition-colors sm:min-h-[40px] sm:min-w-[40px]",
                "focus-within:outline-2 focus-within:outline-offset-1 focus-within:outline-accent",
                activa ? "text-warning-bg" : "text-muted",
              )}
            >
              <input
                type="radio"
                name={`estrellas-${label}`}
                value={n}
                checked={valor === n}
                onChange={() => setRating(n)}
                className="sr-only"
              />
              <span aria-hidden="true">★</span>
              <span className="sr-only">
                {n} {n === 1 ? "estrella" : "estrellas"}
              </span>
            </label>
          );
        })}
      </div>
    </fieldset>
  );
};

export default StarRating;
