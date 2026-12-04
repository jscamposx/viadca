import { useId, useState, useEffect } from "react";
import { FiTag, FiX, FiPercent, FiDollarSign, FiUsers } from "react-icons/fi";
import { useMayoristas } from "@/features/admin/hooks/useMayoristas";
import { sanitizeMoneda } from "@/shared/utils/priceUtils";

const PackageForm = ({ formData, onFormChange }) => {
  const fieldId = useId();
  const [showDiscount, setShowDiscount] = useState(!!formData.descuento);
  const { mayoristas, loading: mayoristasLoading } = useMayoristas();

  // Debug: Verificar que los mayoristas se cargan y el estado actual
  useEffect(() => {
    console.log("🏢 PackageForm - Estado de mayoristas:", {
      mayoristasCount: mayoristas?.length || 0,
      mayoristasLoading,
      currentMayoristasIds: formData.mayoristasIds || [],
      formData: formData,
    });
  }, [mayoristas, mayoristasLoading, formData.mayoristasIds]);

  // Moneda
  const MONEDAS = ["MXN", "USD"];
  const moneda = sanitizeMoneda(formData?.moneda || "MXN");

  const formatNumber = (value) => {
    if (!value) return "";
    const numberValue = parseFloat(String(value).replace(/,/g, ""));
    return isNaN(numberValue) ? "" : numberValue.toLocaleString("es-MX");
  };

  const handleNumericChange = (e) => {
    const { name, value } = e.target;
    const rawValue = value.replace(/,/g, "");
    if (!isNaN(rawValue) || rawValue === "") {
      onFormChange({ target: { name, value: rawValue } });
    }
  };

  const handleMayoristaChange = (mayoristaId) => {
    const currentIds = formData.mayoristasIds || [];
    let newIds;

    if (currentIds.includes(mayoristaId)) {
      newIds = currentIds.filter((id) => id !== mayoristaId);
    } else {
      newIds = [...currentIds, mayoristaId];
    }

    console.log("🏢 Cambio en mayorista:", {
      mayoristaId,
      currentIds,
      newIds,
      action: currentIds.includes(mayoristaId) ? "remove" : "add",
    });

    onFormChange({ target: { name: "mayoristasIds", value: newIds } });
  };

  const handleMonedaChange = (e) => {
    const value = sanitizeMoneda(e.target.value);
    onFormChange({ target: { name: "moneda", value } });
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        <div className="md:col-span-2">
          <label
            htmlFor={`${fieldId}-titulo`}
            className="mb-1 block text-sm font-medium text-fg"
          >
            Título del Paquete *
          </label>
          <input
            id={`${fieldId}-titulo`}
            type="text"
            name="titulo"
            value={formData.titulo || ""}
            onChange={onFormChange}
            className="w-full rounded-control border border-border-subtle p-3 focus:ring-2 focus:ring-accent/30"
            placeholder="Ej. Maravillas de Kioto, Japón"
            required
          />
        </div>

        <div>
          <label
            htmlFor={`${fieldId}-fecha_inicio`}
            className="mb-1 block text-sm font-medium text-fg"
          >
            Fecha de Inicio *
          </label>
          <input
            id={`${fieldId}-fecha_inicio`}
            type="date"
            name="fecha_inicio"
            value={formData.fecha_inicio || ""}
            onChange={onFormChange}
            className="w-full rounded-control border border-border-subtle p-3 focus:ring-2 focus:ring-accent/30"
            required
          />
        </div>
        <div>
          <label
            htmlFor={`${fieldId}-fecha_fin`}
            className="mb-1 block text-sm font-medium text-fg"
          >
            Fecha de Fin *
          </label>
          <input
            id={`${fieldId}-fecha_fin`}
            type="date"
            name="fecha_fin"
            value={formData.fecha_fin || ""}
            onChange={onFormChange}
            className="w-full rounded-control border border-border-subtle p-3 focus:ring-2 focus:ring-accent/30"
            required
          />
        </div>

        {/* Selector de moneda */}
        <div className="md:col-span-2">
          <label
            htmlFor={`${fieldId}-moneda`}
            className="mb-1 block text-sm font-medium text-fg"
          >
            Moneda
          </label>
          <select
            id={`${fieldId}-moneda`}
            name="moneda"
            value={moneda}
            onChange={handleMonedaChange}
            className="w-full rounded-control border border-border-subtle p-3 focus:ring-2 focus:ring-accent/30"
          >
            {MONEDAS.map((m) => (
              <option key={m} value={m}>
                {m}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label
            htmlFor={`${fieldId}-precio_total`}
            className="mb-1 block text-sm font-medium text-fg"
          >
            Precio Total *
          </label>
          <div className="relative">
            <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-muted">
              <FiDollarSign />
            </span>
            <input
              id={`${fieldId}-precio_total`}
              type="text"
              name="precio_total"
              value={formatNumber(formData.precio_total)}
              onChange={handleNumericChange}
              className="w-full rounded-control border border-border-subtle p-3 pl-8 focus:ring-2 focus:ring-accent/30"
              placeholder="Ej. 4,800"
              required
            />
          </div>
        </div>
        <div>
          <label
            htmlFor={`${fieldId}-anticipo`}
            className="mb-1 block text-sm font-medium text-fg"
          >
            Anticipo
          </label>
          <div className="relative">
            <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-muted">
              <FiDollarSign />
            </span>
            <input
              id={`${fieldId}-anticipo`}
              type="text"
              name="anticipo"
              value={formatNumber(formData.anticipo)}
              onChange={handleNumericChange}
              className="w-full rounded-control border border-border-subtle p-3 pl-8 focus:ring-2 focus:ring-accent/30"
              placeholder="Ej. 1,000"
            />
          </div>
        </div>
        <div>
          {!showDiscount ? (
            <div className="flex h-full flex-col justify-end">
              <button
                type="button"
                onClick={() => setShowDiscount(true)}
                className="flex w-full items-center justify-center rounded-control border border-dashed px-4 py-3 hover:border-accent hover:bg-accent/10"
              >
                <FiTag className="mr-2" /> Agregar descuento
              </button>
            </div>
          ) : (
            <div className="relative">
              <label
                htmlFor={`${fieldId}-descuento`}
                className="mb-1 block text-sm font-medium text-fg"
              >
                Precio con Descuento
              </label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-muted">
                  <FiDollarSign />
                </span>
                <input
                  id={`${fieldId}-descuento`}
                  type="text"
                  name="descuento"
                  value={formatNumber(formData.descuento)}
                  onChange={handleNumericChange}
                  className="w-full rounded-control border border-border-subtle p-3 pl-8 focus:ring-2 focus:ring-accent/30"
                  placeholder="Ej. 300"
                />
              </div>
              <button
                type="button"
                onClick={() => setShowDiscount(false)}
                className="absolute top-0 right-0 p-1 text-muted hover:text-fg"
              >
                <FiX />
              </button>
            </div>
          )}
        </div>

        <div className="md:col-span-2">
          <label
            htmlFor={`${fieldId}-incluye`}
            className="mb-1 block text-sm font-medium text-fg"
          >
            Incluye
          </label>
          <textarea
            id={`${fieldId}-incluye`}
            name="incluye"
            value={formData.incluye || ""}
            onChange={onFormChange}
            rows="4"
            className="w-full rounded-control border border-border-subtle p-3 focus:ring-2 focus:ring-accent/30"
            placeholder="Detalla qué incluye el paquete..."
          ></textarea>
        </div>
        <div className="md:col-span-2">
          <label
            htmlFor={`${fieldId}-no_incluye`}
            className="mb-1 block text-sm font-medium text-fg"
          >
            No Incluye
          </label>
          <textarea
            id={`${fieldId}-no_incluye`}
            name="no_incluye"
            value={formData.no_incluye || ""}
            onChange={onFormChange}
            rows="4"
            className="w-full rounded-control border border-border-subtle p-3 focus:ring-2 focus:ring-accent/30"
            placeholder="Detalla qué NO incluye el paquete..."
          ></textarea>
        </div>
        <div className="md:col-span-2">
          <label
            htmlFor={`${fieldId}-requisitos`}
            className="mb-1 block text-sm font-medium text-fg"
          >
            Requisitos
          </label>
          <textarea
            id={`${fieldId}-requisitos`}
            name="requisitos"
            value={formData.requisitos || ""}
            onChange={onFormChange}
            rows="3"
            className="w-full rounded-control border border-border-subtle p-3 focus:ring-2 focus:ring-accent/30"
            placeholder="Pasaporte, visas, etc."
          ></textarea>
        </div>

        <div className="md:col-span-2">
          <label className="mb-3 block text-sm font-medium text-fg">
            <FiUsers className="mr-2 inline h-4 w-4" />
            Mayoristas Asociados
          </label>
          {mayoristasLoading ? (
            <div className="text-muted">Cargando mayoristas...</div>
          ) : mayoristas && mayoristas.length > 0 ? (
            <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3">
              {mayoristas.map((mayorista) => (
                <label
                  key={mayorista.id}
                  className="flex cursor-pointer items-center rounded-control border border-border-subtle p-3 hover:bg-window"
                >
                  <input
                    type="checkbox"
                    checked={(formData.mayoristasIds || []).includes(
                      mayorista.id,
                    )}
                    onChange={(e) => {
                      console.log("✅ Checkbox mayorista clicked:", {
                        mayoristaId: mayorista.id,
                        mayoristaNombre: mayorista.nombre,
                        checked: e.target.checked,
                        currentIds: formData.mayoristasIds,
                      });
                      handleMayoristaChange(mayorista.id);
                    }}
                    className="mr-3 h-4 w-4 rounded-control border-border-subtle text-accent focus:ring-accent/30"
                  />
                  <div className="flex-1">
                    <div className="font-medium text-fg">
                      {mayorista.nombre}
                    </div>
                    {mayorista.email && (
                      <div className="text-sm text-muted">
                        {mayorista.email}
                      </div>
                    )}
                  </div>
                </label>
              ))}
            </div>
          ) : (
            <div className="rounded-control border border-border-subtle p-4 text-muted">
              No hay mayoristas disponibles.
              <br />
              <small>Verifica que existan mayoristas en el sistema.</small>
            </div>
          )}
        </div>

        <div className="md:col-span-2">
          <label className="flex items-center space-x-3">
            <input
              type="checkbox"
              name="activo"
              checked={formData.activo || false}
              onChange={(e) =>
                onFormChange({
                  target: { name: "activo", value: e.target.checked },
                })
              }
              className="h-4 w-4 rounded-control border-border-subtle text-accent focus:ring-accent/30"
            />
            <span className="text-sm font-medium text-fg">
              Paquete activo (visible para los usuarios)
            </span>
          </label>
        </div>

        <div className="md:col-span-2">
          <label
            htmlFor={`${fieldId}-notas`}
            className="mb-1 block text-sm font-medium text-fg"
          >
            Notas Adicionales
          </label>
          <textarea
            id={`${fieldId}-notas`}
            name="notas"
            value={formData.notas || ""}
            onChange={onFormChange}
            rows="3"
            className="w-full rounded-control border border-border-subtle p-3 focus:ring-2 focus:ring-accent/30"
            placeholder="Notas importantes para el viajero..."
          ></textarea>
        </div>
      </div>
    </div>
  );
};

export default PackageForm;
