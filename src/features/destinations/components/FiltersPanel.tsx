import { useId, useState } from "react";
import type { ReactNode } from "react";
import Button from "@/shared/components/ui/Button";
import { Dialog, DialogContent } from "@/shared/components/ui/Dialog";
import { cn } from "@/shared/utils/cn";
import { MONEDAS, hayRangoDePrecio } from "../catalogoPaquetes";
import type {
  FiltrosDeCatalogo,
  OpcionesDeCatalogo,
} from "../catalogoPaquetes";

/**
 * El panel de filtros de `/paquetes`, sobre el `Dialog` de Radix.
 *
 * Antes era un `<aside role="dialog" aria-modal>` hecho a mano y siempre
 * montado: prometía un diálogo modal y **Tab se escapaba** a la página de
 * detrás, Escape no cerraba, y sus ~60 nodos vivían en el DOM con el panel
 * cerrado. Radix pone las tres cosas y desmonta al cerrar, que además
 * resuelve el borrador: cada apertura monta `Formulario` desde cero con los
 * filtros vigentes, sin sincronizar estado a mano.
 *
 * Solo se ofrecen los tipos y continentes que existen en el catálogo (ver
 * `opcionesDisponibles`): un grupo sin opciones no se pinta.
 */
type Borrador = {
  moneda: FiltrosDeCatalogo["moneda"];
  minPrecio: string;
  maxPrecio: string;
  minDuracion: string;
  maxDuracion: string;
  tipos: string[];
  continentes: string[];
};

const aBorrador = (f: FiltrosDeCatalogo): Borrador => ({
  moneda: f.moneda,
  minPrecio: f.minPrecio?.toString() ?? "",
  maxPrecio: f.maxPrecio?.toString() ?? "",
  minDuracion: f.minDuracion?.toString() ?? "",
  maxDuracion: f.maxDuracion?.toString() ?? "",
  tipos: f.tipos ?? [],
  continentes: f.continentes ?? [],
});

/** Un campo vacío o que no es número no filtra. */
const aFiltro = (texto: string) => {
  const n = Number(texto);
  return texto.trim() === "" || !Number.isFinite(n) ? undefined : n;
};

const aFiltros = (b: Borrador): FiltrosDeCatalogo => ({
  moneda: b.moneda,
  minPrecio: aFiltro(b.minPrecio),
  maxPrecio: aFiltro(b.maxPrecio),
  minDuracion: aFiltro(b.minDuracion),
  maxDuracion: aFiltro(b.maxDuracion),
  tipos: b.tipos,
  continentes: b.continentes,
});

const FiltersPanel = ({
  open,
  onOpenChange,
  onApply,
  filtros,
  opciones,
}: {
  open: boolean;
  onOpenChange: (abierto: boolean) => void;
  onApply: (filtros: FiltrosDeCatalogo) => void;
  filtros: FiltrosDeCatalogo;
  opciones: OpcionesDeCatalogo;
}) => (
  <Dialog open={open} onOpenChange={onOpenChange}>
    <DialogContent
      title="Filtros de paquetes"
      description="Acota el catálogo por precio, duración y tipo de viaje."
      className="flex max-w-lg flex-col p-0"
    >
      <Formulario
        inicial={aBorrador(filtros)}
        opciones={opciones}
        onApply={(f) => {
          onApply(f);
          onOpenChange(false);
        }}
      />
    </DialogContent>
  </Dialog>
);

