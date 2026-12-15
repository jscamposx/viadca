import { fireEvent, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vite-plus/test";

const MAYORISTAS = [
  { id: "m1", nombre: "Mayorista Uno", clave: "UNO", tipo_producto: "Hotel" },
  { id: "m2", nombre: "Mayorista Dos", clave: "DOS", tipo_producto: "Vuelo" },
];

vi.mock("@/features/admin/hooks/useMayoristas", () => ({
  useMayoristas: () => ({
    mayoristas: MAYORISTAS,
    loading: false,
    error: null,
    page: 1,
    limit: 6,
    totalPages: 1,
    totalItems: MAYORISTAS.length,
    goToPage: vi.fn(),
    search: "",
    setSearch: vi.fn(),
  }),
}));

const { montarSubformulario } = await import("@/test/packageFormHarness");
const { default: MayoristasForm } =
  await import("@/features/admin/components/MayoristasForm");

/**
 * El backend quiere `mayoristasIds`; la pantalla enseña los objetos.
 * Esa derivación vivía en `handleFormChange`, lejos del único sitio que
 * sabe de dónde salen los ids; ahora la hace el subformulario y aquí se
 * comprueba que siga guardando las dos cosas.
 */
// Al elegir uno, su nombre sale dos veces: en la tarjeta y en la
// etiqueta "Quitar …" del resumen. La tarjeta es la que lleva
// `aria-pressed`.
const tarjeta = (nombre: string) => {
  const boton = screen
    .getAllByRole("button", { name: new RegExp(nombre) })
    .find((candidato) => candidato.hasAttribute("aria-pressed"));
  if (!boton) throw new Error(`No hay tarjeta para "${nombre}"`);
  return boton;
};

describe("MayoristasForm", () => {
  it("elegir mayoristas guarda los objetos y deriva sus ids", () => {
    const { valores } = montarSubformulario(<MayoristasForm />);

    fireEvent.click(tarjeta("Mayorista Uno"));
    fireEvent.click(tarjeta("Mayorista Dos"));

    expect(valores().mayoristasIds).toEqual(["m1", "m2"]);
    expect(valores().mayoristas?.map((m) => m.nombre)).toEqual([
      "Mayorista Uno",
      "Mayorista Dos",
    ]);
  });

  it("quitar uno lo saca de las dos claves", () => {
    const { valores } = montarSubformulario(<MayoristasForm />, {
      mayoristas: MAYORISTAS,
      mayoristasIds: ["m1", "m2"],
    });

    fireEvent.click(tarjeta("Mayorista Uno"));

    expect(valores().mayoristasIds).toEqual(["m2"]);
    expect(valores().mayoristas?.map((m) => m.id)).toEqual(["m2"]);
  });

  it("enseña marcado lo que ya traía el paquete", () => {
    montarSubformulario(<MayoristasForm />, {
      mayoristas: [MAYORISTAS[0]!],
      mayoristasIds: ["m1"],
    });

    expect(tarjeta("Mayorista Uno")).toHaveAttribute("aria-pressed", "true");
    expect(tarjeta("Mayorista Dos")).toHaveAttribute("aria-pressed", "false");
  });
});
