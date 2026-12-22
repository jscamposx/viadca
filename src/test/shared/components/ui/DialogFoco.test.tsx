import { useState } from "react";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { expect, it } from "vite-plus/test";
import { Dialog, DialogContent } from "@/shared/components/ui/Dialog";

const Anfitrion = () => {
  const [abierto, setAbierto] = useState(false);
  return (
    <>
      <button type="button" onClick={() => setAbierto(true)}>
        Abrir
      </button>
      <Dialog open={abierto} onOpenChange={setAbierto}>
        <DialogContent title="Prueba" description="Prueba" />
      </Dialog>
    </>
  );
};

it("al cerrar, el foco vuelve a lo que abrió el diálogo", async () => {
  render(<Anfitrion />);
  const boton = screen.getByRole("button", { name: "Abrir" });
  boton.focus();
  fireEvent.click(boton);
  const dialogo = await screen.findByRole("dialog");
  expect(dialogo.contains(document.activeElement)).toBe(true);
  fireEvent.keyDown(dialogo, { key: "Escape" });
  await waitFor(() => expect(document.activeElement).toBe(boton));
});
