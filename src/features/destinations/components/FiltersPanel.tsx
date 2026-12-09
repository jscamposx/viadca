import { useId, useState, useEffect } from "react";
import { FiX, FiRotateCcw } from "react-icons/fi";

/** Los filtros del listado de paquetes, tal como los pinta el panel. */
export type FiltrosDePaquetes = {
  // Los numericos aceptan numero porque asi llegan desde la URL, y cadena
  // porque asi los teclea el usuario en el <input>.
  minPrecio: string | number;
  maxPrecio: string | number;
  minDuracion: string | number;
  maxDuracion: string | number;
  tipos: string[];
  continentes: string[];
};

/** Las dos claves que son listas, para el alternador. */
type ClaveDeLista = "tipos" | "continentes";

const defaultState: FiltrosDePaquetes = {
  minPrecio: "",
  maxPrecio: "",
  minDuracion: "",
  maxDuracion: "",
  tipos: [],
  continentes: [],
};

const TIPOS = [
  "Circuito",
  "Paquete",
  "Hotel",
  "Vuelo",
  "Traslado",
  "Excursión",
  "Combinado",
  "Crucero",
];
const CONTINENTES = ["América", "Europa", "Asia", "África", "Oceanía"];

const FiltersPanel = ({
  open,
  onClose,
  onApply,
  initial,
}: {
  open?: boolean;
  onClose?: () => void;
  onApply?: (filtros: FiltrosDePaquetes) => void;
  initial?: Partial<FiltrosDePaquetes>;
}) => {
  const fieldId = useId();
  const [values, setValues] = useState(defaultState);

  useEffect(() => {
    if (initial) setValues((v) => ({ ...v, ...initial }));
  }, [initial]);

  const update = (patch: Partial<FiltrosDePaquetes>) =>
    setValues((v) => ({ ...v, ...patch }));
  const toggleFromArray = (key: ClaveDeLista, val: string) => {
    setValues((v) => ({
      ...v,
      [key]: v[key].includes(val)
        ? v[key].filter((x) => x !== val)
        : [...v[key], val],
    }));
  };

  const reset = () => {
    setValues(defaultState);
    // Aplicar automáticamente los filtros vacíos
    onApply?.(defaultState);
    onClose?.();
  };

  const apply = () => {
    onApply?.(values);
    onClose?.();
  };

  // Bloquear scroll del body al abrir y compensar ancho del scrollbar para evitar salto de layout
  useEffect(() => {
    if (open) {
      const sbw = window.innerWidth - document.documentElement.clientWidth;
      const prevOverflow = document.body.style.overflow;
      const prevPaddingRight = document.body.style.paddingRight;
      document.body.dataset.prevOverflow = prevOverflow || "";
      document.body.dataset.prevPaddingRight = prevPaddingRight || "";
      document.body.style.overflow = "hidden";
      if (sbw > 0) {
        document.body.style.paddingRight = `${sbw}px`;
      }
      return () => {
        document.body.style.overflow = document.body.dataset.prevOverflow || "";
        document.body.style.paddingRight =
          document.body.dataset.prevPaddingRight || "";
        delete document.body.dataset.prevOverflow;
        delete document.body.dataset.prevPaddingRight;
      };
    }
  }, [open]);

  return (
    <div
      className={`fixed inset-0 z-[999999] ${open ? "" : "pointer-events-none"}`}
      aria-hidden={!open}
      style={{ isolation: "isolate" }}
    >
      {/* Overlay oscuro */}
      <button
        type="button"
        aria-label="Cerrar filtros"
        onClick={onClose}
        tabIndex={open ? 0 : -1}
        className={`absolute inset-0 bg-fg/80 backdrop-blur-md transition-opacity duration-300 ${open ? "opacity-100" : "pointer-events-none opacity-0"}`}
      />

      {/* Panel de filtros */}
      <aside
        className={`fixed top-0 right-0 bottom-0 z-[999999] flex w-full flex-col bg-card transition-transform duration-300 ease-out sm:w-[440px] sm:max-w-[90vw] md:w-[480px] ${open ? "translate-x-0" : "translate-x-full"}`}
        role="dialog"
        aria-modal="true"
        aria-label="Filtros de paquetes"
      >
        {/* Header con botón de cerrar */}
        <div className="flex flex-shrink-0 items-center justify-between border-b border-border-subtle/80 bg-card p-4 sm:p-5 lg:p-6">
          <div>
            <h3 className="text-lg font-bold text-fg sm:text-xl">
              Filtros avanzados
            </h3>
            <p className="mt-0.5 text-xs text-muted sm:text-sm">
              Personaliza tu búsqueda
            </p>
          </div>
          <button
            onClick={onClose}
            className="rounded-card border border-transparent p-2 text-muted transition-all hover:border-border-subtle hover:bg-card hover:text-fg hover:shadow active:scale-95 sm:p-2.5"
            aria-label="Cerrar filtros"
          >
            <FiX className="h-5 w-5 sm:h-6 sm:w-6" />
          </button>
        </div>

        {/* Contenido scrolleable */}
        <div className="flex-1 space-y-6 overflow-y-auto p-4 sm:space-y-7 sm:p-5 lg:p-6">
          {/* Precio */}
          <div>
            <h4 className="mb-3 flex items-center gap-2 text-sm font-semibold text-fg">
              <svg
                className="h-4 w-4 text-accent"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                />
              </svg>
              Precio (USD)
            </h4>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label
                  htmlFor={`${fieldId}-campo1`}
                  className="mb-1.5 block text-xs text-muted"
                >
                  Desde
                </label>
                <input
                  id={`${fieldId}-campo1`}
                  type="number"
                  value={values.minPrecio}
                  placeholder="0"
                  onChange={(e) => update({ minPrecio: e.target.value })}
                  className="w-full rounded-card border border-border-subtle bg-window px-4 py-2.5 text-sm transition-all outline-none focus:border-accent focus:bg-card focus:ring-2 focus:ring-accent/30"
                />
              </div>
              <div>
                <label
                  htmlFor={`${fieldId}-campo2`}
                  className="mb-1.5 block text-xs text-muted"
                >
                  Hasta
                </label>
                <input
                  id={`${fieldId}-campo2`}
                  type="number"
                  value={values.maxPrecio}
                  placeholder="∞"
                  onChange={(e) => update({ maxPrecio: e.target.value })}
                  className="w-full rounded-card border border-border-subtle bg-window px-4 py-2.5 text-sm transition-all outline-none focus:border-accent focus:bg-card focus:ring-2 focus:ring-accent/30"
                />
              </div>
            </div>
          </div>

          {/* Duración */}
          <div>
            <h4 className="mb-3 flex items-center gap-2 text-sm font-semibold text-fg">
              <svg
                className="h-4 w-4 text-accent"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
                />
              </svg>
              Duración (días)
            </h4>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label
                  htmlFor={`${fieldId}-campo3`}
                  className="mb-1.5 block text-xs text-muted"
                >
                  Desde
                </label>
                <input
                  id={`${fieldId}-campo3`}
                  type="number"
                  value={values.minDuracion}
                  placeholder="1"
                  onChange={(e) => update({ minDuracion: e.target.value })}
                  className="w-full rounded-card border border-border-subtle bg-window px-4 py-2.5 text-sm transition-all outline-none focus:border-accent focus:bg-card focus:ring-2 focus:ring-accent/30"
                />
              </div>
              <div>
                <label
                  htmlFor={`${fieldId}-campo4`}
                  className="mb-1.5 block text-xs text-muted"
                >
                  Hasta
                </label>
                <input
                  id={`${fieldId}-campo4`}
                  type="number"
                  value={values.maxDuracion}
                  placeholder="∞"
                  onChange={(e) => update({ maxDuracion: e.target.value })}
                  className="w-full rounded-card border border-border-subtle bg-window px-4 py-2.5 text-sm transition-all outline-none focus:border-accent focus:bg-card focus:ring-2 focus:ring-accent/30"
                />
              </div>
            </div>
          </div>

          {/* Tipo de producto */}
          <div>
            <h4 className="mb-3 flex items-center gap-2 text-sm font-semibold text-fg">
              <svg
                className="h-4 w-4 text-accent"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z"
                />
              </svg>
              Tipo de producto
            </h4>
            <div className="flex flex-wrap gap-2">
              {TIPOS.map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => toggleFromArray("tipos", t)}
                  className={`rounded-card border-2 px-3.5 py-2 text-sm font-medium transition-all active:scale-95 ${values.tipos.includes(t) ? "border-accent bg-accent-bg text-white" : "border-border-subtle bg-card text-muted hover:border-accent/25 hover:bg-accent/10"}`}
                >
                  {t}
                </button>
              ))}
            </div>
          </div>

          {/* Continente */}
          <div>
            <h4 className="mb-3 flex items-center gap-2 text-sm font-semibold text-fg">
              <svg
                className="h-4 w-4 text-accent"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M3.055 11H5a2 2 0 012 2v1a2 2 0 002 2 2 2 0 012 2v2.945M8 3.935V5.5A2.5 2.5 0 0010.5 8h.5a2 2 0 012 2 2 2 0 104 0 2 2 0 012-2h1.064M15 20.488V18a2 2 0 012-2h3.064M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                />
              </svg>
              Continente
            </h4>
            <div className="flex flex-wrap gap-2">
              {CONTINENTES.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => toggleFromArray("continentes", c)}
                  className={`rounded-card border-2 px-3.5 py-2 text-sm font-medium transition-all active:scale-95 ${values.continentes.includes(c) ? "border-accent bg-accent-bg text-white" : "border-border-subtle bg-card text-muted hover:border-accent/25 hover:bg-accent/10"}`}
                >
                  {c}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Footer con botones */}
        <div className="flex flex-shrink-0 items-center justify-between gap-3 border-t border-border-subtle bg-card p-4 sm:p-5 lg:p-6">
          <button
            onClick={reset}
            className="inline-flex items-center gap-2 rounded-card border border-border-subtle px-4 py-2.5 text-sm font-semibold text-muted transition-all hover:border-border-subtle hover:bg-card hover:text-fg hover:shadow active:scale-95 sm:px-5 sm:py-3"
          >
            <FiRotateCcw className="h-4 w-4" />
            <span className="hidden sm:inline">Limpiar</span>
          </button>
          <button
            onClick={apply}
            className="flex-1 rounded-card bg-accent-bg px-6 py-2.5 text-sm font-bold text-white transition-all focus:ring-2 focus:ring-accent/30 focus:ring-offset-2 focus:outline-none active:scale-95 sm:flex-none sm:px-8 sm:py-3"
          >
            Aplicar filtros
          </button>
        </div>
      </aside>
    </div>
  );
};

export default FiltersPanel;
