import { useState } from "react";
import {
  FiSearch,
  FiTrash2,
  FiDownload,
  FiFileText,
  FiLink,
} from "react-icons/fi";
import { useNotifications } from "@/features/admin/hooks/useNotifications";
import {
  exportToExcel,
  getPaqueteByUrl,
  getPaquetes,
} from "@/shared/api/packagesService";
import { formatPrecio, sanitizeMoneda } from "@/shared/utils/priceUtils";
import { getImageUrl } from "@/shared/utils/imageUtils";
import OptimizedImage from "@/shared/components/ui/OptimizedImage";
import { toPackage } from "@/app/routes";
import { esRegistro } from "@/shared/utils/esRegistro";
import { Link } from "react-router-dom";
import { cn } from "@/shared/utils/cn";
import { aTexto } from "@/shared/utils/aTexto";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { BuscarPaqueteSchema } from "@/features/admin/schemas";
import { descargarBlob, slugify } from "@/shared/utils/downloadUtils";
import { mensajeDeError } from "@/shared/api/parseResponse";
import type { PaqueteDetallado } from "@/features/package";
import { parsearJson } from "@/shared/utils/jsonSeguro";

/**
 * Un paquete tal como lo trae el cotizador.
 *
 * El codigo llega con tres grafias segun el endpoint (`codigo`,
 * `codigo_url`, `codigoUrl`) y el id con cuatro, asi que se normalizan
 * al agregarlo y las claves de entrada tienen que caber en el tipo.
 */
type PaqueteDeCotizador = Partial<PaqueteDetallado> & {
  _id?: string | number | null;
  paquete_id?: string | number | null;
  paqueteId?: string | number | null;
  codigo?: string | null;
  codigo_url?: string | null;
  /** Presente solo si el endpoint devuelve el paquete envuelto. */
  paquete?: unknown;
};

/** Una fila de la lista del cotizador, con el momento en que se agrego. */
type ElementoDeCotizador = {
  id: number;
  data: PaqueteDeCotizador;
  addedAt: string;
};

const STORAGE_KEY = "cotizador_paquetes";

const leerItemsIniciales = (): ElementoDeCotizador[] => {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = parsearJson(raw);
    return Array.isArray(parsed) ? (parsed as ElementoDeCotizador[]) : [];
  } catch (e) {
    if (import.meta.env.DEV)
      console.warn("No se pudo leer localStorage cotizador", e);
    return [];
  }
};

/**
 * Panel para buscar paquetes por su código URL y generar una lista temporal
 * utilizable para exportar datos (por ejemplo hacia Excel externo). No altera el backend.
 */
