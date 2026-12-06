import { useCallback } from "react";
import { useQuery } from "@tanstack/react-query";
import api from "@/shared/api";
import { mensajeDeError } from "@/shared/api/parseResponse";
import { queryKeys } from "@/shared/api/queryKeys";

const agruparPronosticoPorDia = (list = []) => {
  const dailyData = {};

  list.forEach((reading) => {
    const date = new Date(reading.dt * 1000);
    const dayKey = date.toISOString().split("T")[0];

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

    dailyData[dayKey].temps.push(reading.main.temp);
    dailyData[dayKey].weathers.push(reading.weather[0]);
    dailyData[dayKey].timestamps.push(reading.dt);
    dailyData[dayKey].humidity.push(reading.main.humidity);
    dailyData[dayKey].windSpeed.push(reading.wind?.speed || 0);
    dailyData[dayKey].pressure.push(reading.main.pressure);
  });

  return Object.values(dailyData).map((day) => {
    const noonIndex = day.timestamps.findIndex(
      (ts) => new Date(ts * 1000).getHours() >= 11,
    );

    return {
      date: day.date,
      day: day.date.toLocaleDateString("es-MX", { weekday: "short" }),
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
export const useWeatherForecast = (lat, lon) => {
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
      const { forecastList, currentWeather } = await api.weather.getWeatherData(
        lat,
        lon,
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
