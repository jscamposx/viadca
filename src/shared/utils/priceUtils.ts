export type MonedaSoportada = "USD" | "MXN";

export const sanitizeMoneda = (moneda?: string | null): MonedaSoportada => {
  if (moneda === "USD" || moneda === "MXN") return moneda;
  return "MXN";
};

export const formatPrecio = (
  valor?: number | string | null,
  moneda?: string | null,
): string => {
  if (valor === null || valor === undefined || valor === "") return "";
  const n = typeof valor === "string" ? Number(valor) : valor;
  if (Number.isNaN(n)) return "";
  const m = sanitizeMoneda(moneda);
  const locales = m === "MXN" ? "es-MX" : "en-US";
  return new Intl.NumberFormat(locales, {
    style: "currency",
    currency: m,
  }).format(n);
};
