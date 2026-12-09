import { useState } from "react";
import { FiCalendar, FiChevronDown, FiChevronUp } from "react-icons/fi";
import type { DiaDeItinerario } from "@/features/package/packageTypes";

const Itinerary = ({
  itinerario = [],
}: {
  itinerario?: DiaDeItinerario[] | null;
}) => {
  // Normalizar datos: convertir itinerario a formato consistente
  const normalizedItinerario = (itinerario ?? []).map((item, index) => ({
    id: item.id || index,
    dia_numero: item.dia_numero || item.dia || index + 1,
    descripcion: item.descripcion || "",
  }));

  const itemsPerPage = 3;
  const totalItems = normalizedItinerario.length;

  // Inicializar visibleItems con el mínimo entre itemsPerPage y el total de días
  const [expandedItems, setExpandedItems] = useState(
    new Set<string | number>(),
  );
  const [visibleItems, setVisibleItems] = useState(
    Math.min(itemsPerPage, totalItems),
  );

  const toggleExpanded = (id: string | number) => {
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
      <div className="rounded-card border border-border-subtle bg-card p-6 sm:p-8">
        <div className="py-8 text-center">
          <div className="mb-4 inline-flex h-16 w-16 items-center justify-center rounded-full bg-divider">
            <FiCalendar className="h-8 w-8 text-muted" />
          </div>
          <p className="text-base font-medium text-muted sm:text-lg">
            No hay actividades programadas
          </p>
          <p className="mt-2 text-sm text-muted">
            El itinerario se actualizará pronto
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="mb-2 flex items-center justify-between border-b border-border-subtle pb-3">
        <div className="flex items-center gap-2 text-sm text-muted sm:text-base">
          <FiCalendar className="h-4 w-4 text-accent sm:h-5 sm:w-5" />
          <span className="font-medium">
            {normalizedItinerario.length}{" "}
            {normalizedItinerario.length === 1 ? "día" : "días"} de viaje
          </span>
        </div>
      </div>

      <div className="relative">
        {/* Línea de tiempo vertical - oculta en móvil */}
        <div className="absolute top-0 bottom-0 left-4 hidden w-0.5 bg-accent-bg sm:block"></div>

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
                <div className="absolute left-0 z-10 flex h-8 w-8 items-center justify-center rounded-full bg-accent-bg text-sm font-bold text-white transition-all duration-300 group-hover:scale-110 sm:h-10 sm:w-10 sm:text-base">
                  {item.dia_numero}
                </div>

                {/* Card del día */}
                <div className="ml-10 overflow-hidden rounded-control border border-border-subtle bg-card transition-all duration-300 hover:border-accent/25 sm:ml-14 sm:rounded-card">
                  <button
                    type="button"
                    aria-expanded={isExpanded}
                    onClick={() => toggleExpanded(item.id)}
                    className="w-full cursor-pointer p-4 text-left transition-colors duration-200 hover:bg-window focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent sm:p-5"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex min-w-0 flex-1 items-start gap-3">
                        <div className="hidden flex-shrink-0 rounded-control bg-accent/10 p-2 transition-colors duration-200 group-hover:bg-accent/10 sm:block">
                          <FiCalendar className="h-5 w-5 text-accent" />
                        </div>
                        <div className="min-w-0 flex-1">
                          <h3 className="mb-1 text-base font-bold text-fg transition-colors duration-200 group-hover:text-accent sm:mb-2 sm:text-lg">
                            Día {item.dia_numero}
                          </h3>

                          <div className="text-xs text-muted sm:text-sm">
                            <p className="line-clamp-2 leading-relaxed">
                              {item.descripcion}
                            </p>
                          </div>
                        </div>
                      </div>

                      <div className="ml-2 flex-shrink-0 rounded-full p-1 transition-colors duration-200 hover:bg-divider">
                        {isExpanded ? (
                          <FiChevronUp className="h-4 w-4 text-muted sm:h-5 sm:w-5" />
                        ) : (
                          <FiChevronDown className="h-4 w-4 text-muted sm:h-5 sm:w-5" />
                        )}
                      </div>
                    </div>
                  </button>

                  {isExpanded && (
                    <div className="animate-in slide-in-from-top-2 border-t border-border-subtle px-4 pb-4 duration-300 sm:px-5 sm:pb-5">
                      <div className="pt-3 sm:pt-4">
                        <p className="text-sm leading-relaxed whitespace-pre-line text-fg sm:text-base">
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

      <div className="mt-6 space-y-4 border-t border-border-subtle pt-4 sm:mt-8 sm:pt-6">
        {/* Progreso visual */}
        <div className="rounded-control bg-window p-3 sm:p-4">
          <div className="mb-2 flex items-center justify-between text-xs text-muted sm:text-sm">
            <span>Días mostrados</span>
            <span className="font-semibold text-accent">
              {visibleItems} de {totalItems}
            </span>
          </div>

          {/* Barra de progreso */}
          <div className="h-2 w-full overflow-hidden rounded-full bg-divider">
            <div
              className="h-2 rounded-full bg-accent-bg transition-all duration-500 ease-out"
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
              className="inline-flex transform items-center justify-center rounded-control bg-accent-bg px-4 py-2.5 text-sm font-medium text-white transition-all duration-200 hover:-translate-y-0.5 hover:bg-accent-bg sm:px-6 sm:py-3 sm:text-base"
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
              className="inline-flex transform items-center justify-center rounded-control bg-fg px-4 py-2.5 text-sm font-medium text-window transition-all duration-200 hover:-translate-y-0.5 hover:bg-fg sm:px-6 sm:py-3 sm:text-base"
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
            <div className="inline-flex items-center rounded-full border border-success/25 bg-success/10 px-3 py-2 text-xs font-medium text-success sm:px-4 sm:text-sm">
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
