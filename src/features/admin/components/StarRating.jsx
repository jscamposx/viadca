import { cn } from "../../../shared/utils/cn";

const VALORES = [1, 2, 3, 4, 5];

/**
 * Valoración por estrellas, accesible.
 *
 * Antes era un `<span onClick>` por estrella: sin rol, sin tabIndex y sin
 * teclado, así que no se podía usar sin ratón ni existía para un lector de
 * pantalla. Ahora es un grupo de radios real, que además trae la navegación
 * con flechas de serie.
 */
const StarRating = ({ rating = 0, setRating, label = "Valoración" }) => (
  <fieldset className="border-0 p-0">
    <legend className="sr-only">{label}</legend>
    <div className="flex items-center gap-0.5">
      {VALORES.map((valor) => {
        const activa = valor <= rating;
        return (
          <label
            key={valor}
            className={cn(
              "cursor-pointer rounded-control p-0.5 text-2xl leading-none transition-colors",
              "focus-within:outline-2 focus-within:outline-offset-1 focus-within:outline-accent",
              activa ? "text-warning-bg" : "text-muted",
            )}
          >
            <input
              type="radio"
              name={`estrellas-${label}`}
              value={valor}
              checked={rating === valor}
              onChange={() => setRating(valor)}
              className="sr-only"
            />
            <span aria-hidden="true">★</span>
            <span className="sr-only">
              {valor} {valor === 1 ? "estrella" : "estrellas"}
            </span>
          </label>
        );
      })}
    </div>
  </fieldset>
);

export default StarRating;
