export type MonedaSoportada = "USD" | "MXN";

export const sanitizeMoneda = (moneda?: string | null): MonedaSoportada => {
  if (moneda === "USD" || moneda === "MXN") return moneda;
  return "MXN";
};

const SIGNO: Record<MonedaSoportada, string> = { MXN: "$", USD: "$" };

/** Entre cada tres cifras, contando desde el final. */
const MILES = /\B(?=(\d{3})+$)/g;

/**
 * Un precio con separador de miles y dos decimales: "$51,900.00".
 *
 * Escrito a mano y no con `Intl.NumberFormat`: el primero de cada visita obliga
 * al navegador a cargar los datos de `es-MX`, y eso son unos 30 ms justo cuando
 * el catálogo pinta sus tarjetas. Las dos monedas se escriben igual, y la prueba
 * lo compara con `Intl`.
 */
export const formatPrecio = (
  valor?: number | string | null,
  moneda?: string | null,
): string => {
  if (valor === null || valor === undefined || valor === "") return "";
  const n = Number(valor);
  if (!Number.isFinite(n)) return "";
  // `e2` corre la coma sobre el texto del número, así que 1.005 redondea a
  // 1.01, igual que `Intl`. Con `toFixed`, o multiplicando por 100, daría 1.00.
  const total = Math.round(Number(`${Math.abs(n)}e2`) || 0);
  const enteros = String(Math.floor(total / 100)).replace(MILES, ",");
  const centavos = String(total % 100).padStart(2, "0");
  return `${n < 0 ? "-" : ""}${SIGNO[sanitizeMoneda(moneda)]}${enteros}.${centavos}`;
};
