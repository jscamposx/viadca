import React, { useState, useMemo, useEffect } from "react";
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
      <div className="rounded-2xl border border-blue-100 bg-gradient-to-r from-blue-50 to-indigo-50 p-6">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-2 flex items-center gap-2 text-sm font-semibold text-slate-700">
              <FiTag className="h-4 w-4 text-blue-600" />
              Moneda
            </label>
            <select
              name="moneda"
              value={moneda}
              onChange={handleMonedaChange}
              className="w-full rounded-xl border-2 border-blue-200 bg-white p-3 text-base font-medium shadow-sm transition-colors hover:border-blue-300 focus:border-blue-500 focus:ring-2 focus:ring-blue-500"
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
      <div className="overflow-hidden rounded-2xl border-2 border-slate-200 bg-white shadow-sm">
        <div className="border-b border-slate-200 bg-gradient-to-r from-slate-50 to-slate-100 px-6 py-4">
          <h4 className="flex items-center gap-2 font-bold text-slate-900">
            <FiDollarSign className="h-5 w-5 text-blue-600" />
            Precio Principal
          </h4>
          <p className="mt-1 text-xs text-slate-600">
            Configura el precio base y descuentos
          </p>
        </div>

        <div className="space-y-6 p-6">
          {/* Grid de inputs principales */}
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
            {/* Precio Base */}
            <div className="group">
              <label className="mb-2 flex items-center gap-2 text-sm font-semibold text-slate-700">
                <div className="rounded-lg bg-blue-100 p-1.5">
                  <FiDollarSign className="h-4 w-4 text-blue-600" />
                </div>
                <div>
                  <span className="block">Precio Total *</span>
                  <span className="text-xs font-normal text-slate-500">
                    Antes de descuento
                  </span>
                </div>
              </label>
              <div className="relative">
                <span className="absolute top-1/2 left-3 -translate-y-1/2 text-lg font-semibold text-slate-400">
                  {moneda === "MXN" ? "$" : "$"}
                </span>
                <input
                  type="text"
                  value={formatNumber(precioBase)}
                  onChange={handlePrecioBaseChange}
                  className={`w-full rounded-xl border-2 py-3 pr-3 pl-8 text-base font-semibold transition-all placeholder:font-normal placeholder:text-slate-300 focus:ring-2 ${
                    errors.precio_total
                      ? "border-red-400 focus:border-red-500 focus:ring-red-500"
                      : "border-slate-300 hover:border-slate-400 focus:border-blue-500 focus:ring-blue-500"
                  }`}
                  placeholder="20,000"
                  required
                />
              </div>
              {errors.precio_total && (
                <p className="mt-2 flex items-center gap-1 text-xs text-red-600">
                  <FiAlertTriangle className="h-3 w-3" />
                  {errors.precio_total}
                </p>
              )}
            </div>

            {/* Descuento */}
            <div className="group">
              <label className="mb-2 flex items-center gap-2 text-sm font-semibold text-slate-700">
                <div className="rounded-lg bg-green-100 p-1.5">
                  <FiTrendingDown className="h-4 w-4 text-green-600" />
                </div>
                <div>
                  <span className="block">Descuento</span>
                  <span className="text-xs font-normal text-slate-500">
                    Opcional
                  </span>
                </div>
              </label>
              <div className="relative">
                <span className="absolute top-1/2 left-3 -translate-y-1/2 text-lg font-semibold text-slate-400">
                  {moneda === "MXN" ? "$" : "$"}
                </span>
                <input
                  type="text"
                  value={formatNumber(descuento)}
                  onChange={handleDescuentoChange}
                  className={`w-full rounded-xl border-2 py-3 pr-3 pl-8 text-base font-semibold transition-all placeholder:font-normal placeholder:text-slate-300 focus:ring-2 ${
                    parseFloat(descuento || 0) > parseFloat(precioBase || 0)
                      ? "border-red-400 focus:border-red-500 focus:ring-red-500"
                      : "border-slate-300 hover:border-slate-400 focus:border-green-500 focus:ring-green-500"
                  }`}
                  placeholder="1,000"
                />
              </div>
              {parseFloat(descuento || 0) > parseFloat(precioBase || 0) && (
                <p className="mt-2 flex items-center gap-1 text-xs text-red-600">
                  <FiAlertTriangle className="h-3 w-3" />
                  No puede exceder el total
                </p>
              )}
              {calculations.montoDescuento > 0 && (
                <p className="mt-2 flex items-center gap-1 text-xs font-semibold text-green-600">
                  <FiPercent className="h-3 w-3" />
                  {calculations.porcentajeDescuento}% de ahorro
                </p>
              )}
            </div>

            {/* Anticipo */}
            <div className="group">
              <label className="mb-2 flex items-center gap-2 text-sm font-semibold text-slate-700">
                <div className="rounded-lg bg-emerald-100 p-1.5">
                  <FiCreditCard className="h-4 w-4 text-emerald-600" />
                </div>
                <div>
                  <span className="block">Anticipo</span>
                  <span className="text-xs font-normal text-slate-500">
                    Para reservar
                  </span>
                </div>
              </label>
              <div className="relative">
                <span className="absolute top-1/2 left-3 -translate-y-1/2 text-lg font-semibold text-slate-400">
                  {moneda === "MXN" ? "$" : "$"}
                </span>
                <input
                  type="text"
                  name="anticipo"
                  value={formatNumber(formData.anticipo)}
                  onChange={handleNumericChange}
                  className={`w-full rounded-xl border-2 py-3 pr-3 pl-8 text-base font-semibold transition-all placeholder:font-normal placeholder:text-slate-300 focus:ring-2 ${
                    formData.anticipo &&
                    parseFloat(formData.anticipo) > calculations.precioFinal
                      ? "border-red-400 focus:border-red-500 focus:ring-red-500"
                      : "border-slate-300 hover:border-slate-400 focus:border-emerald-500 focus:ring-emerald-500"
                  }`}
                  placeholder="5,000"
                />
              </div>
              {formData.anticipo &&
                parseFloat(formData.anticipo) > calculations.precioFinal && (
                  <p className="mt-2 flex items-center gap-1 text-xs text-red-600">
                    <FiAlertTriangle className="h-3 w-3" />
                    Supera el precio final
                  </p>
                )}
              {calculations.anticipo > 0 &&
                calculations.precioFinal > 0 &&
                parseFloat(formData.anticipo) <= calculations.precioFinal && (
                  <p className="mt-2 text-xs font-semibold text-emerald-600">
                    {calculations.porcentajeAnticipo}% del total
                  </p>
                )}
            </div>

            {/* Personas */}
            <div className="group">
              <label className="mb-2 flex items-center gap-2 text-sm font-semibold text-slate-700">
                <div className="rounded-lg bg-purple-100 p-1.5">
                  <FiUsers className="h-4 w-4 text-purple-600" />
                </div>
                <div>
                  <span className="block">Personas</span>
                  <span className="text-xs font-normal text-slate-500">
                    Capacidad base
                  </span>
                </div>
              </label>
              <input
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
                className={`w-full rounded-xl border-2 px-3 py-3 text-center text-base font-semibold transition-all focus:ring-2 ${
                  errors.personas
                    ? "border-red-400 focus:border-red-500 focus:ring-red-500"
                    : "border-slate-300 hover:border-slate-400 focus:border-purple-500 focus:ring-purple-500"
                }`}
                placeholder="2"
              />
              <p className="mt-2 text-xs text-slate-500">
                Vacío = precio total
              </p>
              {errors.personas && (
                <p className="mt-2 flex items-center gap-1 text-xs text-red-600">
                  <FiAlertTriangle className="h-3 w-3" />
                  {errors.personas}
                </p>
              )}
            </div>
          </div>

          {/* Tarjetas de resumen visual mejorado */}
          {calculations.precioBase > 0 && (
            <div className="grid grid-cols-1 gap-3 pt-4 sm:grid-cols-2 sm:gap-4 lg:grid-cols-3 xl:grid-cols-5">
              <div className="rounded-xl border-2 border-blue-200 bg-gradient-to-br from-blue-50 to-blue-100 p-3 sm:p-4">
                <p className="mb-1 text-xs font-semibold tracking-wide text-blue-600 uppercase">
                  Precio Base
                </p>
                <p className="text-xl font-bold text-blue-900 sm:text-2xl">
                  {formatCurrency(calculations.precioBase)}
                </p>
              </div>

              <div className="rounded-xl border-2 border-green-200 bg-gradient-to-br from-green-50 to-green-100 p-3 sm:p-4">
                <p className="mb-1 text-xs font-semibold tracking-wide text-green-600 uppercase">
                  Descuento
                </p>
                <p
                  className={`text-xl font-bold sm:text-2xl ${calculations.montoDescuento > 0 ? "text-green-900" : "text-slate-400"}`}
                >
                  {calculations.montoDescuento > 0
                    ? `- ${formatCurrency(calculations.montoDescuento)}`
                    : formatCurrency(0)}
                </p>
              </div>

              <div className="rounded-xl border-2 border-indigo-200 bg-gradient-to-br from-indigo-50 to-indigo-100 p-3 sm:p-4">
                <p className="mb-1 text-xs font-semibold tracking-wide text-indigo-600 uppercase">
                  Precio Final
                </p>
                <p className="text-xl font-bold text-indigo-900 sm:text-2xl">
                  {formatCurrency(calculations.precioFinal)}
                </p>
              </div>

              <div className="rounded-xl border-2 border-orange-200 bg-gradient-to-br from-orange-50 to-orange-100 p-3 sm:p-4">
                <p className="mb-1 text-xs font-semibold tracking-wide text-orange-600 uppercase">
                  Saldo
                </p>
                <p className="text-xl font-bold text-orange-900 sm:text-2xl">
                  {formatCurrency(
                    calculations.saldoPendiente > 0
                      ? calculations.saldoPendiente
                      : 0,
                  )}
                </p>
              </div>

              {calculations.personas && (
                <div className="rounded-xl border-2 border-purple-200 bg-gradient-to-br from-purple-50 to-purple-100 p-3 sm:p-4">
                  <p className="mb-1 flex items-center gap-1 text-xs font-semibold tracking-wide text-purple-600 uppercase">
                    <FiUsers className="h-3 w-3" />
                    Por Persona ({calculations.personas})
                  </p>
                  <p className="text-xl font-bold text-purple-900 sm:text-2xl">
                    {formatCurrency(calculations.precioPorPersona)}
                  </p>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Sección desglose: Vuelo y Hospedaje */}
      <div className="overflow-hidden rounded-2xl border-2 border-slate-200 bg-white shadow-sm">
        <div className="border-b border-slate-200 bg-gradient-to-r from-slate-50 to-slate-100 px-6 py-4">
          <h4 className="flex items-center gap-2 font-bold text-slate-900">
            <FiPackage className="h-5 w-5 text-blue-600" />
            Desglose de Servicios
          </h4>
          <p className="mt-1 text-xs text-slate-600">
            Opcional. Muestra vuelo y/o hospedaje sin modificar el precio total
          </p>
        </div>

        <div className="space-y-6 p-6">
          {/* Vuelo */}
          <div className="space-y-3">
            <label className="group flex cursor-pointer items-center gap-3">
              <input
                type="checkbox"
                className="h-5 w-5 rounded-lg border-2 border-slate-300 text-blue-600 transition-all focus:ring-2 focus:ring-blue-500"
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
                <div className="rounded-lg bg-blue-100 p-2 transition-colors group-hover:bg-blue-200">
                  <FiPackage className="h-4 w-4 text-blue-600" />
                </div>
                <div>
                  <span className="block font-semibold text-slate-800">
                    Incluir costo de vuelo
                  </span>
                  <span className="text-xs text-slate-500">
                    Referencial para viajeros
                  </span>
                </div>
              </div>
            </label>
            {enableVuelo && (
              <div className="ml-11 space-y-2">
                <div className="relative">
                  <span className="absolute top-1/2 left-3 -translate-y-1/2 text-lg font-semibold text-slate-400">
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
                    className="w-full rounded-xl border-2 border-blue-200 bg-white py-3 pr-3 pl-8 text-base font-semibold transition-colors placeholder:font-normal placeholder:text-slate-300 hover:border-blue-300 focus:border-blue-500 focus:ring-2 focus:ring-blue-500"
                    placeholder="2,500"
                  />
                </div>
                <p className="text-xs text-slate-500">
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
                className="h-5 w-5 rounded-lg border-2 border-slate-300 text-emerald-600 transition-all focus:ring-2 focus:ring-emerald-500"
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
                <div className="rounded-lg bg-emerald-100 p-2 transition-colors group-hover:bg-emerald-200">
                  <FiMapPin className="h-4 w-4 text-emerald-600" />
                </div>
                <div>
                  <span className="block font-semibold text-slate-800">
                    Incluir costo de hospedaje
                  </span>
                  <span className="text-xs text-slate-500">
                    Referencial para viajeros
                  </span>
                </div>
              </div>
            </label>
            {enableHospedaje && (
              <div className="ml-11 space-y-2">
                <div className="relative">
                  <span className="absolute top-1/2 left-3 -translate-y-1/2 text-lg font-semibold text-slate-400">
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
                    className="w-full rounded-xl border-2 border-emerald-200 bg-white py-3 pr-3 pl-8 text-base font-semibold transition-colors placeholder:font-normal placeholder:text-slate-300 hover:border-emerald-300 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500"
                    placeholder="3,800"
                  />
                </div>
                <p className="text-xs text-slate-500">
                  Ingresa solo números (Ej: 3800)
                </p>
              </div>
            )}
          </div>

          {/* Advertencia si excede */}
          {(enableVuelo || enableHospedaje) && (
            <div className="border-t border-slate-200 pt-4">
              <div className="rounded-xl border border-amber-200 bg-amber-50 p-4">
                <p className="flex items-center gap-2 text-xs text-slate-600">
                  <FiAlertTriangle className="h-4 w-4 flex-shrink-0 text-amber-600" />
                  <span>
                    Este desglose es informativo. Puedes dejarlo vacío o
                    desactivarlo en cualquier momento.
                  </span>
                </p>
                {calculations.excedeBase && (
                  <p className="mt-2 flex items-center gap-2 text-xs font-semibold text-red-600">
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
        <div className="rounded-2xl border-2 border-blue-400 bg-gradient-to-r from-blue-600 to-indigo-600 p-4 shadow-lg sm:p-6">
          <div className="flex flex-col gap-4 sm:gap-6">
            {/* Sección de métricas - mejor responsive */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-6 lg:grid-cols-3">
              <div className="space-y-1">
                <p className="flex items-center gap-1 text-xs font-semibold tracking-wide text-blue-100 uppercase">
                  <FiDollarSign className="h-3.5 w-3.5" />
                  Precio Final
                </p>
                <p className="text-2xl font-bold text-white sm:text-3xl">
                  {formatCurrency(calculations.precioFinal)}
                </p>
              </div>

              {calculations.montoDescuento > 0 && (
                <div className="space-y-1">
                  <p className="flex items-center gap-1 text-xs font-semibold tracking-wide text-green-200 uppercase">
                    <FiTrendingDown className="h-3.5 w-3.5" />
                    Descuento
                  </p>
                  <p className="text-lg font-bold text-green-100 sm:text-xl">
                    - {formatCurrency(calculations.montoDescuento)}
                    <span className="ml-2 text-sm text-green-200">
                      ({calculations.porcentajeDescuento}%)
                    </span>
                  </p>
                </div>
              )}

              {calculations.anticipo > 0 && (
                <div className="space-y-1">
                  <p className="flex items-center gap-1 text-xs font-semibold tracking-wide text-emerald-200 uppercase">
                    <FiCreditCard className="h-3.5 w-3.5" />
                    Anticipo
                  </p>
                  <p className="text-lg font-bold text-emerald-100 sm:text-xl">
                    {formatCurrency(calculations.anticipo)}
                    <span className="ml-2 text-sm text-emerald-200">
                      ({calculations.porcentajeAnticipo}%)
                    </span>
                  </p>
                </div>
              )}
            </div>

            {/* Sección de desglose */}
            <div className="space-y-3">
              {calculations.personas && calculations.precioPorPersona && (
                <div className="rounded-xl border border-purple-300/30 bg-purple-500/20 p-4 backdrop-blur-sm">
                  <p className="flex items-start gap-2 text-xs leading-relaxed text-purple-50">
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
                <div className="rounded-xl border border-white/20 bg-white/10 p-4 backdrop-blur-sm">
                  <p className="mb-2 text-xs font-semibold tracking-wide text-blue-100 uppercase">
                    Desglose de Servicios
                  </p>
                  <div className="space-y-1.5">
                    {calculations.precioVuelo > 0 && (
                      <div className="flex items-center justify-between text-xs">
                        <span className="flex items-center gap-1.5 text-blue-50">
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
                        <span className="flex items-center gap-1.5 text-blue-50">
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