export default function PackageLookupPanel() {
  const {
    register: campo,
    handleSubmit,
    reset,
    watch,
  } = useForm({
    resolver: zodResolver(BuscarPaqueteSchema),
    defaultValues: { codigo: "" },
  });
  const escrito = watch("codigo").trim();

  const [items, setItems] = useState<ElementoDeCotizador[]>(leerItemsIniciales);
  const [isFetching, setIsFetching] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { notify } = useNotifications();

  const persistirItems = (lista: ElementoDeCotizador[]) => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(lista));
    } catch (e) {
      if (import.meta.env.DEV)
        console.warn("No se pudo guardar localStorage cotizador", e);
    }
  };

  const actualizarItems = (
    updater: (prev: ElementoDeCotizador[]) => ElementoDeCotizador[],
  ) => {
    setItems((prev) => {
      const next = updater(prev);
      queueMicrotask(() => persistirItems(next));
      return next;
    });
  };

  // `codigo` ya viene con la URL reducida a su ultimo segmento.
  const agregar = async ({ codigo: trimmed }: { codigo: string }) => {
    // evitar duplicados por código URL
    if (items.some((i) => i.data?.codigo_url === trimmed)) {
      setError("Ya agregado");
      return;
    }
    setIsFetching(true);
    setError(null);
    try {
      // getPaqueteByUrl ya devuelve el paquete, no la respuesta de axios.
      let raw = (await getPaqueteByUrl(trimmed)) as PaqueteDeCotizador | null;
      if (
        raw &&
        typeof raw === "object" &&
        raw.paquete &&
        typeof raw.paquete === "object"
      ) {
        // Si viene envuelto
        raw = { ...(raw.paquete as PaqueteDeCotizador) };
      }
      const normalized: PaqueteDeCotizador = {
        ...raw,
        id:
          raw?.id || raw?._id || raw?.paquete_id || raw?.paqueteId || undefined,
        codigo: raw?.codigo || raw?.codigo_url || raw?.codigoUrl || trimmed,
        codigo_url: raw?.codigo_url || raw?.codigoUrl || raw?.codigo || trimmed,
        codigoUrl: raw?.codigoUrl || raw?.codigo_url || raw?.codigo || trimmed,
      };
      if (!normalized.id) {
        console.warn("[Cotizador] Paquete sin id detectable", normalized);
      }
      actualizarItems((prev) => [
        ...prev,
        { id: Date.now(), data: normalized, addedAt: new Date().toISOString() },
      ]);
      notify.success("Paquete añadido a la lista");
      reset();
    } catch (err) {
      console.error(err);
      const msg = mensajeDeError(
        err,
        "No se encontró el paquete por ese código",
      );
      setError(msg);
      notify.error(msg);
    } finally {
      setIsFetching(false);
    }
  };

  const handleRemove = (id: number) => {
    actualizarItems((prev) => prev.filter((i) => i.id !== id));
  };

  const handleClearAll = () => {
    setItems([]);
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Si el navegador no deja escribir, la lista ya se vacio en memoria.
    }
    notify.info("Lista vaciada");
  };

  const handleCopyField = async (value?: unknown) => {
    try {
      await navigator.clipboard.writeText(aTexto(value));
    } catch (e) {
      console.warn("No se pudo copiar", e);
    }
  };

  const resolveIdFromAdmin = async (
    codigoUrl?: string | null,
  ): Promise<string | number | null> => {
    if (!codigoUrl) return null;
    try {
      const resp = await getPaquetes(1, 20, codigoUrl);
      const cuerpo: unknown = resp.data;
      const list: unknown = esRegistro(cuerpo)
        ? (cuerpo.data ?? cuerpo)
        : cuerpo;
      if (Array.isArray(list)) {
        // buscar coincidencia exacta en cualquier forma del código
        const found = (list as PaqueteDeCotizador[]).find((p) =>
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
    }
  };

  const handleExportSingle = async (
    rawId?: string | number | null,
    codigoRef?: string | null,
    itemId?: number,
  ) => {
    let paqueteId: string | number | undefined = rawId ?? undefined;
    // Resolver silenciosamente si falta ID
    if (!paqueteId && itemId) {
      const target = items.find((i) => i.id === itemId);
      const code =
        target?.data?.codigo_url ||
        target?.data?.codigoUrl ||
        target?.data?.codigo;
      if (code) {
        paqueteId = (await resolveIdFromAdmin(code)) ?? undefined;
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

    const target = items.find((i) => i.id === itemId);
    const data = target?.data ?? {};
    const titulo = data.titulo || codigoRef || paqueteId;
    const fileSlug = slugify(titulo, "cotizacion");

    await notify.operation(
      async () => {
        const resp = await exportToExcel(paqueteId);
        descargarBlob(resp.data, `cotizacion-${fileSlug}.xlsx`);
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

  // Se eliminaron: exportación masiva y generación de CSV para versión simplificada

  return (
    <div className="relative p-4 sm:p-5 lg:p-7">
      {/* Eliminado overlay decorativo para carga inicial */}
      <div className="relative mb-6 space-y-1">
        <h2 className="flex items-center gap-2 text-lg font-extrabold tracking-tight text-accent sm:text-xl">
          <span className="shrink-0 rounded-control bg-accent/10 p-2 text-accent">
            <FiFileText className="h-5 w-5" />
          </span>
          Cotizador de Paquetes
        </h2>
        <p className="text-sm text-muted/90">
          Escribe el código URL del paquete o pega la URL completa y lo
          detectamos.
        </p>
        <p className="text-xs break-all text-muted">
          Ejemplo: https://viadca.app/paquetes/WMYv0 → código: WMYv0
        </p>
      </div>
      <form
        onSubmit={handleSubmit(agregar)}
        className="mb-6 flex flex-col gap-3 sm:flex-row"
      >
        <div className="relative min-w-0 flex-1">
          <FiLink className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-muted" />
          <input
            type="text"
            {...campo("codigo")}
            placeholder="ej: WMYv0 o aventura-en-costa-rica"
            className="w-full rounded-card border border-border-subtle bg-card py-3 pr-3 pl-9 text-base placeholder:text-muted focus:border-accent focus:ring-2 focus:ring-accent/30 sm:text-sm"
          />
        </div>
        <button
          type="submit"
          disabled={isFetching || !escrito}
          className="focus-ring-custom relative inline-flex shrink-0 items-center justify-center gap-2 rounded-card bg-accent-bg px-5 py-3 text-sm font-semibold whitespace-nowrap text-white transition-[transform,background-color] duration-200 hover:-translate-y-0.5 hover:bg-accent-bg-hover disabled:opacity-50"
        >
          <FiSearch className="h-4 w-4 shrink-0" />
          Añadir
        </button>
        {items.length > 0 && (
          <button
            type="button"
            onClick={handleClearAll}
            className="focus-ring-custom inline-flex shrink-0 items-center justify-center gap-2 rounded-card border border-border-subtle bg-divider/60 px-5 py-3 text-sm font-medium whitespace-nowrap text-fg transition-colors hover:bg-divider"
          >
            Limpiar
          </button>
        )}
      </form>
      {error && (
        <div className="mb-4 rounded-control border border-destructive/25 bg-destructive/10 px-3 py-2 text-sm font-medium break-words text-destructive">
          {error}
        </div>
      )}
      {!items.length && (
        <div className="text-sm text-muted italic">
          No hay paquetes listados todavía.
        </div>
      )}
      {items.length > 0 && (
        <div className="overflow-x-auto rounded-card border border-border-subtle bg-card">
          <table className="w-full min-w-[600px] text-sm">
            <thead className="text-fg">
              <tr className="border-b border-border-subtle bg-window">
                <th className="px-4 py-2 text-left font-semibold whitespace-nowrap">
                  Código URL
                </th>
                <th className="px-4 py-2 text-left font-semibold">Título</th>
                <th className="px-4 py-2 text-left font-semibold whitespace-nowrap">
                  Precio
                </th>
                <th className="px-4 py-2 text-left font-semibold whitespace-nowrap">
                  Estado
                </th>
                <th className="hidden px-4 py-2 text-left font-semibold whitespace-nowrap md:table-cell">
                  Favorito
                </th>
                <th className="hidden px-4 py-2 text-left font-semibold whitespace-nowrap md:table-cell">
                  Duración
                </th>
                <th className="px-4 py-2 text-left font-semibold whitespace-nowrap">
                  Acciones
                </th>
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
                    className="border-b border-border-subtle transition-colors last:border-b-0 hover:bg-divider/30"
                  >
                    <td className="px-4 py-2 whitespace-nowrap">
                      {showCodigo ? (
                        <div className="flex items-center gap-2">
                          <Link
                            to={toPackage(showCodigo)}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="focus-ring-custom rounded-control font-medium whitespace-nowrap text-accent hover:underline"
                            title="Abrir paquete en nueva pestaña"
                          >
                            {showCodigo}
                          </Link>
                          <button
                            type="button"
                            onClick={() => handleCopyField(showCodigo)}
                            title="Copiar código"
                            className="focus-ring-custom shrink-0 rounded-control border border-accent/20 bg-accent-bg/10 p-1.5 text-accent hover:bg-accent-bg/20"
                          >
                            <FiLink className="h-4 w-4" />
                          </button>
                        </div>
                      ) : (
                        <span
                          className="text-destructive"
                          title="Código no disponible"
                        >
                          (sin código)
                        </span>
                      )}
                    </td>
                    <td className="max-w-xs min-w-[180px] px-4 py-2">
                      <div className="flex min-w-0 items-center gap-2">
                        {p.primera_imagen && (
                          <OptimizedImage
                            src={getImageUrl(p.primera_imagen)}
                            alt={p.titulo ?? "Imagen del paquete"}
                            width={50}
                            height={38}
                            quality="auto"
                            format="webp"
                            crop="fill"
                            className="h-9 w-10 shrink-0 rounded-control border border-border-subtle object-cover"
                          />
                        )}
                        <button
                          type="button"
                          onClick={() => handleCopyField(p.titulo)}
                          className="focus-ring-custom line-clamp-2 min-w-0 rounded-control text-left break-words hover:underline"
                          title="Copiar título"
                        >
                          {p.titulo}
                        </button>
                      </div>
                    </td>
                    <td className="px-4 py-2 font-semibold whitespace-nowrap text-fg">
                      {formatPrecio(p.precio_total, sanitizeMoneda(p.moneda))}
                    </td>
                    <td className="px-4 py-2 whitespace-nowrap">
                      <span
                        className={cn(
                          "rounded-full border px-2 py-1 text-xs font-medium whitespace-nowrap",
                          p.activo
                            ? "border-success/25 bg-success/10 text-success"
                            : "border-border-subtle bg-divider/70 text-muted",
                        )}
                      >
                        {p.activo ? "Activo" : "Inactivo"}
                      </span>
                    </td>
                    <td className="hidden px-4 py-2 text-center md:table-cell">
                      <span
                        className={cn(
                          "inline-block h-2.5 w-2.5 rounded-full ring-2 ring-white/40",
                          p.favorito ? "bg-warning/10" : "bg-divider",
                        )}
                        title={p.favorito ? "Favorito" : "Normal"}
                      />
                    </td>
                    <td className="hidden px-4 py-2 text-xs whitespace-nowrap text-muted md:table-cell">
                      {p.duracion_dias ? `${p.duracion_dias}d` : "-"}
                    </td>
                    <td className="px-4 py-2 whitespace-nowrap">
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() =>
                            handleExportSingle(showId, showCodigo, item.id)
                          }
                          className="focus-ring-custom inline-flex shrink-0 items-center gap-1.5 rounded-control border border-accent/20 bg-accent-bg/10 px-3 py-2 text-xs font-medium whitespace-nowrap text-accent transition-colors hover:bg-accent-bg/20"
                          title="Cotizar (Excel)"
                        >
                          <FiDownload className="h-4 w-4 shrink-0" />
                          Cotizar
                        </button>
                        <button
                          type="button"
                          onClick={() => handleRemove(item.id)}
                          className="focus-ring-custom shrink-0 rounded-control border border-destructive/20 bg-destructive-bg/10 p-2 text-destructive transition-colors hover:bg-destructive-bg/20"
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
