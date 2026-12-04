import { FiDollarSign, FiCalendar, FiAlertTriangle } from "react-icons/fi";
import { formatPrecio, sanitizeMoneda } from "../../../utils/priceUtils";

const InfoCard = ({
  icon,
  title,
  value,
  subtitle,
  colorClass,
  gradientClass,
  index,
}) => (
  <div
    className={`group relative overflow-hidden rounded-xl border border-slate-200/50 bg-white shadow-md backdrop-blur-sm transition-all duration-300 hover:shadow-xl md:rounded-2xl md:shadow-lg ${colorClass}`}
    style={{ animationDelay: `${index * 150}ms` }}
  >
    <div
      className={`absolute inset-0 opacity-0 transition-opacity duration-300 md:group-hover:opacity-10 ${gradientClass}`}
    ></div>

    {/* Mobile: Diseño horizontal compacto */}
    <div className="relative flex items-center gap-4 p-4 md:block md:items-start md:gap-0 md:p-6">
      <div
        className={`inline-flex h-12 w-12 items-center justify-center rounded-xl md:mb-4 md:h-14 md:w-14 md:rounded-2xl ${gradientClass} flex-shrink-0 shadow-lg transition-transform duration-300 md:group-hover:scale-110`}
      >
        <div className="scale-90 text-white md:scale-100">{icon}</div>
      </div>

      <div className="flex-1 md:space-y-2">
        <h3 className="text-xs font-semibold tracking-wider text-slate-500 uppercase md:text-sm">
          {title}
        </h3>
        <p className="text-lg leading-tight font-bold text-slate-800 md:text-xl">
          {value}
        </p>
        {subtitle && (
          <p className="text-xs font-medium text-slate-600 md:text-sm">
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

const PackageInfo = ({ paquete }) => {
  const moneda = sanitizeMoneda(paquete.moneda);
  const personasValue = parseInt(paquete?.personas, 10);
  const personasValidas = !isNaN(personasValue) && personasValue > 0;

  const formatDate = (dateString) => {
    if (!dateString) return "Por confirmar";

    // Parsear la fecha como UTC para evitar desfases de zona horaria
    const [year, month, day] = dateString.split("T")[0].split("-");
    const d = new Date(parseInt(year), parseInt(month) - 1, parseInt(day));

    if (isNaN(d.getTime())) return "Por confirmar";

    return d.toLocaleDateString("es-MX", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  const precioTotalFormatted = formatPrecio(paquete?.precio_total, moneda);
  const hasPrecioVuelo =
    paquete?.precio_vuelo != null && parseFloat(paquete.precio_vuelo) > 0;
  const hasPrecioHospedaje =
    paquete?.precio_hospedaje != null &&
    parseFloat(paquete.precio_hospedaje) > 0;
  const precioVueloFormatted = hasPrecioVuelo
    ? formatPrecio(paquete.precio_vuelo, moneda)
    : null;
  const precioHospedajeFormatted = hasPrecioHospedaje
    ? formatPrecio(paquete.precio_hospedaje, moneda)
    : null;
  const precioPorPersonaFormatted =
    personasValidas && paquete?.precio_total
      ? formatPrecio(
          (parseFloat(paquete?.precio_total) || 0) / personasValue,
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
          subtitle={`${Math.max((paquete.duracion_dias || 1) - 1, 0)} noches`}
          colorClass="hover:bg-blue-50/30"
          gradientClass="bg-gradient-to-br from-blue-500 to-cyan-600"
          index={0}
        />

        <InfoCard
          icon={<FiDollarSign className="h-6 w-6 md:h-7 md:w-7" />}
          title="Precio Total"
          value={
            <>
              <span>{precioTotalFormatted}</span>
              {precioTotalFormatted && (
                <span className="ml-1.5 text-[10px] font-semibold text-amber-700 md:text-xs">
                  ({moneda})
                </span>
              )}
              {personasValidas && precioPorPersonaFormatted && (
                <span className="mt-0.5 block text-xs font-semibold text-amber-600 md:mt-1 md:text-sm">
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
          colorClass="hover:bg-amber-50/30"
          gradientClass="bg-gradient-to-br from-amber-500 to-orange-600"
          index={1}
        />

        <InfoCard
          icon={<FiCalendar className="h-6 w-6 md:h-7 md:w-7" />}
          title="Fecha de Inicio"
          value={formatDate(paquete.fecha_inicio)}
          subtitle="Salida estimada"
          colorClass="hover:bg-emerald-50/30"
          gradientClass="bg-gradient-to-br from-emerald-500 to-green-600"
          index={2}
        />

        <InfoCard
          icon={<FiCalendar className="h-6 w-6 md:h-7 md:w-7" />}
          title="Fecha de Fin"
          value={formatDate(paquete.fecha_fin)}
          subtitle="Regreso estimado"
          colorClass="hover:bg-purple-50/30"
          gradientClass="bg-gradient-to-br from-purple-500 to-indigo-600"
          index={3}
        />
      </div>

      {(hasPrecioVuelo || hasPrecioHospedaje) && (
        <div className="rounded-xl border border-slate-200/70 bg-white/70 p-4 shadow-inner backdrop-blur-sm md:rounded-2xl md:p-5 lg:p-6">
          <h4 className="mb-3 flex items-center gap-2 text-xs font-semibold text-slate-700 md:mb-4 md:text-sm">
            <FiDollarSign className="h-3.5 w-3.5 text-slate-500 md:h-4 md:w-4" />
            Desglose de precios
          </h4>
          <ul className="space-y-2 text-xs text-slate-600 md:text-sm">
            {hasPrecioVuelo && (
              <li className="flex justify-between">
                <span className="font-medium">Vuelo</span>
                <span className="font-semibold text-slate-800">
                  {precioVueloFormatted}
                  <span className="ml-1 text-[10px] text-slate-500 md:text-[11px]">
                    {moneda}
                  </span>
                </span>
              </li>
            )}
            {hasPrecioHospedaje && (
              <li className="flex justify-between">
                <span className="font-medium">Hospedaje</span>
                <span className="font-semibold text-slate-800">
                  {precioHospedajeFormatted}
                  <span className="ml-1 text-[10px] text-slate-500 md:text-[11px]">
                    {moneda}
                  </span>
                </span>
              </li>
            )}
            <li className="mt-1 flex justify-between border-t border-slate-200 pt-2 md:pt-3">
              <span className="font-semibold text-slate-700">Total</span>
              <span className="bg-gradient-to-r from-blue-600 to-cyan-600 bg-clip-text font-bold text-transparent">
                {precioTotalFormatted}
                <span className="ml-1 text-[10px] text-blue-600 md:text-[11px]">
                  {moneda}
                </span>
              </span>
            </li>
          </ul>
        </div>
      )}

      <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-4 md:rounded-2xl md:p-6">
        <div className="flex items-start gap-2.5 md:gap-3">
          <div className="mt-0.5 flex h-7 w-7 flex-shrink-0 items-center justify-center rounded-full bg-amber-100 md:mt-1 md:h-8 md:w-8">
            <FiAlertTriangle className="h-3.5 w-3.5 text-amber-700 md:h-4 md:w-4" />
          </div>
          <div>
            <h4 className="mb-0.5 text-sm font-semibold text-amber-900 md:mb-1 md:text-base">
              Importante
            </h4>
            <p className="text-xs leading-relaxed text-amber-800 md:text-sm">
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
