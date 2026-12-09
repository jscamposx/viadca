import axios from "axios";
import { parseResponse } from "./parseResponse";
import {
  OpenWeatherForecastSchema,
  OpenWeatherReadingSchema,
} from "./schemas/terceros";
import type { OpenWeatherReading } from "./schemas/terceros";

const OPENWEATHER_BASE = "https://api.openweathermap.org/data/2.5";

export type { OpenWeatherReading };

export const getWeatherData = async (
  lat: string | number,
  lon: string | number,
  signal?: AbortSignal,
): Promise<{
  forecastList: OpenWeatherReading[];
  currentWeather: OpenWeatherReading | null;
}> => {
  const apiKey = import.meta.env.VITE_OPENWEATHER_API_KEY;
  const params = {
    lat,
    lon,
    appid: apiKey,
    units: "metric",
    lang: "es",
  };

  const [forecastResponse, currentWeatherResponse] = await Promise.all([
    axios.get<unknown>(`${OPENWEATHER_BASE}/forecast`, { params, signal }),
    axios.get<unknown>(`${OPENWEATHER_BASE}/weather`, { params, signal }),
  ]);

  return {
    forecastList: parseResponse(
      "openweather/forecast",
      OpenWeatherForecastSchema,
      forecastResponse.data,
    ).list,
    currentWeather: currentWeatherResponse.data
      ? parseResponse(
          "openweather/weather",
          OpenWeatherReadingSchema,
          currentWeatherResponse.data,
        )
      : null,
  };
};
