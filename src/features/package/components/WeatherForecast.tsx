import {
  FiRefreshCw,
  FiAlertCircle,
  FiWind,
  FiDroplet,
  FiEye,
  FiThermometer,
} from "react-icons/fi";
import { useWeatherForecast } from "@/features/package/hooks/useWeatherForecast";
import type { DiaDePronostico } from "@/features/package/hooks/useWeatherForecast";
import { useRecordado } from "@/shared/hooks/useRecordado";
import { cn } from "@/shared/utils/cn";
import { formatHora } from "@/shared/utils/dateHelpers";

const WeatherForecast = ({
  lat,
  lon,
}: {
  lat?: number | string | null;
  lon?: number | string | null;
}) => {
  const {
    forecast,
    currentWeather,
    loading,
    refreshing,
    error,
    lastUpdate,
    refetch,
  } = useWeatherForecast(lat, lon);

  const handleRefresh = () => {
    void refetch();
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
        <p className="mb-3 text-sm break-words text-destructive sm:mb-4 sm:text-base">
          {error}
        </p>
        <button
          onClick={handleRefresh}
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
              Actualizado: {formatHora(lastUpdate)}
            </p>
          )}
          <button
            onClick={handleRefresh}
            disabled={refreshing}
            className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-control p-3 transition-colors duration-200 hover:bg-divider disabled:opacity-50 sm:p-3"
            aria-label="Actualizar pronóstico del tiempo"
          >
            <FiRefreshCw
              className={"h-4 w-4 text-muted sm:h-5 sm:w-5"}
              aria-hidden="true"
            />
          </button>
        </div>
      </div>

      {loading ? null : (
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
                      {currentWeather.weather[0]?.description}
                    </p>
                    <p className="text-xs text-muted sm:text-sm">
                      Sensación térmica:{" "}
                      {Math.round(currentWeather.main.feels_like ?? 0)}°C
                    </p>
                  </div>
                </div>
                <img
                  src={`https://openweathermap.org/img/wn/${currentWeather.weather[0]?.icon}@4x.png`}
                  alt={currentWeather.weather[0]?.description ?? "El tiempo"}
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
                    {Math.round(currentWeather.wind?.speed ?? 0)} m/s
                  </span>
                </div>
                <div className="flex items-center gap-1.5 sm:gap-2">
                  <FiEye className="h-3 w-3 flex-shrink-0 text-muted sm:h-4 sm:w-4" />
                  <span className="text-xs text-muted sm:text-sm">
                    {Math.round((currentWeather.visibility ?? 0) / 1000)} km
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

const DayForecast = ({
  day,
  isToday,
}: {
  day: DiaDePronostico;
  isToday?: boolean;
}) => {
  const [isExpanded, setIsExpanded] = useRecordado(
    `clima-${day.dayNumber}`,
    false,
  );
  const secundario = !isToday && "text-muted";

  return (
    <button
      type="button"
      aria-expanded={isExpanded}
      className={cn(
        "relative w-full cursor-pointer overflow-hidden rounded-control border text-left transition-all duration-300",
        // En «Hoy» los textos heredan este color: el acento sobre su propio
        // relleno no se lee.
        isToday
          ? "border-accent/25 bg-accent-bg text-accent-fg"
          : "border-border-subtle bg-window hover:bg-divider",
        isExpanded ? "z-10 scale-105" : "hover:scale-102",
      )}
      onClick={() => setIsExpanded(!isExpanded)}
    >
      <div className="p-2 sm:p-3 lg:p-4">
        <div className="mb-2 text-center sm:mb-3">
          <p
            className={cn(
              "text-xs font-bold sm:text-sm",
              !isToday && "text-fg",
            )}
          >
            {isToday ? "Hoy" : day.day}
          </p>
          <p className={cn("text-xs", secundario)}>{day.dayNumber}</p>
        </div>

        <div className="mb-2 flex justify-center sm:mb-3">
          <img
            src={`https://openweathermap.org/img/wn/${day.weather?.icon}@2x.png`}
            alt={day.weather?.description ?? "Icono del clima"}
            className="h-10 w-10 sm:h-12 sm:w-12"
            loading="lazy"
          />
        </div>

        <p
          className={cn(
            "mb-2 px-1 text-center text-xs leading-tight capitalize sm:mb-3",
            secundario,
          )}
        >
          {day.weather?.description}
        </p>

        <div className="mb-2 flex justify-center space-x-2 sm:space-x-3">
          <div className="text-center">
            <span className={cn("block text-xs", secundario)}>Máx</span>
            <span
              className={cn(
                "text-sm font-bold",
                !isToday && "text-destructive",
              )}
            >
              {Math.round(day.maxTemp)}°
            </span>
          </div>

          <div className="text-center">
            <span className={cn("block text-xs", secundario)}>Mín</span>
            <span
              className={cn("text-sm font-bold", !isToday && "text-accent")}
            >
              {Math.round(day.minTemp)}°
            </span>
          </div>
        </div>

        {isExpanded && (
          <div
            className={cn(
              "animate-in slide-in-from-top-2 mt-2 border-t pt-2 duration-300 sm:mt-3 sm:pt-3",
              isToday ? "border-accent-fg/25" : "border-border-subtle",
            )}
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
