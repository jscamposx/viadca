import { FiDollarSign, FiCalendar, FiAlertTriangle } from "react-icons/fi";
import type { ReactNode } from "react";
import { formatPrecio, sanitizeMoneda } from "@/shared/utils/priceUtils";
import type { PaqueteDetallado } from "@/features/package/packageTypes";

const InfoCard = ({
  icon,
  title,
  value,
  subtitle,
  colorClass,
  gradientClass,
  index,
}: {
  icon: ReactNode;
  title: string;
  value: ReactNode;
  subtitle?: ReactNode;
  colorClass?: string;
  gradientClass?: string;
  index: number;
}) => (
  <div
    className={`group relative overflow-hidden rounded-card border border-border-subtle/50 bg-card backdrop-blur-sm transition-all duration-300 md:rounded-card ${colorClass}`}
    style={{ animationDelay: `${index * 150}ms` }}
  >
    <div
      className={`absolute inset-0 opacity-0 transition-opacity duration-300 md:group-hover:opacity-10 ${gradientClass}`}
    ></div>

    {/* Mobile: Diseño horizontal compacto */}
    <div className="relative flex items-center gap-4 p-4 md:block md:items-start md:gap-0 md:p-6">
      <div
        className={`inline-flex h-12 w-12 items-center justify-center rounded-card md:mb-4 md:h-14 md:w-14 md:rounded-card ${gradientClass} flex-shrink-0 transition-transform duration-300 md:group-hover:scale-110`}
      >
        <div className="scale-90 text-white md:scale-100">{icon}</div>
      </div>

      <div className="flex-1 md:space-y-2">
        <h3 className="text-xs font-semibold tracking-wider text-muted uppercase md:text-sm">
          {title}
        </h3>
        <p className="text-lg leading-tight font-bold text-fg md:text-xl">
          {value}
        </p>
        {subtitle && (
          <p className="text-xs font-medium text-muted md:text-sm">
            {subtitle}
          </p>
        )}
      </div>

      <div className="absolute top-4 right-4 hidden h-8 w-8 rounded-full bg-gradient-to-br from-white/20 to-white/10 opacity-0 transition-opacity duration-300 group-hover:opacity-100 md:block"></div>
    </div>

    <div
      className={`absolute right-0 bottom-0 left-0 h-1 ${gradientClass} scale-x-0 transform transition-transform duration-300 md:group-hover:scale-x-100`}
    ></div>
  </div>
);

