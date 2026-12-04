import { useState, useEffect, useCallback } from "react";
import {
  FiLoader,
  FiRefreshCw,
  FiAlertCircle,
  FiWind,
  FiDroplet,
  FiEye,
  FiThermometer,
} from "react-icons/fi";
import axios from "axios";

const WeatherForecast = ({ lat, lon = "Ubicación Actual" }) => {
  const [forecast, setForecast] = useState([]);
  const [currentWeather, setCurrentWeather] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [lastUpdate, setLastUpdate] = useState(null);
  const [refreshing, setRefreshing] = useState(false);

  const groupForecastByDay = useCallback((list) => {
    const dailyData = {};

    list.forEach((reading) => {
      const date = new Date(reading.dt * 1000);
      const dayKey = date.toISOString().split("T")[0];

      if (!dailyData[dayKey]) {
        dailyData[dayKey] = {
          date: date,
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
  }, []);

  const fetchWeather = useCallback(
    async (isRefresh = false) => {
      if (!lat || !lon) return;

      if (isRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }
      setError(null);

      try {
        const apiKey = import.meta.env.VITE_OPENWEATHER_API_KEY;

        const forecastUrl = `https://api.openweathermap.org/data/2.5/forecast?lat=${lat}&lon=${lon}&appid=${apiKey}&units=metric&lang=es`;
        const currentUrl = `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=${apiKey}&units=metric&lang=es`;

        const [forecastResponse, currentWeatherResponse] = await Promise.all([
          axios.get(forecastUrl),
          axios.get(currentUrl),
        ]);

        const processedForecast = groupForecastByDay(
          forecastResponse.data.list,
        );
        setForecast(processedForecast.slice(0, 5));
        setCurrentWeather(currentWeatherResponse.data);
        setLastUpdate(new Date());
      } catch (err) {
        setError(
          err.response?.data?.message ||
            "Error al cargar el pronóstico. Verifica la API key y la conexión.",
        );
        console.error("Weather API error:", err);
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [lat, lon, groupForecastByDay],
  );

  useEffect(() => {
    fetchWeather();
  }, [fetchWeather]);

  const handleRefresh = () => {
    fetchWeather(true);
  };

  if (error) {
    return (
      <div className="mt-4 rounded-card border border-destructive/25 bg-destructive/10 p-4 sm:mt-6 sm:rounded-card sm:p-6">
        <div className="mb-3 flex items-center gap-2 sm:mb-4 sm:gap-3">
          <FiAlertCircle className="h-5 w-5 flex-shrink-0 text-destructive sm:h-6 sm:w-6" />
          <h3 className="text-lg font-bold text-fg sm:text-xl">
            Pronóstico del Clima
          </h3>
        </div>
        <p className="mb-3 text-sm text-destructive sm:mb-4 sm:text-base">
          {error}
        </p>
        <button
          onClick={() => fetchWeather()}
          className="flex items-center gap-2 rounded-control bg-destructive-bg px-3 py-2 text-sm text-white transition-colors duration-200 hover:bg-destructive-bg sm:px-4 sm:text-base"
        >
          <FiRefreshCw className="h-4 w-4" />
          Reintentar
        </button>
      </div>
    );
  }

  return (
    <div className="bg-card">
      <div className="mb-4 flex items-center justify-end sm:mb-6">
        <div className="flex items-center gap-2 sm:gap-3">
          {lastUpdate && (
            <p className="hidden text-xs text-muted sm:block">
              Actualizado:{" "}
              {lastUpdate.toLocaleTimeString("es-MX", {
                hour: "2-digit",
                minute: "2-digit",
              })}
            </p>
          )}
          <button
            onClick={handleRefresh}
            disabled={refreshing}
            className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-control p-3 transition-colors duration-200 hover:bg-divider disabled:opacity-50 sm:p-3"
            aria-label="Actualizar pronóstico del tiempo"
          >
            <FiRefreshCw
              className={`h-4 w-4 text-muted sm:h-5 sm:w-5 ${refreshing ? "animate-spin" : ""}`}
              aria-hidden="true"
            />
          </button>
        </div>
      </div>

      {loading ? (
        <div className="flex flex-col items-center justify-center py-8 sm:py-12">
          <FiLoader className="mb-3 animate-spin text-2xl text-accent sm:mb-4 sm:text-4xl" />
          <p className="px-4 text-center text-sm text-muted sm:text-base">
            Cargando pronóstico del tiempo...
          </p>
        </div>
      ) : (
        <>
          {currentWeather && (
            <div className="mb-4 rounded-control border border-border-subtle bg-window p-3 sm:mb-6 sm:p-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 sm:gap-4">
                  <div className="text-2xl font-bold text-fg sm:text-3xl">
                    {Math.round(currentWeather.main.temp)}°C
                  </div>
                  <div>
                    <p className="text-base font-semibold text-fg capitalize sm:text-lg">
                      {currentWeather.weather[0].description}
                    </p>
                    <p className="text-xs text-muted sm:text-sm">
                      Sensación térmica:{" "}
                      {Math.round(currentWeather.main.feels_like)}°C
                    </p>
                  </div>
                </div>
                <img
                  src={`https://openweathermap.org/img/wn/${currentWeather.weather[0].icon}@4x.png`}
                  alt={currentWeather.weather[0].description}
                  className="h-16 w-16 sm:h-20 sm:w-20"
                />
              </div>

              <div className="mt-3 grid grid-cols-2 gap-2 border-t border-border-subtle pt-3 sm:mt-4 sm:gap-4 sm:pt-4 lg:grid-cols-4">
                <div className="flex items-center gap-1.5 sm:gap-2">
                  <FiDroplet className="h-3 w-3 flex-shrink-0 text-accent sm:h-4 sm:w-4" />
                  <span className="text-xs text-muted sm:text-sm">
                    {currentWeather.main.humidity}%
                  </span>
                </div>
                <div className="flex items-center gap-1.5 sm:gap-2">
                  <FiWind className="h-3 w-3 flex-shrink-0 text-muted sm:h-4 sm:w-4" />
                  <span className="text-xs text-muted sm:text-sm">
                    {Math.round(currentWeather.wind.speed)} m/s
                  </span>
                </div>
                <div className="flex items-center gap-1.5 sm:gap-2">
                  <FiEye className="h-3 w-3 flex-shrink-0 text-muted sm:h-4 sm:w-4" />
                  <span className="text-xs text-muted sm:text-sm">
                    {Math.round(currentWeather.visibility / 1000)} km
                  </span>
                </div>
                <div className="flex items-center gap-1.5 sm:gap-2">
                  <FiThermometer className="h-3 w-3 flex-shrink-0 text-muted sm:h-4 sm:w-4" />
                  <span className="text-xs text-muted sm:text-sm">
                    {currentWeather.main.pressure} hPa
                  </span>
                </div>
              </div>
            </div>
          )}

          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 sm:gap-3 lg:grid-cols-5">
            {forecast.map((day, index) => (
              <DayForecast
                key={`${day.date.toISOString()}-${index}`}
                day={day}
                isToday={index === 0}
              />
            ))}
          </div>
        </>
      )}
    </div>
  );
};

const DayForecast = ({ day, isToday }) => {
  const [isExpanded, setIsExpanded] = useState(false);

  return (
    <button
      type="button"
      aria-expanded={isExpanded}
      className={`relative w-full cursor-pointer overflow-hidden rounded-control border text-left transition-all duration-300 ${
        isToday
          ? "border-accent/25 bg-accent-bg text-white"
          : "border-border-subtle bg-window hover:bg-divider"
      } ${isExpanded ? "z-10 scale-105" : "hover:scale-102"} `}
      onClick={() => setIsExpanded(!isExpanded)}
    >
      <div className="p-2 sm:p-3 lg:p-4">
        <div className="mb-2 text-center sm:mb-3">
          <p
            className={`text-xs font-bold sm:text-sm ${isToday ? "text-white" : "text-fg"}`}
          >
            {isToday ? "Hoy" : day.day}
          </p>
          <p className={`text-xs ${isToday ? "text-accent" : "text-muted"}`}>
            {day.dayNumber}
          </p>
        </div>

        <div className="mb-2 flex justify-center sm:mb-3">
          <img
            src={`https://openweathermap.org/img/wn/${day.weather.icon}@2x.png`}
            alt={day.weather.description}
            className="h-10 w-10 sm:h-12 sm:w-12"
            loading="lazy"
          />
        </div>

        <p
          className={`mb-2 text-center text-xs capitalize sm:mb-3 ${isToday ? "text-accent" : "text-muted"} px-1 leading-tight`}
        >
          {day.weather.description}
        </p>

        <div className="mb-2 flex justify-center space-x-2 sm:space-x-3">
          <div className="text-center">
            <span
              className={`block text-xs ${isToday ? "text-accent" : "text-muted"}`}
            >
              Máx
            </span>
            <span
              className={`text-sm font-bold ${isToday ? "text-white" : "text-destructive"}`}
            >
              {Math.round(day.maxTemp)}°
            </span>
          </div>

          <div className="text-center">
            <span
              className={`block text-xs ${isToday ? "text-accent" : "text-muted"}`}
            >
              Mín
            </span>
            <span
              className={`text-sm font-bold ${isToday ? "text-accent" : "text-accent"}`}
            >
              {Math.round(day.minTemp)}°
            </span>
          </div>
        </div>

        {isExpanded && (
          <div
            className={`mt-2 border-t pt-2 sm:mt-3 sm:pt-3 ${isToday ? "border-accent/25" : "border-border-subtle"} animate-in slide-in-from-top-2 duration-300`}
          >
            <div className="grid grid-cols-2 gap-1 text-xs sm:gap-2">
              <div className="flex items-center gap-1">
                <FiDroplet className="h-3 w-3 flex-shrink-0" />
                <span>{day.humidity}%</span>
              </div>
              <div className="flex items-center gap-1">
                <FiWind className="h-3 w-3 flex-shrink-0" />
                <span>{day.windSpeed} m/s</span>
              </div>
            </div>
          </div>
        )}
      </div>
    </button>
  );
};

export default WeatherForecast;
