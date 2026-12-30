import { useCallback } from "react";
import { useQuery } from "@tanstack/react-query";
import api from "@/shared/api";
import { mensajeDeError } from "@/shared/api/parseResponse";
import { queryKeys } from "@/shared/api/queryKeys";
import { formatDiaCorto } from "@/shared/utils/dateHelpers";

/** Una condición de OpenWeather, tal como la pinta la tarjeta. */
export type CondicionDelClima = {
  main?: string;
  description?: string;
  icon?: string;
};

/** Una lectura cada tres horas del pronóstico de OpenWeather. */
export type LecturaDelClima = {
  dt: number;
  main: { temp: number; humidity: number; pressure: number };
  weather: CondicionDelClima[];
  wind?: { speed?: number };
};

/** Un día ya agrupado, que es lo que consume `WeatherForecast`. */
export type DiaDePronostico = {
  date: Date;
  day: string;
  dayNumber: number;
  minTemp: number;
  maxTemp: number;
  avgTemp: number;
  weather?: CondicionDelClima;
  humidity: number;
  windSpeed: number;
  pressure: number;
};

type AcumuladoDelDia = {
  date: Date;
  temps: number[];
  weathers: (CondicionDelClima | undefined)[];
  timestamps: number[];
  humidity: number[];
  windSpeed: number[];
  pressure: number[];
};

const agruparPronosticoPorDia = (
  list: LecturaDelClima[] = [],
): DiaDePronostico[] => {
  const dailyData: Record<string, AcumuladoDelDia> = {};

  list.forEach((reading) => {
    const date = new Date(reading.dt * 1000);
    // El día local, que es con el que se rotula: el de UTC empieza en México a las
    // seis de la tarde, y salían dos tarjetas con la fecha de hoy.
    const dayKey = date.toDateString();

    if (!dailyData[dayKey]) {
      dailyData[dayKey] = {
        date,
        temps: [],
        weathers: [],
        timestamps: [],
        humidity: [],
        windSpeed: [],
        pressure: [],
      };
    }

    const dia = dailyData[dayKey];
    dia.temps.push(reading.main.temp);
    dia.weathers.push(reading.weather[0]);
    dia.timestamps.push(reading.dt);
    dia.humidity.push(reading.main.humidity);
    dia.windSpeed.push(reading.wind?.speed || 0);
    dia.pressure.push(reading.main.pressure);
  });

  return Object.values(dailyData).map((day) => {
    const noonIndex = day.timestamps.findIndex(
      (ts) => new Date(ts * 1000).getHours() >= 11,
    );

    return {
      date: day.date,
      day: formatDiaCorto(day.date),
      dayNumber: day.date.getDate(),
      minTemp: Math.min(...day.temps),
      maxTemp: Math.max(...day.temps),
      avgTemp: day.temps.reduce((a, b) => a + b, 0) / day.temps.length,
      weather:
        noonIndex >= 0
          ? day.weathers[noonIndex]
          : day.weathers[Math.floor(day.weathers.length / 2)],
      humidity: Math.round(
        day.humidity.reduce((a, b) => a + b, 0) / day.humidity.length,
      ),
      windSpeed: Math.round(
        day.windSpeed.reduce((a, b) => a + b, 0) / day.windSpeed.length,
      ),
      pressure: Math.round(
        day.pressure.reduce((a, b) => a + b, 0) / day.pressure.length,
      ),
    };
  });
};

/** Clima actual y pronóstico a 5 días para unas coordenadas. */
export const useWeatherForecast = (
  lat?: number | string | null,
  lon?: number | string | null,
) => {
  const habilitado = Boolean(lat && lon);

  const {
    data,
    isPending,
    isFetching,
    error,
    dataUpdatedAt,
    refetch: refetchQuery,
  } = useQuery({
    queryKey: queryKeys.clima(lat, lon),
    queryFn: async ({ signal }) => {
      // `enabled` ya garantiza que hay coordenadas cuando esto corre.
      const { forecastList, currentWeather } = await api.weather.getWeatherData(
        lat as number | string,
        lon as number | string,
        signal,
      );
      return {
        forecast: agruparPronosticoPorDia(forecastList).slice(0, 5),
        currentWeather,
      };
    },
    enabled: habilitado,
    staleTime: 10 * 60_000,
  });

  const refetch = useCallback(() => refetchQuery(), [refetchQuery]);

  return {
    forecast: data?.forecast ?? [],
    currentWeather: data?.currentWeather ?? null,
    loading: habilitado && isPending,
    refreshing: habilitado && isFetching && !isPending,
    error: mensajeDeError(
      error,
      "Error al cargar el pronóstico. Verifica la API key y la conexión.",
    ),
    lastUpdate: dataUpdatedAt ? new Date(dataUpdatedAt) : null,
    refetch,
  };
};
