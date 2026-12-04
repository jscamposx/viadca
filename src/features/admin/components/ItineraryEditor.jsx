const ItineraryEditor = ({
  itinerario,
  onItinerarioChange,
  onAddItinerario,
  onRemoveItinerario,
}) => (
  <div className="space-y-4">
    <div className="flex items-center justify-end">
      <button
        type="button"
        onClick={onAddItinerario}
        className="flex items-center gap-1 rounded-control bg-accent-bg px-4 py-2 text-white transition-colors duration-200 hover:bg-accent-bg"
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          className="h-5 w-5"
          viewBox="0 0 20 20"
          fill="currentColor"
        >
          <path
            fillRule="evenodd"
            d="M10 5a1 1 0 011 1v3h3a1 1 0 110 2h-3v3a1 1 0 11-2 0v-3H6a1 1 0 110-2h3V6a1 1 0 011-1z"
            clipRule="evenodd"
          />
        </svg>
        Añadir Día
      </button>
    </div>

    <div className="space-y-3">
      {itinerario.map((item, index) => (
        <div
          key={index}
          className="rounded-control border border-border-subtle bg-card p-4 transition-shadow"
        >
          <div className="flex flex-col gap-3 sm:flex-row">
            <div className="flex items-center gap-2">
              <span className="font-medium text-muted">Día:</span>
              <input
                type="number"
                name="dia"
                min="1"
                value={item.dia}
                onChange={(e) => onItinerarioChange(index, e)}
                className="w-16 rounded-control border border-border-subtle p-2 text-center focus:border-accent focus:ring-2 focus:ring-accent/30"
                required
              />
            </div>

            <div className="flex-grow">
              <label
                htmlFor={`itinerario-${index}-descripcion`}
                className="mb-1 block text-sm font-medium text-fg"
              >
                Descripción
              </label>
              <textarea
                id={`itinerario-${index}-descripcion`}
                name="descripcion"
                value={item.descripcion}
                onChange={(e) => onItinerarioChange(index, e)}
                className="w-full rounded-control border border-border-subtle p-2 focus:border-accent focus:ring-2 focus:ring-accent/30"
                placeholder={`Actividades y detalles del día ${item.dia}`}
                rows="3"
                required
              />
            </div>

            <div className="flex items-end justify-end sm:items-center">
              <button
                type="button"
                onClick={() => onRemoveItinerario(index)}
                className="flex w-full items-center justify-center gap-1 rounded-control bg-destructive-bg px-3 py-2 text-white transition-colors duration-200 hover:bg-destructive-bg sm:w-auto"
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="h-5 w-5"
                  viewBox="0 0 20 20"
                  fill="currentColor"
                >
                  <path
                    fillRule="evenodd"
                    d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v6a1 1 0 102 0V8a1 1 0 00-1-1z"
                    clipRule="evenodd"
                  />
                </svg>
                Eliminar
              </button>
            </div>
          </div>
        </div>
      ))}
    </div>
  </div>
);

export default ItineraryEditor;
