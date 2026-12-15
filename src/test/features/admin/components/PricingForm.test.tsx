import { fireEvent, screen } from "@testing-library/react";
import { describe, expect, it } from "vite-plus/test";
import { montarSubformulario } from "@/test/packageFormHarness";
import PricingForm from "@/features/admin/components/PricingForm";

/**
 * El subformulario donde la derivación importa: se teclea el total
 * **antes** de descuento y lo que se guarda es el precio **final**.
 * Antes eso eran dos `useState` sincronizados con el formulario en los
 * dos sentidos; aquí se comprueba que el valor que viaja al backend sale
 * igual.
 */

const base = () => screen.getByPlaceholderText("20,000");
const descuento = () => screen.getByPlaceholderText("1,000");
const personas = () => screen.getByPlaceholderText("2");

const teclear = (campo: HTMLElement, valor: string) =>
  fireEvent.change(campo, { target: { value: valor } });

describe("PricingForm", () => {
  it("guarda el precio final: el total menos el descuento", () => {
    const { valores } = montarSubformulario(<PricingForm />);

    teclear(base(), "20000");
    teclear(descuento(), "1500");

    expect(valores().precio_original).toBe("20000");
    expect(valores().descuento).toBe("1500");
    expect(valores().precio_total).toBe("18500");
  });

  it("sin descuento, el precio final es el total", () => {
    const { valores } = montarSubformulario(<PricingForm />);

    teclear(base(), "9000");

    expect(valores().precio_total).toBe("9000");
  });

  it("enseña los miles con separador y guarda el número crudo", () => {
    const { valores } = montarSubformulario(<PricingForm />);

    teclear(base(), "20000");

    expect(base()).toHaveValue("20,000");
    expect(valores().precio_original).toBe("20000");
  });

  it("descarta lo que no es número", () => {
    const { valores } = montarSubformulario(<PricingForm />);

    teclear(base(), "12000");
    teclear(base(), "12000x");

    expect(valores().precio_original).toBe("12000");
  });

  it("un descuento mayor que el total avisa y deja el precio en vacío", () => {
    const { valores } = montarSubformulario(<PricingForm />);

    teclear(base(), "5000");
    teclear(descuento(), "7000");

    expect(screen.getByText("No puede exceder el total")).toBeInTheDocument();
    // Vacío, no cero: así la validación lo para al guardar.
    expect(valores().precio_total).toBe("");
    // Lo tecleado se conserva; antes se recortaba al total por detrás, y
    // eso impedía escribir el descuento antes del total.
    expect(valores().descuento).toBe("7000");
  });

  it("personas acepta solo dígitos, sin ceros delante y hasta 3", () => {
    const { valores } = montarSubformulario(<PricingForm />);

    teclear(personas(), "04a2");
    expect(valores().personas).toBe("42");

    teclear(personas(), "12345");
    expect(valores().personas).toBe("123");

    teclear(personas(), "");
    expect(valores().personas).toBe("");
  });

  it("marca personas al salir del campo si no es un entero positivo", async () => {
    montarSubformulario(<PricingForm />, { personas: "0" });

    fireEvent.blur(personas());

    expect(
      await screen.findByText(
        "El número de personas debe ser un entero positivo",
      ),
    ).toBeInTheDocument();
  });

  it("en edición arranca con el total que reconstruyó el mapeo", () => {
    montarSubformulario(<PricingForm />, {
      precio_original: "10000",
      precio_total: "9000",
      descuento: "1000",
    });

    expect(base()).toHaveValue("10,000");
    expect(descuento()).toHaveValue("1,000");
  });

  it("apagar el desglose de vuelo borra su precio", () => {
    const { valores } = montarSubformulario(<PricingForm />, {
      precio_vuelo: "2500",
    });

    const casilla = screen.getByRole("checkbox", {
      name: /Incluir costo de vuelo/,
    });
    expect(casilla).toBeChecked();

    fireEvent.click(casilla);

    expect(valores().precio_vuelo).toBe("");
  });
});
