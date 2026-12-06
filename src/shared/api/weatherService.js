import axios from "axios";

const OPENWEATHER_BASE = "https://api.openweathermap.org/data/2.5";

/**
 * Consulta clima actual y pronóstico a 5 días en OpenWeatherMap.
 */
export const getWeatherData = async (lat, lon, signal) => {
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
