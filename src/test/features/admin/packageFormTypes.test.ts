import { describe, it, expect } from "vite-plus/test";
import {
  aEnteroDeFormulario,
  aNumeroDeFormulario,
} from "@/features/admin/packageFormTypes";

/**
 * Los dos lectores de campos numéricos del formulario de paquete.
 *
 * Reemplazaron un `parseFloat(valor || 0)` que estaba repartido por
 * `PricingForm` sobre un valor `any`. Lo que fijan estas pruebas es el
 * mapeo **exacto** de ese `|| 0`, porque es lo que decide si un precio
 * sale calculado o sale vacío, y un cambio ahí no se ve en pantalla: se
 * ve en el total que el administrador guarda.
 */
describe("aNumeroDeFormulario", () => {
  it("lee un número tecleado, venga como texto o como número", () => {
    expect(aNumeroDeFormulario("4800")).toBe(4800);
    expect(aNumeroDeFormulario(4800)).toBe(4800);
    expect(aNumeroDeFormulario("4800.50")).toBe(4800.5);
  });

  it("vacío, null y ausente son 0, no NaN", () => {
    // Este es el `|| 0`. Sin él, un campo sin tocar daría NaN y el
    // precio final se quedaría vacío en vez de calcularse.
    expect(aNumeroDeFormulario("")).toBe(0);
    expect(aNumeroDeFormulario(null)).toBe(0);
    expect(aNumeroDeFormulario(undefined)).toBe(0);
  });

  it("un texto que no es número da NaN, que es con lo que ramifica `isNaN`", () => {
    expect(aNumeroDeFormulario("abc")).toBeNaN();
  });

  it("el 0 tecleado es 0, no se confunde con vacío", () => {
    expect(aNumeroDeFormulario("0")).toBe(0);
    expect(aNumeroDeFormulario(0)).toBe(0);
  });
});

describe("aEnteroDeFormulario", () => {
  it("lee la cantidad, y trunca como hacía parseInt", () => {
    expect(aEnteroDeFormulario("4")).toBe(4);
    expect(aEnteroDeFormulario(4)).toBe(4);
    expect(aEnteroDeFormulario("4.9")).toBe(4);
  });

  it("vacío es 0, y `personas > 0` lo descarta igual que antes NaN", () => {
    expect(aEnteroDeFormulario("")).toBe(0);
    expect(aEnteroDeFormulario(null)).toBe(0);
  });
});
