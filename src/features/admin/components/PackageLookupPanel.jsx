import { useState, useEffect } from "react";
import {
  FiSearch,
  FiTrash2,
  FiDownload,
  FiFileText,
  FiLink,
} from "react-icons/fi";
import { useNotifications } from "../../admin/hooks/useNotifications";
import { exportToExcel, getPaqueteByUrl } from "../../../api/packagesService";
import apiClient from "../../../api/axiosConfig";
import { formatPrecio, sanitizeMoneda } from "../../../utils/priceUtils";
import { getImageUrl } from "../../../utils/imageUtils";
import OptimizedImage from "../../../components/ui/OptimizedImage";
import { toPackage } from "../../../app/routes";
import { Link } from "react-router-dom";

/**
 * Panel para buscar paquetes por su código URL y generar una lista temporal
 * utilizable para exportar datos (por ejemplo hacia Excel externo). No altera el backend.
 */
export default function PackageLookupPanel() {
  const [codigo, setCodigo] = useState("");
  const [items, setItems] = useState([]); // {data, loading, error}
  // Estado mínimo: sin exportaciones masivas ni CSV
  const [isFetching, setIsFetching] = useState(false);
  const [error, setError] = useState(null);
  // Resolución silenciosa de ID (bandera interna opcional)
  const [resolvingId, setResolvingId] = useState(false); // TODO: podría eliminarse si no se requiere feedback interno
  const { notify } = useNotifications();
  const STORAGE_KEY = "cotizador_paquetes";

  // Cargar desde localStorage al montar
  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) setItems(parsed);
      }
    } catch (e) {
      if (import.meta.env.DEV)
        console.warn("No se pudo leer localStorage cotizador", e);
    }
  }, []);

  // Guardar cambios
  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch (e) {
      if (import.meta.env.DEV)
        console.warn("No se pudo guardar localStorage cotizador", e);
    }
  }, [items]);

  const handleAdd = async (e) => {
    e.preventDefault();
    // Permitir pegar URL completa y extraer último segmento
    let trimmed = codigo.trim();
    if (/^https?:\/\//i.test(trimmed)) {
      try {
        const urlObj = new URL(trimmed);
        const parts = urlObj.pathname.split("/").filter(Boolean);
        trimmed = parts[parts.length - 1] || trimmed;
      } catch (_) {
        // si falla, seguimos con el texto original
      }
    }
    if (!trimmed) return;
    // evitar duplicados por código URL
    if (items.some((i) => i.data?.codigo_url === trimmed)) {
      setError("Ya agregado");
      return;
    }
    setIsFetching(true);
    setError(null);
    try {
      const resp = await getPaqueteByUrl(trimmed);
      let raw = resp?.data ?? resp;
      if (
        raw &&
        typeof raw === "object" &&
        raw.paquete &&
        typeof raw.paquete === "object"
      ) {
        // Si viene envuelto
        raw = { ...raw.paquete };
      }
      const normalized = {
        ...raw,
        id: raw?.id || raw?._id || raw?.paquete_id || raw?.paqueteId || null,
        codigo: raw?.codigo || raw?.codigo_url || raw?.codigoUrl || trimmed,
        codigo_url: raw?.codigo_url || raw?.codigoUrl || raw?.codigo || trimmed,
        codigoUrl: raw?.codigoUrl || raw?.codigo_url || raw?.codigo || trimmed,
      };
      if (!normalized.id) {
        console.warn("[Cotizador] Paquete sin id detectable", normalized);
      }
      setItems((prev) => [
        ...prev,
        { id: Date.now(), data: normalized, addedAt: new Date().toISOString() },
      ]);
      notify.success("Paquete añadido a la lista");
      setCodigo("");
    } catch (err) {
      console.error(err);
      const msg =
        err?.response?.data?.message ||
        "No se encontró el paquete por ese código";
      setError(msg);
      notify.error(msg);
    } finally {
      setIsFetching(false);
    }
  };

  const handleRemove = (id) => {
    setItems((prev) => prev.filter((i) => i.id !== id));
  };

  const handleClearAll = () => {
    setItems([]);
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch (_) {}
    notify.info("Lista vaciada");
  };

  const handleCopyField = async (value) => {
    try {
      await navigator.clipboard.writeText(String(value || ""));
    } catch (e) {
      console.warn("No se pudo copiar", e);
    }
  };

  const slugify = (str = "") =>
    String(str)
      .normalize("NFD")
      .replace(/\p{Diacritic}/gu, "")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .substring(0, 80) || "cotizacion";

  const handleExportSingle = async (rawId, codigoRef, itemId) => {
    let paqueteId = rawId || null;
    // Resolver silenciosamente si falta ID
    if (!paqueteId && itemId) {
      const target = items.find((i) => i.id === itemId);
      const code =
        target?.data?.codigo_url ||
        target?.data?.codigoUrl ||
        target?.data?.codigo;
      if (code) {
        paqueteId = await resolveIdFromAdmin(code);
        if (paqueteId) {
          setItems((prev) =>
            prev.map((it) =>
              it.id === itemId
                ? { ...it, data: { ...it.data, id: paqueteId } }
                : it,
            ),
          );
        }
      }
    }
    if (!paqueteId) {
      notify.error("No se pudo resolver el ID del paquete para exportar");
      return;
    }

    const target = items.find((i) => i.id === itemId) || {};
    const data = target.data || {};
    const titulo = data.titulo || codigoRef || paqueteId;
    const fileSlug = slugify(titulo);

    await notify.operation(
      async () => {
        const resp = await exportToExcel(paqueteId);
        const url = window.URL.createObjectURL(new Blob([resp.data]));
        const link = document.createElement("a");
        link.href = url;
        link.setAttribute("download", `cotizacion-${fileSlug}.xlsx`);
        document.body.appendChild(link);
        link.click();
        link.remove();
      },
      {
        loadingMessage: "Generando archivo Excel...",
        successMessage: "Archivo Excel descargado",
        errorMessage: "No fue posible generar el Excel",
        loadingTitle: "Cotizando",
        successTitle: "Cotización lista",
        errorTitle: "Error",
      },
    );
  };

  const resolveIdFromAdmin = async (codigoUrl) => {
    if (!codigoUrl) return null;
    setResolvingId(true);
    try {
      const resp = await apiClient.get("/admin/paquetes", {
        params: { search: codigoUrl, limit: 20 },
      });
      const list = resp?.data?.data || resp?.data || [];
      if (Array.isArray(list)) {
        // buscar coincidencia exacta en cualquier forma del código
        const found = list.find((p) =>
          [p.codigo, p.codigo_url, p.codigoUrl].some(
            (c) =>
              c && String(c).toLowerCase() === String(codigoUrl).toLowerCase(),
          ),
        );
        return found?.id || found?._id || null;
      }
      return null;
    } catch (e) {
      console.warn("No se pudo resolver ID vía admin", e);
      return null;
    } finally {
      setResolvingId(false);
    }
  };

  const handleResolveMissingId = async (itemId) => {
    // Mantener función (ahora silenciosa) para futura resolución automática
    const idx = items.findIndex((i) => i.id === itemId);
    if (idx === -1) return;
    const current = items[idx];
    const codigoRef =
      current?.data?.codigo_url ||
      current?.data?.codigoUrl ||
      current?.data?.codigo;
    if (!codigoRef) return;
    const newId = await resolveIdFromAdmin(codigoRef);
    if (newId) {
      setItems((prev) =>
        prev.map((it) =>
          it.id === itemId ? { ...it, data: { ...it.data, id: newId } } : it,
        ),
      );
    }
  };

  // Se eliminaron: exportación masiva y generación de CSV para versión simplificada

  return (
    <div className="relative p-5 lg:p-7">
      {/* Eliminado overlay decorativo para carga inicial */}
      <div className="relative mb-6 space-y-1">
        <h2 className="flex items-center gap-2 text-lg font-extrabold tracking-tight text-indigo-700 sm:text-xl">
          <span className="rounded-lg bg-blue-50 p-2 text-blue-600 shadow-sm">
            <FiFileText className="h-5 w-5" />
          </span>
          Cotizador de Paquetes
        </h2>
        <p className="text-sm text-gray-600/90">
          Escribe el código URL del paquete o pega la URL completa y lo
          detectamos.
        </p>
        <p className="text-xs text-gray-400">
          Ejemplo: https://www.viadca.app/paquetes/WMYv0 → código: WMYv0
        </p>
      </div>
      <form
        onSubmit={handleAdd}
        className="mb-6 flex flex-col gap-3 sm:flex-row"
      >
        <div className="relative flex-1">
          <FiLink className="absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            value={codigo}
            onChange={(e) => setCodigo(e.target.value)}
            placeholder="ej: WMYv0 o aventura-en-costa-rica"
            className="w-full rounded-xl border border-white/60 bg-white/70 py-3 pr-3 pl-9 text-sm backdrop-blur-md placeholder:text-gray-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-500"
          />
        </div>
        <button
          type="submit"
          disabled={isFetching || !codigo.trim()}
          className="focus-ring-custom relative inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 px-5 py-3 text-sm font-semibold text-white shadow-lg transition-all hover:-translate-y-0.5 hover:from-blue-600 hover:via-indigo-500 hover:to-purple-600 hover:shadow-xl disabled:opacity-50"
        >
          <FiSearch className={`h-4 w-4 ${isFetching ? "animate-spin" : ""}`} />
          Añadir
          <span className="absolute inset-0 rounded-xl opacity-0 transition-opacity group-hover:opacity-100" />
        </button>
        {items.length > 0 && (
          <button
            type="button"
            onClick={handleClearAll}
            className="focus-ring-custom inline-flex items-center justify-center gap-2 rounded-xl border border-white/50 bg-gray-200/60 px-5 py-3 text-sm font-medium text-gray-800 shadow-sm backdrop-blur-md transition hover:bg-gray-300/70 hover:shadow"
          >
            Limpiar
          </button>
        )}
      </form>
      {error && (
        <div className="mb-4 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm font-medium text-red-600">
          {error}
        </div>
      )}
      {!items.length && (
        <div className="text-sm text-gray-500 italic">
          No hay paquetes listados todavía.
        </div>
      )}
      {items.length > 0 && (
        <div className="-mx-4 overflow-x-auto rounded-xl border border-white/50 bg-white/60 shadow-inner backdrop-blur-md sm:mx-0">
          <table className="min-w-full text-sm">
            <thead className="text-gray-700">
              <tr className="border-b border-white/60 bg-gradient-to-r from-white/80 to-white/50">
                <th className="px-4 py-2 text-left font-semibold">
                  Código URL
                </th>
                <th className="px-4 py-2 text-left font-semibold">Título</th>
                <th className="px-4 py-2 text-left font-semibold whitespace-nowrap">
                  Precio
                </th>
                <th className="px-4 py-2 text-left font-semibold">Estado</th>
                <th className="px-4 py-2 text-left font-semibold">Favorito</th>
                <th className="px-4 py-2 text-left font-semibold">Duración</th>
                <th className="px-4 py-2 text-left font-semibold">Acciones</th>
              </tr>
            </thead>
            <tbody>
              {items.map((item) => {
                const p = item.data || {};
                const showId =
                  p.id || p._id || p.paquete_id || p.paqueteId || null;
                const showCodigo =
                  p.codigo_url || p.codigoUrl || p.codigo || null;
                return (
                  <tr
                    key={item.id}
                    className="border-b border-white/50 transition-colors last:border-b-0 hover:bg-white/70"
                  >
                    <td className="px-4 py-2">
                      {showCodigo ? (
                        <div className="flex items-center gap-2">
                          <Link
                            to={toPackage(showCodigo)}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="focus-ring-custom rounded font-medium text-blue-600 hover:underline"
                            title="Abrir paquete en nueva pestaña"
                          >
                            {showCodigo}
                          </Link>
                          <button
                            onClick={() => handleCopyField(showCodigo)}
                            title="Copiar código"
                            className="focus-ring-custom rounded-md border border-blue-600/20 bg-blue-600/10 p-1.5 text-blue-600 hover:bg-blue-600/20"
                          >
                            <FiLink className="h-4 w-4" />
                          </button>
                        </div>
                      ) : (
                        <span
                          className="text-red-500"
                          title="Código no disponible"
                        >
                          (sin código)
                        </span>
                      )}
                    </td>
                    <td className="max-w-xs px-4 py-2">
                      <div className="flex items-center gap-2">
                        {p.primera_imagen && (
                          <OptimizedImage
                            src={getImageUrl(p.primera_imagen)}
                            alt={p.titulo}
                            width={50}
                            height={38}
                            quality="auto"
                            format="webp"
                            crop="fill"
                            className="h-9 w-10 rounded-md border border-gray-200 object-cover"
                          />
                        )}
                        <button
                          onClick={() => handleCopyField(p.titulo)}
                          className="focus-ring-custom line-clamp-2 rounded text-left hover:underline"
                          title="Copiar título"
                        >
                          {p.titulo}
                        </button>
                      </div>
                    </td>
                    <td className="px-4 py-2 font-semibold text-gray-900">
                      {formatPrecio(p.precio_total, sanitizeMoneda(p.moneda))}
                    </td>
                    <td className="px-4 py-2">
                      <span
                        className={`rounded-full border px-2 py-1 text-xs font-medium backdrop-blur-sm ${p.activo ? "border-green-200 bg-green-50/80 text-green-700" : "border-gray-200 bg-gray-100/70 text-gray-600"}`}
                      >
                        {p.activo ? "Activo" : "Inactivo"}
                      </span>
                    </td>
                    <td className="px-4 py-2 text-center">
                      <span
                        className={`inline-block h-2.5 w-2.5 rounded-full ring-2 ring-white/40 ${p.favorito ? "bg-yellow-400" : "bg-gray-300"}`}
                        title={p.favorito ? "Favorito" : "Normal"}
                      ></span>
                    </td>
                    <td className="px-4 py-2 text-xs text-gray-600">
                      {p.duracion_dias ? `${p.duracion_dias}d` : "-"}
                    </td>
                    <td className="px-4 py-2">
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() =>
                            handleExportSingle(showId, showCodigo, item.id)
                          }
                          className="focus-ring-custom inline-flex items-center gap-1.5 rounded-lg border border-blue-600/20 bg-blue-600/10 px-3 py-2 text-xs font-medium text-blue-700 shadow-sm backdrop-blur-sm transition hover:bg-blue-600/20"
                          title="Cotizar (Excel)"
                        >
                          <FiDownload className="h-4 w-4" />
                          Cotizar
                        </button>
                        <button
                          onClick={() => handleRemove(item.id)}
                          className="focus-ring-custom rounded-lg border border-red-600/20 bg-red-600/10 p-2 text-red-600 backdrop-blur-sm transition hover:bg-red-600/20"
                          title="Quitar"
                        >
                          <FiTrash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
