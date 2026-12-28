import { describe, expect, it } from "vite-plus/test";

import { formatPrecio } from "@/shared/utils/priceUtils";
import type { MonedaSoportada } from "@/shared/utils/priceUtils";

/** Como se escribían antes, y como se tienen que seguir escribiendo. */
const conIntl = (n: number, moneda: MonedaSoportada) =>
  new Intl.NumberFormat(moneda === "MXN" ? "es-MX" : "en-US", {
    style: "currency",
    currency: moneda,
  }).format(n);

describe("formatPrecio", () => {
  it.each(["MXN", "USD"] as const)("escribe lo mismo que Intl en %s", (m) => {
    const valores = [
      0, 0.5, 9.99, 100, 999, 999.99, 999.995, 1000, 12345.6, 51900, 100000,
      1234567.891, 1e9, 1.005, 2.675, 8.345, -0.5, -999.999, -51900,
    ];
    for (const n of valores) expect(formatPrecio(n, m)).toBe(conIntl(n, m));
  });

  it("admite el precio como texto, que es como llega a veces", () => {
    expect(formatPrecio("51900.5", "MXN")).toBe("$51,900.50");
  });

  it("sin precio, o con algo que no es un número, no escribe nada", () => {
    for (const v of [null, undefined, "", "a consultar", NaN, Infinity]) {
      expect(formatPrecio(v, "MXN")).toBe("");
    }
  });

  it("una moneda que no conoce se escribe como pesos", () => {
    expect(formatPrecio(1500, "EUR")).toBe("$1,500.00");
    expect(formatPrecio(1500)).toBe("$1,500.00");
  });
});
