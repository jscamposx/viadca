import { useState } from "react";
import {
  FiCalendar,
  FiClock,
  FiMapPin,
  FiChevronDown,
  FiChevronUp,
} from "react-icons/fi";

const Itinerary = ({ itinerario = [] }) => {
  // Normalizar datos: convertir itinerario a formato consistente
  const normalizedItinerario = itinerario.map((item, index) => ({
    id: item.id || index,
    dia_numero: item.dia_numero || item.dia || index + 1,
    descripcion: item.descripcion || "",
  }));

  const itemsPerPage = 3;
  const totalItems = normalizedItinerario.length;

  // Inicializar visibleItems con el mínimo entre itemsPerPage y el total de días
  const [expandedItems, setExpandedItems] = useState(new Set());
  const [visibleItems, setVisibleItems] = useState(
    Math.min(itemsPerPage, totalItems),
  );

  const toggleExpanded = (id) => {
    setExpandedItems((prev) => {
      const newSet = new Set(prev);
      if (newSet.has(id)) {
        newSet.delete(id);
      } else {
        newSet.add(id);
      }
      return newSet;
    });
  };

  const showMoreItems = () => {
    setVisibleItems((prev) => Math.min(prev + itemsPerPage, totalItems));
  };

  const showLessItems = () => {
    setVisibleItems(Math.min(itemsPerPage, totalItems));
  };

  const currentItems = normalizedItinerario.slice(0, visibleItems);
  const hasMoreItems = visibleItems < totalItems;

  if (!itinerario || itinerario.length === 0) {
    return (
      <div className="rounded-xl border border-gray-200 bg-gradient-to-br from-gray-50 to-white p-6 shadow-sm sm:p-8">
        <div className="py-8 text-center">
          <div className="mb-4 inline-flex h-16 w-16 items-center justify-center rounded-full bg-gray-100">
            <FiCalendar className="h-8 w-8 text-gray-400" />
          </div>
          <p className="text-base font-medium text-gray-600 sm:text-lg">
            No hay actividades programadas
          </p>
          <p className="mt-2 text-sm text-gray-500">
            El itinerario se actualizará pronto
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="mb-2 flex items-center justify-between border-b border-gray-200 pb-3">
        <div className="flex items-center gap-2 text-sm text-gray-600 sm:text-base">
          <FiCalendar className="h-4 w-4 text-blue-500 sm:h-5 sm:w-5" />
          <span className="font-medium">
            {normalizedItinerario.length}{" "}
            {normalizedItinerario.length === 1 ? "día" : "días"} de viaje
          </span>
        </div>
      </div>

      <div className="relative">
        {/* Línea de tiempo vertical - oculta en móvil */}
        <div className="absolute top-0 bottom-0 left-4 hidden w-0.5 bg-gradient-to-b from-blue-500 via-blue-400 to-blue-300 sm:block"></div>

        <div className="space-y-4 sm:space-y-6">
          {currentItems.map((item, index) => {
            const isExpanded = expandedItems.has(item.id);

            return (
              <div
                key={item.id}
                className="group animate-in fade-in-0 slide-in-from-left-2 relative"
                style={{ animationDelay: `${index * 100}ms` }}
              >
                {/* Badge del número de día */}
                <div className="absolute left-0 z-10 flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-r from-blue-500 to-blue-600 text-sm font-bold text-white transition-all duration-300 group-hover:scale-110 group-hover:shadow-lg sm:h-10 sm:w-10 sm:text-base">
                  {item.dia_numero}
                </div>

                {/* Card del día */}
                <div className="ml-10 overflow-hidden rounded-lg border border-gray-200 bg-white shadow-sm transition-all duration-300 hover:border-blue-200 hover:shadow-md sm:ml-14 sm:rounded-xl">
                  <div
                    className="cursor-pointer p-4 transition-colors duration-200 hover:bg-gray-50 sm:p-5"
                    onClick={() => toggleExpanded(item.id)}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex min-w-0 flex-1 items-start gap-3">
                        <div className="hidden flex-shrink-0 rounded-lg bg-blue-50 p-2 transition-colors duration-200 group-hover:bg-blue-100 sm:block">
                          <FiCalendar className="h-5 w-5 text-blue-500" />
                        </div>
                        <div className="min-w-0 flex-1">
                          <h3 className="mb-1 text-base font-bold text-gray-800 transition-colors duration-200 group-hover:text-blue-600 sm:mb-2 sm:text-lg">
                            Día {item.dia_numero}
                          </h3>

                          <div className="text-xs text-gray-600 sm:text-sm">
                            <p className="line-clamp-2 leading-relaxed">
                              {item.descripcion}
                            </p>
                          </div>
                        </div>
                      </div>

                      <div className="ml-2 flex-shrink-0 rounded-full p-1 transition-colors duration-200 hover:bg-gray-100">
                        {isExpanded ? (
                          <FiChevronUp className="h-4 w-4 text-gray-400 sm:h-5 sm:w-5" />
                        ) : (
                          <FiChevronDown className="h-4 w-4 text-gray-400 sm:h-5 sm:w-5" />
                        )}
                      </div>
                    </div>
                  </div>

                  {isExpanded && (
                    <div className="animate-in slide-in-from-top-2 border-t border-gray-50 px-4 pb-4 duration-300 sm:px-5 sm:pb-5">
                      <div className="pt-3 sm:pt-4">
                        <p className="text-sm leading-relaxed whitespace-pre-line text-gray-700 sm:text-base">
                          {item.descripcion}
                        </p>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div className="mt-6 space-y-4 border-t border-gray-100 pt-4 sm:mt-8 sm:pt-6">
        {/* Progreso visual */}
        <div className="rounded-lg bg-gradient-to-r from-gray-50 to-blue-50 p-3 sm:p-4">
          <div className="mb-2 flex items-center justify-between text-xs text-gray-600 sm:text-sm">
            <span>Días mostrados</span>
            <span className="font-semibold text-blue-600">
              {visibleItems} de {totalItems}
            </span>
          </div>

          {/* Barra de progreso */}
          <div className="h-2 w-full overflow-hidden rounded-full bg-gray-200">
            <div
              className="h-2 rounded-full bg-gradient-to-r from-blue-500 to-indigo-600 transition-all duration-500 ease-out"
              style={{
                width: `${Math.min(Math.max((visibleItems / totalItems) * 100, 0), 100)}%`,
              }}
            ></div>
          </div>
        </div>

        {/* Botones de navegación */}
        <div className="flex flex-col justify-center gap-2 sm:flex-row sm:gap-3">
          {hasMoreItems && (
            <button
              onClick={showMoreItems}
              className="inline-flex transform items-center justify-center rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:bg-blue-700 hover:shadow-md sm:px-6 sm:py-3 sm:text-base"
            >
              <span>
                Ver {Math.min(itemsPerPage, totalItems - visibleItems)} días más
              </span>
              <svg
                className="ml-2 h-4 w-4"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M19 9l-7 7-7-7"
                />
              </svg>
            </button>
          )}

          {visibleItems > itemsPerPage && (
            <button
              onClick={showLessItems}
              className="inline-flex transform items-center justify-center rounded-lg bg-gray-600 px-4 py-2.5 text-sm font-medium text-white shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:bg-gray-700 hover:shadow-md sm:px-6 sm:py-3 sm:text-base"
            >
              <svg
                className="mr-2 h-4 w-4"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M5 15l7-7 7 7"
                />
              </svg>
              <span>Mostrar menos</span>
            </button>
          )}
        </div>

        {/* Mensaje informativo */}
        {!hasMoreItems && totalItems > itemsPerPage && (
          <div className="text-center">
            <div className="inline-flex items-center rounded-full border border-green-200 bg-green-50 px-3 py-2 text-xs font-medium text-green-700 sm:px-4 sm:text-sm">
              <svg
                className="mr-2 h-4 w-4"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M5 13l4 4L19 7"
                />
              </svg>
              ¡Has visto todo el itinerario!
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Itinerary;
