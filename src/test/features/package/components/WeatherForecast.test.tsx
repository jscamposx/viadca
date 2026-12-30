import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vite-plus/test";

import WeatherForecast from "@/features/package/components/WeatherForecast";
import { RecuerdosContext } from "@/shared/hooks/useRecordado";
import type { Recuerdos } from "@/shared/hooks/useRecordado";

const TRES_HORAS = 3 * 60 * 60 * 1000;

/** Cinco días de lecturas cada tres horas, desde las 9 de la mañana de aquí. */
const lecturas = Array.from({ length: 40 }, (_, i) => ({
  dt: (new Date(2026, 11, 27, 9).getTime() + i * TRES_HORAS) / 1000,
  main: { temp: 20, humidity: 50, pressure: 1015 },
  weather: [{ description: "despejado", icon: "01d" }],
}));

vi.mock("@/shared/api", () => ({
  default: {
    weather: {
      getWeatherData: () =>
        Promise.resolve({ forecastList: lecturas, currentWeather: null }),
    },
  },
}));

const abrirFicha = async (recuerdos: Recuerdos) => {
  render(
    <QueryClientProvider client={new QueryClient()}>
      <RecuerdosContext.Provider value={recuerdos}>
        <WeatherForecast lat={24} lon={-104} />
      </RecuerdosContext.Provider>
    </QueryClientProvider>,
  );
  await screen.findByText("Hoy");
  return screen.getAllByRole("button", { name: /despejado/ });
};

/** Los colores pensados para un fondo neutro: sobre el acento no se leen. */
const DE_FONDO_NEUTRO = /(text|border)-(accent(?!-fg)|fg|muted|destructive)\b/;

const conColorNeutro = (tarjeta: HTMLElement) =>
  [...tarjeta.querySelectorAll("*")].filter((e) =>
    DE_FONDO_NEUTRO.test(e.getAttribute("class") ?? ""),
  ).length;

const abiertas = (tarjetas: HTMLElement[]) =>
  tarjetas.map((t) => t.getAttribute("aria-expanded") === "true");

/**
 * Los días se cuentan en hora local. En UTC, el de mañana empieza a las 18:00
 * de hoy en Durango: salían dos tarjetas con la fecha de hoy. Con el equipo en
 * UTC la diferencia no existe, y estas pruebas pasan de las dos formas.
 */
describe("WeatherForecast", () => {
  afterEach(cleanup);

  it("cada tarjeta es un día distinto", async () => {
    await abrirFicha({});
    for (const dia of ["27", "28", "29", "30", "31"]) {
      expect(screen.getAllByText(dia)).toHaveLength(1);
    }
  });

  it("al volver sigue abierta la que se abrió, y ninguna más", async () => {
    const recuerdos: Recuerdos = {};
    const [hoy] = await abrirFicha(recuerdos);
    fireEvent.click(hoy!);
    cleanup();
    expect(abiertas(await abrirFicha(recuerdos))).toEqual([
      true,
      false,
      false,
      false,
      false,
    ]);
  });

  it("en «Hoy», con fondo de acento, todo hereda el color de la tarjeta", async () => {
    const [hoy, otro] = await abrirFicha({});
    fireEvent.click(hoy!);
    fireEvent.click(otro!);
    expect(hoy).toHaveClass("bg-accent-bg", "text-accent-fg");
    expect(conColorNeutro(hoy!)).toBe(0);
    expect(conColorNeutro(otro!)).toBeGreaterThan(0);
  });
});
