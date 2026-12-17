import { useId } from "react";
import {
  FiActivity,
  FiDollarSign,
  FiFilter,
  FiTag,
  FiUsers,
  FiX,
} from "react-icons/fi";
import type { MayoristaDeAdmin } from "@/features/admin/adminTypes";

/**
 * El panel de filtros avanzados que se despliega bajo la barra de busqueda:
 * rango de precio, mayorista, tipo de producto y estado.
 *
 * El precio es el unico que no entiende el backend, asi que se aplica en
 * el cliente sobre lo que haya llegado. Por eso el contador de abajo dice
 * "N de M total": M es lo recibido, no lo que existe.
 */
const PackageFilterPanel = ({
  precioMin,
  precioMax,
  onPrecioMin,
  onPrecioMax,
  mayorista,
  onMayorista,
  mayoristas,
  mayoristasCargando,
  tipoProducto,
  onTipoProducto,
  tiposDeProducto,
  estado,
  onEstado,
  visibles,
  total,
  onLimpiar,
  onCerrar,
}: {
  precioMin?: string | number;
  precioMax?: string | number;
  onPrecioMin: (valor: string) => void;
  onPrecioMax: (valor: string) => void;
  mayorista?: string;
  onMayorista: (valor: string) => void;
  mayoristas?: MayoristaDeAdmin[] | null;
  mayoristasCargando?: boolean;
  tipoProducto?: string;
  onTipoProducto: (valor: string) => void;
  tiposDeProducto: string[];
  estado?: string;
  onEstado: (valor: string) => void;
  visibles: number;
  total: number;
  onLimpiar: () => void;
  onCerrar: () => void;
}) => {
  const fieldId = useId();

  return (
    <div className="mt-3 rounded-control bg-card p-3 sm:mt-4 sm:rounded-card sm:p-4 lg:rounded-card lg:p-6">
      <div className="mb-3 flex items-center justify-between sm:mb-4 lg:mb-6">
        <h3 className="text-sm font-semibold text-fg sm:text-base lg:text-xl">
          Filtros avanzados
        </h3>
        <button
          onClick={() => onCerrar()}
          className="rounded-full p-2 transition hover:bg-divider"
        >
          <FiX className="h-4 w-4 text-muted sm:h-5 sm:w-5" />
        </button>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:gap-5 md:grid-cols-2 lg:gap-6 2xl:grid-cols-4">
        {/* Rango de precios */}
        <div className="min-w-0">
          <label
            htmlFor={`${fieldId}-campo1`}
            className="mb-2 block text-sm font-medium text-fg lg:mb-3"
          >
            <FiDollarSign className="mr-1 inline h-4 w-4" /> Rango de precios
          </label>
          <div className="grid grid-cols-2 gap-2">
            <input
              id={`${fieldId}-campo1`}
              type="number"
              inputMode="decimal"
              min="0"
              placeholder="Mínimo"
              value={precioMin}
              onChange={(e) => onPrecioMin(e.target.value)}
              className="w-full min-w-0 rounded-control border border-border-subtle px-3 py-2.5 text-base focus:border-transparent focus:ring-2 focus:ring-accent/30 sm:text-sm lg:rounded-card lg:py-3 lg:text-base"
            />
            <input
              type="number"
              inputMode="decimal"
              min="0"
              placeholder="Máximo"
              value={precioMax}
              onChange={(e) => onPrecioMax(e.target.value)}
              className="w-full min-w-0 rounded-control border border-border-subtle px-3 py-2.5 text-base focus:border-transparent focus:ring-2 focus:ring-accent/30 sm:text-sm lg:rounded-card lg:py-3 lg:text-base"
            />
          </div>
        </div>

        {/* Mayorista */}
        <div className="min-w-0">
          <label
            htmlFor={`${fieldId}-campo2`}
            className="mb-2 block text-sm font-medium text-fg lg:mb-3"
          >
            <FiUsers className="mr-1 inline h-4 w-4" /> Mayorista
          </label>
          <select
            id={`${fieldId}-campo2`}
            value={mayorista}
            onChange={(e) => onMayorista(e.target.value)}
            className="w-full min-w-0 rounded-control border border-border-subtle px-3 py-2.5 text-base focus:border-transparent focus:ring-2 focus:ring-accent/30 sm:text-sm lg:rounded-card lg:py-3 lg:text-base"
            disabled={mayoristasCargando}
          >
            <option value="">Todos los mayoristas</option>
            {(mayoristas || []).map((m) => (
              <option key={m.id} value={m.id}>
                {m.nombre} ({m.clave})
              </option>
            ))}
          </select>
        </div>

        {/* Tipo de producto */}
        <div className="min-w-0">
          <label
            htmlFor={`${fieldId}-campo3`}
            className="mb-2 block text-sm font-medium text-fg lg:mb-3"
          >
            <FiTag className="mr-1 inline h-4 w-4" /> Tipo de producto
          </label>
          <select
            id={`${fieldId}-campo3`}
            value={tipoProducto}
            onChange={(e) => onTipoProducto(e.target.value)}
            className="w-full min-w-0 rounded-control border border-border-subtle px-3 py-2.5 text-base focus:border-transparent focus:ring-2 focus:ring-accent/30 sm:text-sm lg:rounded-card lg:py-3 lg:text-base"
          >
            <option value="">Todos los tipos</option>
            {tiposDeProducto.map((tipo) => (
              <option key={tipo} value={tipo}>
                {tipo}
              </option>
            ))}
          </select>
        </div>

        {/* Estado del paquete */}
        <div className="min-w-0">
          <label
            htmlFor={`${fieldId}-campo4`}
            className="mb-2 block text-sm font-medium text-fg lg:mb-3"
          >
            <FiActivity className="mr-1 inline h-4 w-4" /> Estado del paquete
          </label>
          <select
            id={`${fieldId}-campo4`}
            value={estado}
            onChange={(e) => onEstado(e.target.value)}
            className="w-full min-w-0 rounded-control border border-border-subtle px-3 py-2.5 text-base focus:border-transparent focus:ring-2 focus:ring-accent/30 sm:text-sm lg:rounded-card lg:py-3 lg:text-base"
          >
            <option value="">Todos los estados</option>
            <option value="activo">Paquetes activos</option>
            <option value="inactivo">Paquetes inactivos</option>
          </select>
        </div>
      </div>

      {/* Botones de acción */}
      <div className="mt-4 flex flex-col items-center justify-between gap-3 border-t border-border-subtle pt-4 lg:mt-6 lg:flex-row lg:gap-4 lg:pt-6">
        <div className="order-2 text-center text-sm text-muted lg:order-1 lg:text-left lg:text-base">
          <span className="font-semibold text-accent">{visibles}</span>
          <span>
            {" "}
            paquete{visibles !== 1 ? "s" : ""} encontrado
            {visibles !== 1 ? "s" : ""}
          </span>
          <span className="ml-2 text-muted">de {total} total</span>
        </div>
        <div className="order-1 flex w-full flex-col gap-2 min-[380px]:flex-row sm:gap-3 lg:order-2 lg:w-auto lg:gap-4">
          <button
            type="button"
            onClick={onLimpiar}
            className="flex-1 rounded-control border border-border-subtle bg-window px-4 py-2.5 text-sm font-medium whitespace-nowrap text-fg transition-all duration-200 lg:flex-none lg:rounded-card lg:px-6 lg:py-3 lg:text-base"
          >
            Limpiar todo
          </button>
          <button
            type="button"
            onClick={() => onCerrar()}
            className="flex flex-1 items-center justify-center gap-2 rounded-control bg-accent-bg px-4 py-2.5 text-sm font-medium whitespace-nowrap text-white transition-all duration-200 lg:flex-none lg:rounded-card lg:px-6 lg:py-3 lg:text-base"
          >
            <FiFilter className="h-4 w-4 shrink-0" />
            Aplicar filtros
          </button>
        </div>
      </div>
    </div>
  );
};

export default PackageFilterPanel;