const Formulario = ({
  inicial,
  opciones,
  onApply,
}: {
  inicial: Borrador;
  opciones: OpcionesDeCatalogo;
  onApply: (filtros: FiltrosDeCatalogo) => void;
}) => {
  const id = useId();
  const [b, setB] = useState(inicial);
  const poner = (parche: Partial<Borrador>) =>
    setB((v) => ({ ...v, ...parche }));
  const alternar = (clave: "tipos" | "continentes", valor: string) =>
    setB((v) => ({
      ...v,
      [clave]: v[clave].includes(valor)
        ? v[clave].filter((x) => x !== valor)
        : [...v[clave], valor],
    }));

  // Un rango necesita moneda: si no hay ninguna elegida, se marca la primera
  // al teclear, a la vista, en vez de suponerla por detrás.
  const ponerPrecio = (parche: Partial<Borrador>) =>
    setB((v) => ({
      ...v,
      ...parche,
      moneda: v.moneda ?? opciones.monedas[0] ?? "MXN",
    }));
  const alternarMoneda = (valor: string) => {
    const elegida = MONEDAS.find((m) => m === valor);
    setB((v) => {
      if (v.moneda !== elegida) return { ...v, moneda: elegida };
      return hayRangoDePrecio(aFiltros(v)) ? v : { ...v, moneda: undefined };
    });
  };
  const variasMonedas = opciones.monedas.length > 1;

  // Lo que viene de la URL se ofrece aunque ya no exista en el catálogo,
  // para que siempre se pueda desmarcar.
  const tipos = [...new Set([...opciones.tipos, ...b.tipos])];
  const continentes = [...new Set([...opciones.continentes, ...b.continentes])];

  return (
    <form
      className="flex max-h-[calc(100dvh-2rem)] min-h-0 flex-col"
      onSubmit={(e) => {
        e.preventDefault();
        onApply(aFiltros(b));
      }}
    >
      <header className="border-b border-border-subtle px-5 py-4 pr-14">
        <h2 className="text-lg font-bold text-fg">Filtros</h2>
        <p className="text-sm text-muted">Acota el catálogo a lo que buscas.</p>
      </header>

      <div className="min-h-0 flex-1 space-y-6 overflow-y-auto px-5 py-5">
        <Grupo titulo={b.moneda ? `Precio en ${b.moneda}` : "Precio"}>
          {variasMonedas && (
            <div className="mb-3">
              <Opciones
                valores={opciones.monedas}
                elegidos={b.moneda ? [b.moneda] : []}
                onAlternar={alternarMoneda}
              />
            </div>
          )}
          <Rango
            id={`${id}-precio`}
            desde={b.minPrecio}
            hasta={b.maxPrecio}
            onDesde={(v) => ponerPrecio({ minPrecio: v })}
            onHasta={(v) => ponerPrecio({ maxPrecio: v })}
            prefijo="$"
          />
        </Grupo>

        <Grupo titulo="Duración (días)">
          <Rango
            id={`${id}-dias`}
            desde={b.minDuracion}
            hasta={b.maxDuracion}
            onDesde={(v) => poner({ minDuracion: v })}
            onHasta={(v) => poner({ maxDuracion: v })}
          />
        </Grupo>

        {tipos.length > 0 && (
          <Grupo titulo="Tipo de viaje">
            <Opciones
              valores={tipos}
              elegidos={b.tipos}
              onAlternar={(v) => alternar("tipos", v)}
            />
          </Grupo>
        )}

        {continentes.length > 0 && (
          <Grupo titulo="Continente">
            <Opciones
              valores={continentes}
              elegidos={b.continentes}
              onAlternar={(v) => alternar("continentes", v)}
            />
          </Grupo>
        )}
      </div>

      <footer className="flex items-center justify-between gap-3 border-t border-border-subtle bg-headerbar/40 px-5 py-3">
        <Button variant="flat" onClick={() => onApply({})}>
          Limpiar
        </Button>
        <Button type="submit" variant="suggested" className="px-6">
          Ver resultados
        </Button>
      </footer>
    </form>
  );
};

const Grupo = ({
  titulo,
  children,
}: {
  titulo: string;
  children: ReactNode;
}) => (
  <fieldset>
    <legend className="mb-2.5 text-sm font-semibold text-fg">{titulo}</legend>
    {children}
  </fieldset>
);

const Rango = ({
  id,
  desde,
  hasta,
  onDesde,
  onHasta,
  prefijo,
}: {
  id: string;
  desde: string;
  hasta: string;
  onDesde: (v: string) => void;
  onHasta: (v: string) => void;
  prefijo?: string;
}) => (
  <div className="grid grid-cols-2 gap-3">
    {(
      [
        ["desde", "Desde", desde, onDesde, "0"],
        ["hasta", "Hasta", hasta, onHasta, "Sin límite"],
      ] as const
    ).map(([clave, etiqueta, valor, cambiar, marcador]) => (
      <div key={clave}>
        <label
          htmlFor={`${id}-${clave}`}
          className="mb-1 block text-xs text-muted"
        >
          {etiqueta}
        </label>
        <div className="relative">
          {prefijo && (
            <span className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-sm text-muted">
              {prefijo}
            </span>
          )}
          <input
            id={`${id}-${clave}`}
            type="number"
            inputMode="numeric"
            min={0}
            value={valor}
            placeholder={marcador}
            onChange={(e) => cambiar(e.target.value)}
            className={cn(
              "h-10 w-full rounded-control border border-border-subtle bg-view pr-3 text-sm text-fg outline-none placeholder:text-muted focus:border-accent focus:ring-2 focus:ring-accent/30",
              prefijo ? "pl-7" : "pl-3",
            )}
          />
        </div>
      </div>
    ))}
  </div>
);

const Opciones = ({
  valores,
  elegidos,
  onAlternar,
}: {
  valores: string[];
  elegidos: string[];
  onAlternar: (valor: string) => void;
}) => (
  <div className="flex flex-wrap gap-2">
    {valores.map((v) => {
      const activo = elegidos.includes(v);
      return (
        <button
          key={v}
          type="button"
          aria-pressed={activo}
          onClick={() => onAlternar(v)}
          className={cn(
            "h-8 rounded-full border px-3.5 text-sm font-medium transition-colors",
            "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent",
            activo
              ? "border-transparent bg-accent-bg text-accent-fg"
              : "border-border-subtle bg-card text-fg hover:bg-divider",
          )}
        >
          {v}
        </button>
      );
    })}
  </div>
);

export default FiltersPanel;
