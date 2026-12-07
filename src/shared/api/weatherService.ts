import axios from "axios";

const OPENWEATHER_BASE = "https://api.openweathermap.org/data/2.5";

export interface OpenWeatherReading {
  dt: number;
  main: {
    temp: number;
    humidity: number;
    pressure: number;
    feels_like?: number;
    temp_min?: number;
    temp_max?: number;
  };
  weather: Array<{
    id?: number;
    main?: string;
    description: string;
    icon: string;
  }>;
  wind?: {
    speed: number;
    deg?: number;
  };
  visibility?: number;
  name?: string;
  sys?: { country?: string };
}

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
    axios.get(`${OPENWEATHER_BASE}/forecast`, { params, signal }),
    axios.get(`${OPENWEATHER_BASE}/weather`, { params, signal }),
  ]);

  return {
    forecastList: forecastResponse.data?.list ?? [],
    currentWeather: currentWeatherResponse.data ?? null,
  };
};
