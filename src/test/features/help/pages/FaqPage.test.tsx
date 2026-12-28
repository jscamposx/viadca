import { act, fireEvent, screen, render } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it, vi } from "vite-plus/test";

import FaqPage from "@/features/help/pages/FaqPage";
import { RecuerdosContext } from "@/shared/hooks/useRecordado";
import type { Recuerdos } from "@/shared/hooks/useRecordado";

vi.mock("@/app/layout/UnifiedNav", () => ({ default: () => null }));
vi.mock("@/app/layout/Footer", () => ({ default: () => null }));
vi.mock("@/shared/hooks/useContactInfo", () => ({
  useContactInfo: () => ({ contactInfo: {}, loading: false }),
}));

const PREGUNTA = "¿Quiénes son Viadca Viajes y qué experiencia tienen?";

const visitar = (recuerdos: Recuerdos) =>
  render(
    <MemoryRouter>
      <RecuerdosContext.Provider value={recuerdos}>
        <FaqPage />
      </RecuerdosContext.Provider>
    </MemoryRouter>,
  );

const respuesta = () =>
  screen.getByText(PREGUNTA).closest("details") as HTMLDetailsElement;

/** El aviso `toggle` del navegador llega después de abrirse, no a la vez. */
const asentar = () =>
  act(() => new Promise<void>((listo) => setTimeout(listo)));

describe("FaqPage", () => {
  it("al volver siguen abiertas las preguntas que se dejaron abiertas", async () => {
    const recuerdos: Recuerdos = {};
    const visita = visitar(recuerdos);
    expect(respuesta().open).toBe(false);
    fireEvent.click(screen.getByText(PREGUNTA));
    await asentar();
    visita.unmount();

    visitar(recuerdos);
    expect(respuesta().open).toBe(true);
    // Nacen abiertas y el navegador avisa igual: no puede cerrarlas ni contarlas
    // dos veces.
    await asentar();
    expect(respuesta().open).toBe(true);
    expect(recuerdos["ayuda-conoce-viadca"]).toEqual([PREGUNTA]);
  });

  it("cerrarla también se recuerda", async () => {
    const recuerdos: Recuerdos = { "ayuda-conoce-viadca": [PREGUNTA] };
    visitar(recuerdos);
    await asentar();
    fireEvent.click(screen.getByText(PREGUNTA));
    await asentar();
    expect(respuesta().open).toBe(false);
    expect(recuerdos["ayuda-conoce-viadca"]).toEqual([]);
  });
});
