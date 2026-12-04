import React, { useId, useState, useMemo, useEffect } from "react";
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
import { formatPrecio, sanitizeMoneda } from "../../../utils/priceUtils";

const PricingForm = ({ formData, onFormChange, errors = {} }) => {
  const fieldId = useId();
  // Nuevo enfoque: el usuario ingresa el Total (precio base) y un Descuento opcional.
  // El precio_total (enviado al backend) SIEMPRE representará el precio final (base - descuento).
  // El backend / frontend público reconstruyen precio original = precio_total + descuento.
  const initialBase = (() => {
    const total = parseFloat(formData?.precio_total || 0);
    const desc = parseFloat(formData?.descuento || 0);
    if (total && desc) return (total + desc).toString();
    if (total) return total.toString();
    return "";
  })();
  const [precioBase, setPrecioBase] = useState(initialBase); // Campo que edita el usuario
  const [descuento, setDescuento] = useState(formData?.descuento || "");
  // Toggles para desgloses opcionales
  const [enableVuelo, setEnableVuelo] = useState(() => {
    const v = parseFloat(formData?.precio_vuelo);
    return !isNaN(v) && v > 0;
  });
  const [enableHospedaje, setEnableHospedaje] = useState(() => {
    const h = parseFloat(formData?.precio_hospedaje);
    return !isNaN(h) && h > 0;
  });

  // Moneda
  const MONEDAS = ["MXN", "USD"];
  const moneda = sanitizeMoneda(formData.moneda || "MXN");

  // Sincronizar cambios externos (modo edición) si formData cambia externamente
  useEffect(() => {
    const total = parseFloat(formData?.precio_total || 0);
    const desc = parseFloat(formData?.descuento || 0);
    const nuevoBase = total || desc ? (total + desc).toString() : "";
    // Solo sincronizar si realmente cambió el valor numérico (para evitar loop)
    const currentBaseNum = parseFloat(precioBase || 0);
    const nuevoBaseNum = parseFloat(nuevoBase || 0);
    if ((nuevoBase || precioBase) && nuevoBaseNum !== currentBaseNum) {
      setPrecioBase(nuevoBase);
    }
    // Descuento: comparar numéricamente
    const descuentoNum = parseFloat(descuento || 0);
    if (desc !== descuentoNum) {
      // desc ya es numérico parseado; si formData.descuento representa lo mismo no lo cambiamos
      const formDescRaw = formData?.descuento || "";
      if (formDescRaw === "") {
        if (descuento !== "") setDescuento("");
      } else if (
        !isNaN(parseFloat(formDescRaw)) &&
        parseFloat(formDescRaw) !== descuentoNum
      ) {
        setDescuento(formData.descuento);
      }
    }
    // Sincronizar toggles de vuelo/hospedaje si llegan valores > 0 (edición de paquete)
    const v = parseFloat(formData?.precio_vuelo);
    if (!isNaN(v) && v > 0 && !enableVuelo) setEnableVuelo(true);
    if (
      (isNaN(v) || v <= 0) &&
      enableVuelo &&
      (formData?.precio_vuelo === "" || formData?.precio_vuelo == null)
    ) {
      // Mantener habilitado si el usuario lo activó manualmente; no forzar false aquí para no perder intención
    }
    const h = parseFloat(formData?.precio_hospedaje);
    if (!isNaN(h) && h > 0 && !enableHospedaje) setEnableHospedaje(true);
    if (
      (isNaN(h) || h <= 0) &&
      enableHospedaje &&
      (formData?.precio_hospedaje === "" || formData?.precio_hospedaje == null)
    ) {
      // Igual que arriba: no desactivar automáticamente si el usuario lo encendió
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    formData.precio_total,
    formData.descuento,
    formData.precio_vuelo,
    formData.precio_hospedaje,
  ]);

  const formatNumber = (value) => {
    if (!value) return "";
    const numberValue = parseFloat(String(value).replace(/,/g, ""));
    return isNaN(numberValue) ? "" : numberValue.toLocaleString("es-MX");
  };

  const formatCurrency = (value) => {
    // Reemplaza lógica fija por utilidad con moneda actual
    if (!value || isNaN(value)) return formatPrecio(0, moneda);
    return formatPrecio(value, moneda);
  };

  const calculations = useMemo(() => {
    const base = parseFloat(precioBase || 0);
    const desc = parseFloat(descuento || 0);
    const anticipo = parseFloat(formData.anticipo || 0);
    const vuelo = enableVuelo ? parseFloat(formData.precio_vuelo || 0) : 0;
    const hospedaje = enableHospedaje
      ? parseFloat(formData.precio_hospedaje || 0)
      : 0;
    const personasRaw = parseInt(formData.personas || 0, 10);
    const personasValidas =
      !isNaN(personasRaw) && personasRaw > 0 ? personasRaw : null;

    const validDesc = desc > 0 && desc <= base ? desc : desc > base ? base : 0;
    const finalPrice = base - validDesc;
    const montoDescuento = validDesc;
    const porcentajeDescuento =
      base > 0 && montoDescuento > 0
        ? ((montoDescuento / base) * 100).toFixed(1)
        : 0;
    const porcentajeAnticipo =
      finalPrice > 0 && anticipo > 0
        ? ((anticipo / finalPrice) * 100).toFixed(1)
        : 0;
    const saldoPendiente = finalPrice - anticipo;
    const sumaDesglose = vuelo + hospedaje;
    const precioPorPersona =
      personasValidas && finalPrice > 0 ? finalPrice / personasValidas : null;
    const precioBasePersona =
      personasValidas && base > 0 ? base / personasValidas : null;

    return {
      precioBase: base,
      precioFinal: finalPrice,
      montoDescuento,
      porcentajeDescuento,
      anticipo,
      porcentajeAnticipo,
      saldoPendiente,
      vuelo,
      hospedaje,
      sumaDesglose,
      excedeBase: base > 0 && sumaDesglose > base,
      personas: personasValidas,
      precioPorPersona,
      precioBasePersona,
    };
  }, [
    precioBase,
    descuento,
    formData.anticipo,
    enableVuelo,
    enableHospedaje,
    formData.precio_vuelo,
    formData.precio_hospedaje,
    formData.personas,
  ]);

  // Cada vez que cambia base o descuento, actualizar precio_total final en formData
  useEffect(() => {
    const base = parseFloat(precioBase || 0);
    const desc = parseFloat(descuento || 0);
    if (!isNaN(base)) {
      const validDesc = !isNaN(desc) ? Math.min(desc, base) : 0;
      const finalPrice = base - validDesc;
      const finalStr = finalPrice ? finalPrice.toString() : "";
      const descStr = validDesc ? validDesc.toString() : "";
      // Solo emitir cambios si difieren de formData (para prevenir renders en cadena)
      if (formData.precio_total !== finalStr) {
        onFormChange({ target: { name: "precio_total", value: finalStr } });
      }
      if (formData.descuento !== descStr) {
        onFormChange({ target: { name: "descuento", value: descStr } });
      }
    } else {
      if (formData.precio_total !== "") {
        onFormChange({ target: { name: "precio_total", value: "" } });
      }
      if (formData.descuento !== "") {
        onFormChange({ target: { name: "descuento", value: "" } });
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [precioBase, descuento, formData.precio_total, formData.descuento]);

  const handleNumericChange = (e) => {
    const { name, value } = e.target;
    const rawValue = value.replace(/,/g, "");
    if (!isNaN(rawValue) || rawValue === "") {
      onFormChange({ target: { name, value: rawValue } });
    }
  };

  const handlePrecioBaseChange = (e) => {
    const rawValue = e.target.value.replace(/,/g, "");
    if (!isNaN(rawValue) || rawValue === "") setPrecioBase(rawValue);
  };

  const handleDescuentoChange = (e) => {
    const rawValue = e.target.value.replace(/,/g, "");
    if (!isNaN(rawValue) || rawValue === "") setDescuento(rawValue);
  };

  const handleMonedaChange = (e) => {
    const value = sanitizeMoneda(e.target.value);
    onFormChange({ target: { name: "moneda", value } });
  };

  return (
    <div className="space-y-6">
      {/* Header con selector de moneda mejorado */}
      <div className="rounded-card border border-accent/25 bg-accent/10 p-6">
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
              name="moneda"
              value={moneda}
              onChange={handleMonedaChange}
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
        <div className="border-b border-border-subtle bg-window px-6 py-4">
          <h4 className="flex items-center gap-2 font-bold text-fg">
            <FiDollarSign className="h-5 w-5 text-accent" />
            Precio Principal
          </h4>
          <p className="mt-1 text-xs text-muted">
            Configura el precio base y descuentos
          </p>
        </div>

        <div className="space-y-6 p-6">
          {/* Grid de inputs principales */}
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
            {/* Precio Base */}
            <div className="group">
              <label
                htmlFor={`${fieldId}-campo1`}
                className="mb-2 flex items-center gap-2 text-sm font-semibold text-fg"
              >
                <div className="rounded-control bg-accent/10 p-1.5">
                  <FiDollarSign className="h-4 w-4 text-accent" />
                </div>
                <div>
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
                  value={formatNumber(precioBase)}
                  onChange={handlePrecioBaseChange}
                  className={`w-full rounded-card border-2 py-3 pr-3 pl-8 text-base font-semibold transition-all placeholder:font-normal placeholder:text-muted focus:ring-2 ${
                    errors.precio_total
                      ? "border-destructive focus:border-destructive focus:ring-destructive/30"
                      : "border-border-subtle hover:border-border-subtle focus:border-accent focus:ring-accent/30"
                  }`}
                  placeholder="20,000"
                  required
                />
              </div>
              {errors.precio_total && (
                <p className="mt-2 flex items-center gap-1 text-xs text-destructive">
                  <FiAlertTriangle className="h-3 w-3" />
                  {errors.precio_total}
                </p>
              )}
            </div>

            {/* Descuento */}
            <div className="group">
              <label
                htmlFor={`${fieldId}-campo2`}
                className="mb-2 flex items-center gap-2 text-sm font-semibold text-fg"
              >
                <div className="rounded-control bg-success/10 p-1.5">
                  <FiTrendingDown className="h-4 w-4 text-success" />
                </div>
                <div>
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
                  value={formatNumber(descuento)}
                  onChange={handleDescuentoChange}
                  className={`w-full rounded-card border-2 py-3 pr-3 pl-8 text-base font-semibold transition-all placeholder:font-normal placeholder:text-muted focus:ring-2 ${
                    parseFloat(descuento || 0) > parseFloat(precioBase || 0)
                      ? "border-destructive focus:border-destructive focus:ring-destructive/30"
                      : "border-border-subtle hover:border-border-subtle focus:border-success focus:ring-success/30"
                  }`}
                  placeholder="1,000"
                />
              </div>
              {parseFloat(descuento || 0) > parseFloat(precioBase || 0) && (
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
            <div className="group">
              <label
                htmlFor={`${fieldId}-anticipo`}
                className="mb-2 flex items-center gap-2 text-sm font-semibold text-fg"
              >
                <div className="rounded-control bg-success/10 p-1.5">
                  <FiCreditCard className="h-4 w-4 text-success" />
                </div>
                <div>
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
                  name="anticipo"
                  value={formatNumber(formData.anticipo)}
                  onChange={handleNumericChange}
                  className={`w-full rounded-card border-2 py-3 pr-3 pl-8 text-base font-semibold transition-all placeholder:font-normal placeholder:text-muted focus:ring-2 ${
                    formData.anticipo &&
                    parseFloat(formData.anticipo) > calculations.precioFinal
                      ? "border-destructive focus:border-destructive focus:ring-destructive/30"
                      : "border-border-subtle hover:border-border-subtle focus:border-success focus:ring-success/30"
                  }`}
                  placeholder="5,000"
                />
              </div>
              {formData.anticipo &&
                parseFloat(formData.anticipo) > calculations.precioFinal && (
                  <p className="mt-2 flex items-center gap-1 text-xs text-destructive">
                    <FiAlertTriangle className="h-3 w-3" />
                    Supera el precio final
                  </p>
                )}
              {calculations.anticipo > 0 &&
                calculations.precioFinal > 0 &&
                parseFloat(formData.anticipo) <= calculations.precioFinal && (
                  <p className="mt-2 text-xs font-semibold text-success">
                    {calculations.porcentajeAnticipo}% del total
                  </p>
                )}
            </div>

            {/* Personas */}
            <div className="group">
              <label
                htmlFor={`${fieldId}-personas`}
                className="mb-2 flex items-center gap-2 text-sm font-semibold text-fg"
              >
                <div className="rounded-control bg-accent/10 p-1.5">
                  <FiUsers className="h-4 w-4 text-accent" />
                </div>
                <div>
                  <span className="block">Personas</span>
                  <span className="text-xs font-normal text-muted">
                    Capacidad base
                  </span>
                </div>
              </label>
              <input
                id={`${fieldId}-personas`}
                type="text"
                name="personas"
                inputMode="numeric"
                pattern="[0-9]*"
                value={formData.personas || ""}
                onChange={(e) =>
                  onFormChange({
                    target: { name: "personas", value: e.target.value },
                  })
                }
                className={`w-full rounded-card border-2 px-3 py-3 text-center text-base font-semibold transition-all focus:ring-2 ${
                  errors.personas
                    ? "border-destructive focus:border-destructive focus:ring-destructive/30"
                    : "border-border-subtle hover:border-border-subtle focus:border-accent focus:ring-accent/30"
                }`}
                placeholder="2"
              />
              <p className="mt-2 text-xs text-muted">Vacío = precio total</p>
              {errors.personas && (
                <p className="mt-2 flex items-center gap-1 text-xs text-destructive">
                  <FiAlertTriangle className="h-3 w-3" />
                  {errors.personas}
                </p>
              )}
            </div>
          </div>

          {/* Tarjetas de resumen visual mejorado */}
          {calculations.precioBase > 0 && (
            <div className="grid grid-cols-1 gap-3 pt-4 sm:grid-cols-2 sm:gap-4 lg:grid-cols-3 xl:grid-cols-5">
              <div className="rounded-card border-2 border-accent/25 bg-accent/10 p-3 sm:p-4">
                <p className="mb-1 text-xs font-semibold tracking-wide text-accent uppercase">
                  Precio Base
                </p>
                <p className="text-xl font-bold text-accent sm:text-2xl">
                  {formatCurrency(calculations.precioBase)}
                </p>
              </div>

              <div className="rounded-card border-2 border-success/25 bg-success/10 p-3 sm:p-4">
                <p className="mb-1 text-xs font-semibold tracking-wide text-success uppercase">
                  Descuento
                </p>
                <p
                  className={`text-xl font-bold sm:text-2xl ${calculations.montoDescuento > 0 ? "text-success" : "text-muted"}`}
                >
                  {calculations.montoDescuento > 0
                    ? `- ${formatCurrency(calculations.montoDescuento)}`
                    : formatCurrency(0)}
                </p>
              </div>

              <div className="rounded-card border-2 border-accent/25 bg-accent/10 p-3 sm:p-4">
                <p className="mb-1 text-xs font-semibold tracking-wide text-accent uppercase">
                  Precio Final
                </p>
                <p className="text-xl font-bold text-accent sm:text-2xl">
                  {formatCurrency(calculations.precioFinal)}
                </p>
              </div>

              <div className="rounded-card border-2 border-warning/25 bg-warning/10 p-3 sm:p-4">
                <p className="mb-1 text-xs font-semibold tracking-wide text-warning uppercase">
                  Saldo
                </p>
                <p className="text-xl font-bold text-warning sm:text-2xl">
                  {formatCurrency(
                    calculations.saldoPendiente > 0
                      ? calculations.saldoPendiente
                      : 0,
                  )}
                </p>
              </div>

              {calculations.personas && (
                <div className="rounded-card border-2 border-accent/25 bg-accent/10 p-3 sm:p-4">
                  <p className="mb-1 flex items-center gap-1 text-xs font-semibold tracking-wide text-accent uppercase">
                    <FiUsers className="h-3 w-3" />
                    Por Persona ({calculations.personas})
                  </p>
                  <p className="text-xl font-bold text-accent sm:text-2xl">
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
        <div className="border-b border-border-subtle bg-window px-6 py-4">
          <h4 className="flex items-center gap-2 font-bold text-fg">
            <FiPackage className="h-5 w-5 text-accent" />
            Desglose de Servicios
          </h4>
          <p className="mt-1 text-xs text-muted">
            Opcional. Muestra vuelo y/o hospedaje sin modificar el precio total
          </p>
        </div>

        <div className="space-y-6 p-6">
          {/* Vuelo */}
          <div className="space-y-3">
            <label className="group flex cursor-pointer items-center gap-3">
              <input
                type="checkbox"
                className="h-5 w-5 rounded-control border-2 border-border-subtle text-accent transition-all focus:ring-2 focus:ring-accent/30"
                checked={enableVuelo}
                onChange={(e) => {
                  setEnableVuelo(e.target.checked);
                  if (!e.target.checked) {
                    onFormChange({
                      target: { name: "precio_vuelo", value: "" },
                    });
                  }
                }}
              />
              <div className="flex flex-1 items-center gap-2">
                <div className="rounded-control bg-accent/10 p-2 transition-colors group-hover:bg-accent/10">
                  <FiPackage className="h-4 w-4 text-accent" />
                </div>
                <div>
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
              <div className="ml-11 space-y-2">
                <div className="relative">
                  <span className="absolute top-1/2 left-3 -translate-y-1/2 text-lg font-semibold text-muted">
                    {moneda === "MXN" ? "$" : "$"}
                  </span>
                  <input
                    type="text"
                    name="precio_vuelo"
                    value={formatNumber(formData.precio_vuelo)}
                    onChange={(e) => {
                      const raw = e.target.value.replace(/,/g, "");
                      if (!isNaN(raw) || raw === "") {
                        onFormChange({
                          target: { name: "precio_vuelo", value: raw },
                        });
                      }
                    }}
                    className="w-full rounded-card border-2 border-accent/25 bg-card py-3 pr-3 pl-8 text-base font-semibold transition-colors placeholder:font-normal placeholder:text-muted hover:border-accent/25 focus:border-accent focus:ring-2 focus:ring-accent/30"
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
                className="h-5 w-5 rounded-control border-2 border-border-subtle text-success transition-all focus:ring-2 focus:ring-success/30"
                checked={enableHospedaje}
                onChange={(e) => {
                  setEnableHospedaje(e.target.checked);
                  if (!e.target.checked) {
                    onFormChange({
                      target: { name: "precio_hospedaje", value: "" },
                    });
                  }
                }}
              />
              <div className="flex flex-1 items-center gap-2">
                <div className="rounded-control bg-success/10 p-2 transition-colors group-hover:bg-success/10">
                  <FiMapPin className="h-4 w-4 text-success" />
                </div>
                <div>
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
              <div className="ml-11 space-y-2">
                <div className="relative">
                  <span className="absolute top-1/2 left-3 -translate-y-1/2 text-lg font-semibold text-muted">
                    {moneda === "MXN" ? "$" : "$"}
                  </span>
                  <input
                    type="text"
                    name="precio_hospedaje"
                    value={formatNumber(formData.precio_hospedaje)}
                    onChange={(e) => {
                      const raw = e.target.value.replace(/,/g, "");
                      if (!isNaN(raw) || raw === "") {
                        onFormChange({
                          target: { name: "precio_hospedaje", value: raw },
                        });
                      }
                    }}
                    className="w-full rounded-card border-2 border-success/25 bg-card py-3 pr-3 pl-8 text-base font-semibold transition-colors placeholder:font-normal placeholder:text-muted hover:border-success/25 focus:border-success focus:ring-2 focus:ring-success/30"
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
              <div className="space-y-1">
                <p className="flex items-center gap-1 text-xs font-semibold tracking-wide text-accent uppercase">
                  <FiDollarSign className="h-3.5 w-3.5" />
                  Precio Final
                </p>
                <p className="text-2xl font-bold text-white sm:text-3xl">
                  {formatCurrency(calculations.precioFinal)}
                </p>
              </div>

              {calculations.montoDescuento > 0 && (
                <div className="space-y-1">
                  <p className="flex items-center gap-1 text-xs font-semibold tracking-wide text-success uppercase">
                    <FiTrendingDown className="h-3.5 w-3.5" />
                    Descuento
                  </p>
                  <p className="text-lg font-bold text-success sm:text-xl">
                    - {formatCurrency(calculations.montoDescuento)}
                    <span className="ml-2 text-sm text-success">
                      ({calculations.porcentajeDescuento}%)
                    </span>
                  </p>
                </div>
              )}

              {calculations.anticipo > 0 && (
                <div className="space-y-1">
                  <p className="flex items-center gap-1 text-xs font-semibold tracking-wide text-success uppercase">
                    <FiCreditCard className="h-3.5 w-3.5" />
                    Anticipo
                  </p>
                  <p className="text-lg font-bold text-success sm:text-xl">
                    {formatCurrency(calculations.anticipo)}
                    <span className="ml-2 text-sm text-success">
                      ({calculations.porcentajeAnticipo}%)
                    </span>
                  </p>
                </div>
              )}
            </div>

            {/* Sección de desglose */}
            <div className="space-y-3">
              {calculations.personas && calculations.precioPorPersona && (
                <div className="border-accent/25/30 rounded-card border bg-accent-bg/20 p-4 backdrop-blur-sm">
                  <p className="flex items-start gap-2 text-xs leading-relaxed text-accent">
                    <FiUsers className="mt-0.5 h-4 w-4 flex-shrink-0" />
                    <span>
                      Equivale a{" "}
                      <span className="font-bold text-white">
                        {formatCurrency(calculations.precioPorPersona)}
                      </span>{" "}
                      por persona para{" "}
                      <span className="font-bold text-white">
                        {calculations.personas}
                      </span>{" "}
                      viajero{calculations.personas > 1 ? "s" : ""}.
                    </span>
                  </p>
                </div>
              )}

              {(calculations.precioVuelo > 0 ||
                calculations.precioHospedaje > 0) && (
                <div className="rounded-card border border-white/20 bg-white/10 p-4 backdrop-blur-sm">
                  <p className="mb-2 text-xs font-semibold tracking-wide text-accent uppercase">
                    Desglose de Servicios
                  </p>
                  <div className="space-y-1.5">
                    {calculations.precioVuelo > 0 && (
                      <div className="flex items-center justify-between text-xs">
                        <span className="flex items-center gap-1.5 text-accent">
                          <FiPackage className="h-3.5 w-3.5" />
                          Vuelo
                        </span>
                        <span className="font-semibold text-white">
                          {formatCurrency(calculations.precioVuelo)}
                        </span>
                      </div>
                    )}
                    {calculations.precioHospedaje > 0 && (
                      <div className="flex items-center justify-between text-xs">
                        <span className="flex items-center gap-1.5 text-accent">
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
                        <span className="font-semibold text-white">
                          {formatCurrency(calculations.precioHospedaje)}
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
