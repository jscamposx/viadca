import { useId, useState, useMemo } from "react";
import { useController, useFormContext } from "react-hook-form";
import {
  FiDollarSign,
  FiPercent,
  FiAlertTriangle,
  FiUsers,
  FiTrendingDown,
  FiCreditCard,
  FiTag,
  FiPackage,
  FiMapPin,
} from "react-icons/fi";
import { formatPrecio, sanitizeMoneda } from "@/shared/utils/priceUtils";
import { useNumericField } from "@/features/admin/hooks/useNumericField";
import { cn } from "@/shared/utils/cn";
import { bordeDeCampo } from "@/features/admin/utils/fieldStyles";
import FieldError from "./FieldError";
import {
  aEnteroDeFormulario,
  aNumeroDeFormulario,
} from "@/features/admin/packageFormTypes";
import type {
  DatosDeFormularioDePaquete,
  NumeroDeFormulario,
} from "@/features/admin/packageFormTypes";

const calcularTotalParaGuardar = (
  baseRaw: NumeroDeFormulario | undefined,
  descRaw: NumeroDeFormulario | undefined,
) => {
  const montoBase = aNumeroDeFormulario(baseRaw);
  const desc = aNumeroDeFormulario(descRaw);
  const validDesc =
    desc > 0 && desc <= montoBase ? desc : desc > montoBase ? montoBase : 0;
  const finalPrice = montoBase - validDesc;
  return finalPrice ? String(finalPrice) : "";
};

/**
 * Los precios del paquete.
 *
 * El administrador teclea el **total antes de descuento** y el
 * descuento. Lo que viaja al backend es `precio_total`, que es el precio
 * **final** (total − descuento); el total que se teclea se guarda en
 * `precio_original`, que el payload no manda y existe solo para que el
 * formulario no tenga que adivinarlo al reabrir un paquete.
 *
 * Esa derivación es la única razón por la que este componente tiene un
 * efecto: el campo que se edita no es el que se guarda. Antes eran dos
 * `useState` locales sincronizados con `formData` **en los dos
 * sentidos** por un efecto de 50 líneas, con guardas de igualdad para no
 * entrar en bucle. Ahora los dos campos son del formulario y el efecto
 * va en un solo sentido.
 *
 * Un descuento mayor que el total se avisa en rojo y, al guardar, el
 * precio final queda en vacío y la validación lo para. El valor que se
 * teclea se conserva tal cual: antes se recortaba al total por detrás,
 * lo que impedía escribir el descuento antes del total.
 */

const CAMPO_DINERO =
  "w-full rounded-card border-2 py-3 pr-3 pl-8 text-base font-semibold transition-all placeholder:font-normal placeholder:text-muted focus:ring-2";
const CAMPO_DESGLOSE =
  "w-full rounded-card border-2 bg-card py-3 pr-3 pl-8 text-base font-semibold transition-colors placeholder:font-normal placeholder:text-muted focus:ring-2";
const AVISO = "mt-2 flex items-center gap-1 text-xs";

