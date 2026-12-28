import { describe, expect, it } from "vite-plus/test";

import { generateSEODescription } from "@/shared/utils/seoUtils";

const descripcion = (precio_total: string | number) =>
  generateSEODescription({ titulo: "Caribe", duracion_dias: 5, precio_total });

describe("El precio en la descripción de un paquete", () => {
  it("va con separador de miles y sin centavos, como lo escribe Intl", () => {
    for (const precio of [850, 51900, "51900.99", 1234567.5]) {
      const esperado = Math.floor(Number(precio)).toLocaleString("es-MX");
      expect(descripcion(precio)).toContain(` desde $${esperado} `);
    }
  });

  it("sin un precio que se pueda leer, no se menciona", () => {
    expect(descripcion("a consultar")).not.toContain("desde");
  });
});
