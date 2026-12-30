import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vite-plus/test";

import Itinerary from "@/features/package/components/Itinerary";

const abrirCon = (cuantos: number) =>
  render(
    <Itinerary
      itinerario={Array.from({ length: cuantos }, (_, i) => ({
        id: `dia-${i}`,
        dia_numero: i + 1,
        descripcion: `Qué se hace el día ${i + 1}`,
      }))}
    />,
  );

/**
 * El número de días que se piden va de tres en tres, y lo que se recuerda al
 * volver es ese. Lo que se enseña son los que hay.
 */
describe("Itinerary: días mostrados", () => {
  it.each([
    [1, "1 de 1"],
    [2, "2 de 2"],
    [3, "3 de 3"],
    [4, "3 de 4"],
  ])("al abrir una ficha de %i días", (cuantos, recuento) => {
    abrirCon(cuantos);
    expect(screen.getByText(recuento)).toBeInTheDocument();
  });

  it("al pedir los que faltan no cuenta de más", () => {
    abrirCon(4);
    fireEvent.click(screen.getByRole("button", { name: /^Ver 1 / }));
    expect(screen.getByText("4 de 4")).toBeInTheDocument();
  });
});
