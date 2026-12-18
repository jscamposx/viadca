import { useEffect, useState } from "react";

/**
 * Retrasa la propagación de un valor cambiante (p. ej. consultas de búsqueda)
 * para evitar saturar APIs externas en cada pulsación.
 */
export function useDebouncedValue<T>(value: T, delayMs: number): T {
  const [debounced, setDebounced] = useState(value);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebounced(value);
    }, delayMs);

    return () => clearTimeout(timer);
  }, [value, delayMs]);

  return debounced;
}
