import { fireEvent, screen } from "@testing-library/react";
import { describe, expect, it } from "vite-plus/test";
import { montarSubformulario } from "@/test/packageFormHarness";
import BasicInfoForm from "@/features/admin/components/BasicInfoForm";

/**
 * Lo que aporta React Hook Form sobre la validación de antes: el campo
 * se marca al salir de él, no al intentar guardar. Antes el único aviso
 * era el banner de arriba, después del envío.
 */
describe("BasicInfoForm", () => {
  it("marca el título vacío al salir del campo", async () => {
    montarSubformulario(<BasicInfoForm />);

    fireEvent.blur(
      screen.getByPlaceholderText("Ej. Maravillas de Kioto, Japón"),
    );

    expect(
      await screen.findByText("El título no puede estar vacío"),
    ).toBeInTheDocument();
  });

  it("no marca nada antes de que el administrador pase por el campo", () => {
    montarSubformulario(<BasicInfoForm />);

    expect(
      screen.queryByText("El título no puede estar vacío"),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByText("La fecha de inicio es obligatoria"),
    ).not.toBeInTheDocument();
  });

  it("deja de marcar el título en cuanto se escribe", async () => {
    const campo = () =>
      screen.getByPlaceholderText("Ej. Maravillas de Kioto, Japón");
    montarSubformulario(<BasicInfoForm />);

    fireEvent.blur(campo());
    expect(
      await screen.findByText("El título no puede estar vacío"),
    ).toBeInTheDocument();

    fireEvent.change(campo(), { target: { value: "Mazatlán en verano" } });

    expect(
      await screen.findByDisplayValue("Mazatlán en verano"),
    ).toBeInTheDocument();
    expect(
      screen.queryByText("El título no puede estar vacío"),
    ).not.toBeInTheDocument();
  });

  it("escribe en el formulario lo que se teclea", () => {
    const { valores } = montarSubformulario(<BasicInfoForm />);

    fireEvent.change(
      screen.getByPlaceholderText("Ej. Maravillas de Kioto, Japón"),
      { target: { value: "Kioto" } },
    );

    expect(valores().titulo).toBe("Kioto");
  });
});