const PricingForm = () => {
  const fieldId = useId();
  const {
    control,
    getValues,
    setValue,
    formState: { errors },
  } = useFormContext<DatosDeFormularioDePaquete>();

  // El total antes de descuento es el campo que se edita; `precio_total`
  // es el que se guarda, y se sincroniza directamente en `onChange`.
  const sincronizarPrecioTotal = (
    siguienteBase: NumeroDeFormulario | undefined,
    siguienteDesc: NumeroDeFormulario | undefined,
    tocado: boolean,
  ) => {
    const siguienteTotal = calcularTotalParaGuardar(
      siguienteBase,
      siguienteDesc,
    );
    if (getValues("precio_total") !== siguienteTotal) {
      setValue("precio_total", siguienteTotal, {
        shouldValidate: tocado,
      });
    }
  };

  const base = useNumericField("precio_original", "miles", (valor) => {
    sincronizarPrecioTotal(
      valor,
      getValues("descuento"),
      base.tocado || descuento.tocado,
    );
  });
  const descuento = useNumericField("descuento", "miles", (valor) => {
    sincronizarPrecioTotal(
      getValues("precio_original"),
      valor,
      base.tocado || descuento.tocado,
    );
  });
  const anticipo = useNumericField("anticipo");
  const personas = useNumericField("personas", "personas");
  const vuelo = useNumericField("precio_vuelo");
  const hospedaje = useNumericField("precio_hospedaje");

  // `sanitizeMoneda` existe porque el backend puede mandar cualquier
  // cosa aquí, así que la moneda se normaliza para enseñarla y se
  // normaliza otra vez al elegirla.
  const { field: campoMoneda } = useController({ name: "moneda", control });
  const moneda = sanitizeMoneda(campoMoneda.value || "MXN");

  const MONEDAS = ["MXN", "USD"];

  // Los desgloses opcionales: pura decisión de pantalla, no van al
  // backend. Si en edición llega un precio > 0 desde la API, se enciende
  // automáticamente al derivar del valor vigente.
  const [enableVueloManual, setEnableVueloManual] = useState(false);
  const [enableHospedajeManual, setEnableHospedajeManual] = useState(false);
  const enableVuelo = enableVueloManual || Number(vuelo.value) > 0;
  const enableHospedaje = enableHospedajeManual || Number(hospedaje.value) > 0;

  const formatCurrency = (value?: number | null) => {
    if (!value || isNaN(value)) return formatPrecio(0, moneda);
    return formatPrecio(value, moneda);
  };

  const calculations = useMemo(() => {
    const montoBase = aNumeroDeFormulario(base.value);
    const desc = aNumeroDeFormulario(descuento.value);
    const montoAnticipo = aNumeroDeFormulario(anticipo.value);
    const montoVuelo = enableVuelo ? aNumeroDeFormulario(vuelo.value) : 0;
    const montoHospedaje = enableHospedaje
      ? aNumeroDeFormulario(hospedaje.value)
      : 0;
    const personasRaw = aEnteroDeFormulario(personas.value);
    const personasValidas =
      !isNaN(personasRaw) && personasRaw > 0 ? personasRaw : null;

    const validDesc =
      desc > 0 && desc <= montoBase ? desc : desc > montoBase ? montoBase : 0;
    const finalPrice = montoBase - validDesc;
    const montoDescuento = validDesc;
    const porcentajeDescuento =
      montoBase > 0 && montoDescuento > 0
        ? ((montoDescuento / montoBase) * 100).toFixed(1)
        : 0;
    const porcentajeAnticipo =
      finalPrice > 0 && montoAnticipo > 0
        ? ((montoAnticipo / finalPrice) * 100).toFixed(1)
        : 0;
    const saldoPendiente = finalPrice - montoAnticipo;
    const sumaDesglose = montoVuelo + montoHospedaje;
    const precioPorPersona =
      personasValidas && finalPrice > 0 ? finalPrice / personasValidas : null;
    const precioBasePersona =
      personasValidas && montoBase > 0 ? montoBase / personasValidas : null;

    return {
      precioBase: montoBase,
      precioFinal: finalPrice,
      montoDescuento,
      porcentajeDescuento,
      anticipo: montoAnticipo,
      porcentajeAnticipo,
      saldoPendiente,
      vuelo: montoVuelo,
      hospedaje: montoHospedaje,
      sumaDesglose,
      excedeBase: montoBase > 0 && sumaDesglose > montoBase,
      personas: personasValidas,
      precioPorPersona,
      precioBasePersona,
    };
  }, [
    base.value,
    descuento.value,
    anticipo.value,
    personas.value,
    vuelo.value,
    hospedaje.value,
    enableVuelo,
    enableHospedaje,
  ]);

  const descuentoExcede =
    aNumeroDeFormulario(descuento.value) > aNumeroDeFormulario(base.value);
  const anticipoExcede =
    Boolean(anticipo.value) &&
    aNumeroDeFormulario(anticipo.value) > calculations.precioFinal;

  return (
    <div className="space-y-6">
      {/* Header con selector de moneda mejorado */}
      <div className="rounded-card border border-accent/25 bg-accent/10 p-4 sm:p-6">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor={`${fieldId}-moneda`}
              className="mb-2 flex items-center gap-2 text-sm font-semibold text-fg"
            >
              <FiTag className="h-4 w-4 text-accent" />
              Moneda
            </label>
            <select
              id={`${fieldId}-moneda`}
              name={campoMoneda.name}
              ref={campoMoneda.ref}
              value={moneda}
              onBlur={campoMoneda.onBlur}
              onChange={(e) =>
                campoMoneda.onChange(sanitizeMoneda(e.target.value))
              }
              className="w-full rounded-card border-2 border-accent/25 bg-card p-3 text-base font-medium transition-colors hover:border-accent/25 focus:border-accent focus:ring-2 focus:ring-accent/30"
            >
              {MONEDAS.map((m) => (
                <option key={m} value={m}>
                  {m === "MXN"
                    ? "🇲🇽 Peso Mexicano (MXN)"
                    : "🇺🇸 Dólar Americano (USD)"}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Sección principal: Precios */}
      <div className="overflow-hidden rounded-card border-2 border-border-subtle bg-card">
        <div className="border-b border-border-subtle bg-window px-4 py-3 sm:px-6 sm:py-4">
          <h4 className="flex items-center gap-2 font-bold text-fg">
            <FiDollarSign className="h-5 w-5 shrink-0 text-accent" />
            Precio Principal
          </h4>
          <p className="mt-1 text-xs text-muted">
            Configura el precio base y descuentos
          </p>
        </div>

        <div className="space-y-5 p-4 sm:space-y-6 sm:p-6">
          {/* Grid de inputs principales */}
          <div className="grid grid-cols-1 gap-4 sm:gap-6 md:grid-cols-2 2xl:grid-cols-4">
            {/* Precio Base */}
            <div className="group min-w-0">
              <label
                htmlFor={`${fieldId}-campo1`}
                className="mb-2 flex items-center gap-2 text-sm font-semibold text-fg"
              >
                <div className="shrink-0 rounded-control bg-accent/10 p-1.5">
                  <FiDollarSign className="h-4 w-4 text-accent" />
                </div>
                <div className="min-w-0">
                  <span className="block">Precio Total *</span>
                  <span className="text-xs font-normal text-muted">
                    Antes de descuento
                  </span>
                </div>
              </label>
              <div className="relative">
                <span className="absolute top-1/2 left-3 -translate-y-1/2 text-lg font-semibold text-muted">
                  {moneda === "MXN" ? "$" : "$"}
                </span>
                <input
                  id={`${fieldId}-campo1`}
                  type="text"
                  {...base.input}
                  className={cn(
                    CAMPO_DINERO,
                    bordeDeCampo(errors.precio_total),
                  )}
                  aria-invalid={Boolean(errors.precio_total)}
                  placeholder="20,000"
                  required
                />
              </div>
              <FieldError error={errors.precio_total} className={AVISO}>
                <FiAlertTriangle className="h-3 w-3" />
              </FieldError>
            </div>

            {/* Descuento */}
            <div className="group min-w-0">
              <label
                htmlFor={`${fieldId}-campo2`}
                className="mb-2 flex items-center gap-2 text-sm font-semibold text-fg"
              >
                <div className="shrink-0 rounded-control bg-success/10 p-1.5">
                  <FiTrendingDown className="h-4 w-4 text-success" />
                </div>
                <div className="min-w-0">
                  <span className="block">Descuento</span>
                  <span className="text-xs font-normal text-muted">
                    Opcional
                  </span>
                </div>
              </label>
              <div className="relative">
                <span className="absolute top-1/2 left-3 -translate-y-1/2 text-lg font-semibold text-muted">
                  {moneda === "MXN" ? "$" : "$"}
                </span>
                <input
                  id={`${fieldId}-campo2`}
                  type="text"
                  {...descuento.input}
                  className={cn(
                    CAMPO_DINERO,
                    bordeDeCampo(descuentoExcede, "success"),
                  )}
                  aria-invalid={descuentoExcede}
                  placeholder="1,000"
                />
              </div>
              {descuentoExcede && (
                <p className="mt-2 flex items-center gap-1 text-xs text-destructive">
                  <FiAlertTriangle className="h-3 w-3" />
                  No puede exceder el total
                </p>
              )}
              {calculations.montoDescuento > 0 && (
                <p className="mt-2 flex items-center gap-1 text-xs font-semibold text-success">
                  <FiPercent className="h-3 w-3" />
                  {calculations.porcentajeDescuento}% de ahorro
                </p>
              )}
            </div>

            {/* Anticipo */}
            <div className="group min-w-0">
              <label
                htmlFor={`${fieldId}-anticipo`}
                className="mb-2 flex items-center gap-2 text-sm font-semibold text-fg"
              >
                <div className="shrink-0 rounded-control bg-success/10 p-1.5">
                  <FiCreditCard className="h-4 w-4 text-success" />
                </div>
                <div className="min-w-0">
                  <span className="block">Anticipo</span>
                  <span className="text-xs font-normal text-muted">
                    Para reservar
                  </span>
                </div>
              </label>
              <div className="relative">
                <span className="absolute top-1/2 left-3 -translate-y-1/2 text-lg font-semibold text-muted">
                  {moneda === "MXN" ? "$" : "$"}
                </span>
                <input
                  id={`${fieldId}-anticipo`}
                  type="text"
                  {...anticipo.input}
                  className={cn(
                    CAMPO_DINERO,
                    bordeDeCampo(anticipoExcede, "success"),
                  )}
                  aria-invalid={anticipoExcede}
                  placeholder="5,000"
                />
              </div>
              {anticipoExcede && (
                <p className="mt-2 flex items-center gap-1 text-xs text-destructive">
                  <FiAlertTriangle className="h-3 w-3" />
                  Supera el precio final
                </p>
              )}
              {calculations.anticipo > 0 &&
                calculations.precioFinal > 0 &&
                !anticipoExcede && (
                  <p className="mt-2 text-xs font-semibold text-success">
                    {calculations.porcentajeAnticipo}% del total
                  </p>
                )}
            </div>

            {/* Personas */}
            <div className="group min-w-0">
              <label
                htmlFor={`${fieldId}-personas`}
                className="mb-2 flex items-center gap-2 text-sm font-semibold text-fg"
              >
                <div className="shrink-0 rounded-control bg-accent/10 p-1.5">
                  <FiUsers className="h-4 w-4 text-accent" />
                </div>
                <div className="min-w-0">
                  <span className="block">Personas</span>
                  <span className="text-xs font-normal text-muted">
                    Capacidad base
                  </span>
                </div>
              </label>
              <input
                id={`${fieldId}-personas`}
                type="text"
                inputMode="numeric"
                pattern="[0-9]*"
                {...personas.input}
                className={cn(
                  "w-full rounded-card border-2 px-3 py-3 text-center text-base font-semibold transition-all focus:ring-2",
                  bordeDeCampo(personas.error),
                )}
                aria-invalid={Boolean(personas.error)}
                placeholder="2"
              />
              <p className="mt-2 text-xs text-muted">Vacío = precio total</p>
              <FieldError error={personas.error} className={AVISO}>
                <FiAlertTriangle className="h-3 w-3" />
              </FieldError>
            </div>
          </div>

          {/* Tarjetas de resumen visual mejorado */}
          {calculations.precioBase > 0 && (
            <div className="grid grid-cols-1 gap-3 pt-4 sm:grid-cols-2 sm:gap-4 lg:grid-cols-3 2xl:grid-cols-5">
              <div className="min-w-0 rounded-card border-2 border-accent/25 bg-accent/10 p-3 sm:p-4">
                <p className="mb-1 text-xs font-semibold tracking-wide text-accent uppercase">
                  Precio Base
                </p>
                <p className="text-lg font-bold break-words text-accent tabular-nums sm:text-xl">
                  {formatCurrency(calculations.precioBase)}
                </p>
              </div>

              <div className="min-w-0 rounded-card border-2 border-success/25 bg-success/10 p-3 sm:p-4">
                <p className="mb-1 text-xs font-semibold tracking-wide text-success uppercase">
                  Descuento
                </p>
                <p
                  className={`text-lg font-bold break-words tabular-nums sm:text-xl ${calculations.montoDescuento > 0 ? "text-success" : "text-muted"}`}
                >
                  {calculations.montoDescuento > 0
                    ? `- ${formatCurrency(calculations.montoDescuento)}`
                    : formatCurrency(0)}
                </p>
              </div>

              <div className="min-w-0 rounded-card border-2 border-accent/25 bg-accent/10 p-3 sm:p-4">
                <p className="mb-1 text-xs font-semibold tracking-wide text-accent uppercase">
                  Precio Final
                </p>
                <p className="text-lg font-bold break-words text-accent tabular-nums sm:text-xl">
                  {formatCurrency(calculations.precioFinal)}
                </p>
              </div>

              <div className="min-w-0 rounded-card border-2 border-warning/25 bg-warning/10 p-3 sm:p-4">
                <p className="mb-1 text-xs font-semibold tracking-wide text-warning uppercase">
                  Saldo
                </p>
                <p className="text-lg font-bold break-words text-warning tabular-nums sm:text-xl">
                  {formatCurrency(
                    calculations.saldoPendiente > 0
                      ? calculations.saldoPendiente
                      : 0,
                  )}
                </p>
              </div>

              {calculations.personas && (
                <div className="min-w-0 rounded-card border-2 border-accent/25 bg-accent/10 p-3 sm:p-4">
                  <p className="mb-1 flex items-center gap-1 text-xs font-semibold tracking-wide text-accent uppercase">
                    <FiUsers className="h-3 w-3 shrink-0" />
                    <span className="truncate">
                      Por Persona ({calculations.personas})
                    </span>
                  </p>
                  <p className="text-lg font-bold break-words text-accent tabular-nums sm:text-xl">
                    {formatCurrency(calculations.precioPorPersona)}
                  </p>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Sección desglose: Vuelo y Hospedaje */}
      <div className="overflow-hidden rounded-card border-2 border-border-subtle bg-card">
        <div className="border-b border-border-subtle bg-window px-4 py-3 sm:px-6 sm:py-4">
          <h4 className="flex items-center gap-2 font-bold text-fg">
            <FiPackage className="h-5 w-5 shrink-0 text-accent" />
            Desglose de Servicios
          </h4>
          <p className="mt-1 text-xs text-muted">
            Opcional. Muestra vuelo y/o hospedaje sin modificar el precio total
          </p>
        </div>

        <div className="space-y-5 p-4 sm:space-y-6 sm:p-6">
          {/* Vuelo */}
          <div className="space-y-3">
            <label className="group flex cursor-pointer items-center gap-3">
              <input
                type="checkbox"
                className="h-5 w-5 shrink-0 rounded-control border-2 border-border-subtle text-accent transition-all focus:ring-2 focus:ring-accent/30"
                checked={enableVuelo}
                onChange={(e) => {
                  setEnableVueloManual(e.target.checked);
                  if (!e.target.checked) setValue("precio_vuelo", "");
                }}
              />
              <div className="flex min-w-0 flex-1 items-center gap-2">
                <div className="shrink-0 rounded-control bg-accent/10 p-2 transition-colors group-hover:bg-accent/10">
                  <FiPackage className="h-4 w-4 text-accent" />
                </div>
                <div className="min-w-0">
                  <span className="block font-semibold text-fg">
                    Incluir costo de vuelo
                  </span>
                  <span className="text-xs text-muted">
                    Referencial para viajeros
                  </span>
                </div>
              </div>
            </label>
            {enableVuelo && (
              <div className="space-y-2 sm:ml-11">
                <div className="relative">
                  <span className="absolute top-1/2 left-3 -translate-y-1/2 text-lg font-semibold text-muted">
                    {moneda === "MXN" ? "$" : "$"}
                  </span>
                  <input
                    type="text"
                    {...vuelo.input}
                    className={cn(
                      CAMPO_DESGLOSE,
                      "border-accent/25 focus:border-accent focus:ring-accent/30",
                    )}
                    placeholder="2,500"
                  />
                </div>
                <p className="text-xs text-muted">
                  Ingresa solo números (Ej: 2500)
                </p>
              </div>
            )}
          </div>

          {/* Hospedaje */}
          <div className="space-y-3">
            <label className="group flex cursor-pointer items-center gap-3">
              <input
                type="checkbox"
                className="h-5 w-5 shrink-0 rounded-control border-2 border-border-subtle text-success transition-all focus:ring-2 focus:ring-success/30"
                checked={enableHospedaje}
                onChange={(e) => {
                  setEnableHospedajeManual(e.target.checked);
                  if (!e.target.checked) setValue("precio_hospedaje", "");
                }}
              />
              <div className="flex min-w-0 flex-1 items-center gap-2">
                <div className="shrink-0 rounded-control bg-success/10 p-2 transition-colors group-hover:bg-success/10">
                  <FiMapPin className="h-4 w-4 text-success" />
                </div>
                <div className="min-w-0">
                  <span className="block font-semibold text-fg">
                    Incluir costo de hospedaje
                  </span>
                  <span className="text-xs text-muted">
                    Referencial para viajeros
                  </span>
                </div>
              </div>
            </label>
            {enableHospedaje && (
              <div className="space-y-2 sm:ml-11">
                <div className="relative">
                  <span className="absolute top-1/2 left-3 -translate-y-1/2 text-lg font-semibold text-muted">
                    {moneda === "MXN" ? "$" : "$"}
                  </span>
                  <input
                    type="text"
                    {...hospedaje.input}
                    className={cn(
                      CAMPO_DESGLOSE,
                      "border-success/25 focus:border-success focus:ring-success/30",
                    )}
                    placeholder="3,800"
                  />
                </div>
                <p className="text-xs text-muted">
                  Ingresa solo números (Ej: 3800)
                </p>
              </div>
            )}
          </div>

          {/* Advertencia si excede */}
          {(enableVuelo || enableHospedaje) && (
            <div className="border-t border-border-subtle pt-4">
              <div className="rounded-card border border-warning/25 bg-warning/10 p-4">
                <p className="flex items-center gap-2 text-xs text-muted">
                  <FiAlertTriangle className="h-4 w-4 flex-shrink-0 text-warning" />
                  <span>
                    Este desglose es informativo. Puedes dejarlo vacío o
                    desactivarlo en cualquier momento.
                  </span>
                </p>
                {calculations.excedeBase && (
                  <p className="mt-2 flex items-center gap-2 text-xs font-semibold text-destructive">
                    <FiAlertTriangle className="h-4 w-4 flex-shrink-0" />
                    El desglose supera el precio base del paquete.
                  </p>
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Banner inferior de resumen final */}
      {calculations.precioFinal > 0 && (
        <div className="rounded-card border-2 border-accent/25 bg-accent-bg p-4 sm:p-6">
          <div className="flex flex-col gap-4 sm:gap-6">
            {/* Sección de métricas - mejor responsive */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-6 lg:grid-cols-3">
              <div className="min-w-0 space-y-1">
                <p className="flex items-center gap-1 text-xs font-semibold tracking-wide text-accent-fg/80 uppercase">
                  <FiDollarSign className="h-3.5 w-3.5 shrink-0" />
                  Precio Final
                </p>
                <p className="text-xl font-bold break-words text-accent-fg tabular-nums sm:text-2xl">
                  {formatCurrency(calculations.precioFinal)}
                </p>
              </div>

              {calculations.montoDescuento > 0 && (
                <div className="min-w-0 space-y-1">
                  <p className="flex items-center gap-1 text-xs font-semibold tracking-wide text-accent-fg/80 uppercase">
                    <FiTrendingDown className="h-3.5 w-3.5 shrink-0" />
                    Descuento
                  </p>
                  <p className="text-lg font-bold break-words text-accent-fg tabular-nums sm:text-xl">
                    - {formatCurrency(calculations.montoDescuento)}
                    <span className="ml-2 inline-block text-sm text-accent-fg">
                      ({calculations.porcentajeDescuento}%)
                    </span>
                  </p>
                </div>
              )}

              {calculations.anticipo > 0 && (
                <div className="min-w-0 space-y-1">
                  <p className="flex items-center gap-1 text-xs font-semibold tracking-wide text-accent-fg/80 uppercase">
                    <FiCreditCard className="h-3.5 w-3.5 shrink-0" />
                    Anticipo
                  </p>
                  <p className="text-lg font-bold break-words text-accent-fg tabular-nums sm:text-xl">
                    {formatCurrency(calculations.anticipo)}
                    <span className="ml-2 inline-block text-sm text-accent-fg">
                      ({calculations.porcentajeAnticipo}%)
                    </span>
                  </p>
                </div>
              )}
            </div>

            {/* Sección de desglose */}
            <div className="space-y-3">
              {calculations.personas && calculations.precioPorPersona && (
                <div className="rounded-card border border-accent/25 bg-accent-bg/20 p-4 backdrop-blur-sm">
                  <p className="flex items-start gap-2 text-xs leading-relaxed text-accent-fg/80">
                    <FiUsers className="mt-0.5 h-4 w-4 flex-shrink-0" />
                    <span>
                      Equivale a{" "}
                      <span className="font-bold text-accent-fg">
                        {formatCurrency(calculations.precioPorPersona)}
                      </span>{" "}
                      por persona para{" "}
                      <span className="font-bold text-accent-fg">
                        {calculations.personas}
                      </span>{" "}
                      viajero{calculations.personas > 1 ? "s" : ""}.
                    </span>
                  </p>
                </div>
              )}

              {/* El resumen leia `precioVuelo` y `precioHospedaje`, que el
                  objeto nunca ha devuelto: se llaman `vuelo` y `hospedaje`.
                  `undefined > 0` es `false`, asi que este desglose no se
                  pintaba nunca, por mucho que se llenaran los dos campos. */}
              {(calculations.vuelo > 0 || calculations.hospedaje > 0) && (
                <div className="rounded-card border border-white/20 bg-white/10 p-4 backdrop-blur-sm">
                  <p className="mb-2 text-xs font-semibold tracking-wide text-accent-fg/80 uppercase">
                    Desglose de Servicios
                  </p>
                  <div className="space-y-1.5">
                    {calculations.vuelo > 0 && (
                      <div className="flex items-center justify-between text-xs">
                        <span className="flex items-center gap-1.5 text-accent-fg/80">
                          <FiPackage className="h-3.5 w-3.5" />
                          Vuelo
                        </span>
                        <span className="font-semibold text-accent-fg">
                          {formatCurrency(calculations.vuelo)}
                        </span>
                      </div>
                    )}
                    {calculations.hospedaje > 0 && (
                      <div className="flex items-center justify-between text-xs">
                        <span className="flex items-center gap-1.5 text-accent-fg/80">
                          <svg
                            className="h-3.5 w-3.5"
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={2}
                              d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6"
                            />
                          </svg>
                          Hospedaje
                        </span>
                        <span className="font-semibold text-accent-fg">
                          {formatCurrency(calculations.hospedaje)}
                        </span>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default PricingForm;