const PackageInfo = ({ paquete }: { paquete: PaqueteDetallado }) => {
  const moneda = sanitizeMoneda(paquete.moneda);
  const personasValue = parseInt(String(paquete?.personas ?? ""), 10);
  const personasValidas = !isNaN(personasValue) && personasValue > 0;

  const formatDate = (dateString?: string | null) => {
    if (!dateString) return "Por confirmar";

    // Parsear la fecha como UTC para evitar desfases de zona horaria
    const [year, month, day] = (dateString.split("T")[0] ?? "").split("-");
    const d = new Date(
      parseInt(year ?? ""),
      parseInt(month ?? "") - 1,
      parseInt(day ?? ""),
    );

    if (isNaN(d.getTime())) return "Por confirmar";

    return d.toLocaleDateString("es-MX", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  const precioTotalFormatted = formatPrecio(paquete?.precio_total, moneda);
  const hasPrecioVuelo =
    paquete?.precio_vuelo != null &&
    parseFloat(String(paquete.precio_vuelo)) > 0;
  const hasPrecioHospedaje =
    paquete?.precio_hospedaje != null &&
    parseFloat(String(paquete.precio_hospedaje)) > 0;
  const precioVueloFormatted = hasPrecioVuelo
    ? formatPrecio(paquete.precio_vuelo, moneda)
    : null;
  const precioHospedajeFormatted = hasPrecioHospedaje
    ? formatPrecio(paquete.precio_hospedaje, moneda)
    : null;
  const precioPorPersonaFormatted =
    personasValidas && paquete?.precio_total
      ? formatPrecio(
          (parseFloat(String(paquete?.precio_total ?? "")) || 0) /
            personasValue,
          moneda,
        )
      : null;

  return (
    <div className="space-y-4 md:space-y-8">
      {/* Mobile: Grid de 1 columna, Desktop: 4 columnas */}
      <div className="grid grid-cols-1 gap-3 md:grid-cols-2 md:gap-6 lg:grid-cols-4">
        <InfoCard
          icon={<FiCalendar className="h-6 w-6 md:h-7 md:w-7" />}
          title="Duración Total"
          value={`${paquete.duracion_dias} días`}
          subtitle={`${Math.max(Number(paquete.duracion_dias || 1) - 1, 0)} noches`}
          colorClass="hover:bg-accent/10"
          gradientClass="bg-accent-bg"
          index={0}
        />

        <InfoCard
          icon={<FiDollarSign className="h-6 w-6 md:h-7 md:w-7" />}
          title="Precio Total"
          value={
            <>
              <span>{precioTotalFormatted}</span>
              {precioTotalFormatted && (
                <span className="ml-1.5 text-[10px] font-semibold text-warning md:text-xs">
                  ({moneda})
                </span>
              )}
              {personasValidas && precioPorPersonaFormatted && (
                <span className="mt-0.5 block text-xs font-semibold text-warning md:mt-1 md:text-sm">
                  {precioPorPersonaFormatted} por persona
                </span>
              )}
            </>
          }
          subtitle={
            personasValidas ? (
              <span>
                Para {personasValue} viajero
                {personasValue > 1 ? "s" : ""}
              </span>
            ) : (
              <span>Precio final del paquete</span>
            )
          }
          colorClass="hover:bg-warning/10"
          gradientClass="bg-warning-bg"
          index={1}
        />

        <InfoCard
          icon={<FiCalendar className="h-6 w-6 md:h-7 md:w-7" />}
          title="Fecha de Inicio"
          value={formatDate(paquete.fecha_inicio)}
          subtitle="Salida estimada"
          colorClass="hover:bg-success/10"
          gradientClass="bg-success-bg"
          index={2}
        />

        <InfoCard
          icon={<FiCalendar className="h-6 w-6 md:h-7 md:w-7" />}
          title="Fecha de Fin"
          value={formatDate(paquete.fecha_fin)}
          subtitle="Regreso estimado"
          colorClass="hover:bg-accent/10"
          gradientClass="bg-accent-bg"
          index={3}
        />
      </div>

      {(hasPrecioVuelo || hasPrecioHospedaje) && (
        <div className="rounded-card border border-border-subtle/70 bg-card p-4 md:rounded-card md:p-5 lg:p-6">
          <h4 className="mb-3 flex items-center gap-2 text-xs font-semibold text-fg md:mb-4 md:text-sm">
            <FiDollarSign className="h-3.5 w-3.5 text-muted md:h-4 md:w-4" />
            Desglose de precios
          </h4>
          <ul className="space-y-2 text-xs text-muted md:text-sm">
            {hasPrecioVuelo && (
              <li className="flex justify-between">
                <span className="font-medium">Vuelo</span>
                <span className="font-semibold text-fg">
                  {precioVueloFormatted}
                  <span className="ml-1 text-[10px] text-muted md:text-[11px]">
                    {moneda}
                  </span>
                </span>
              </li>
            )}
            {hasPrecioHospedaje && (
              <li className="flex justify-between">
                <span className="font-medium">Hospedaje</span>
                <span className="font-semibold text-fg">
                  {precioHospedajeFormatted}
                  <span className="ml-1 text-[10px] text-muted md:text-[11px]">
                    {moneda}
                  </span>
                </span>
              </li>
            )}
            <li className="mt-1 flex justify-between border-t border-border-subtle pt-2 md:pt-3">
              <span className="font-semibold text-fg">Total</span>
              <span className="font-bold text-accent">
                {precioTotalFormatted}
                <span className="ml-1 text-[10px] text-accent md:text-[11px]">
                  {moneda}
                </span>
              </span>
            </li>
          </ul>
        </div>
      )}

      <div className="rounded-card border border-warning/25 bg-warning/10 p-4 md:rounded-card md:p-6">
        <div className="flex items-start gap-2.5 md:gap-3">
          <div className="mt-0.5 flex h-7 w-7 flex-shrink-0 items-center justify-center rounded-full bg-warning/10 md:mt-1 md:h-8 md:w-8">
            <FiAlertTriangle className="h-3.5 w-3.5 text-warning md:h-4 md:w-4" />
          </div>
          <div>
            <h4 className="mb-0.5 text-sm font-semibold text-warning md:mb-1 md:text-base">
              Importante
            </h4>
            <p className="text-xs leading-relaxed text-warning md:text-sm">
              Los precios pueden variar según disponibilidad, temporada y tipo
              de cambio. Confirma el costo final al reservar.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PackageInfo;
