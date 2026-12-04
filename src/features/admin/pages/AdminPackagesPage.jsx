import {
  useId,
  useState,
  useEffect,
  useRef,
  useDeferredValue,
  useMemo,
} from "react";
import { Link, useLocation } from "react-router-dom";
import { usePaginatedPackages } from "@/features/package/hooks/usePaginatedPackages";
import { useAllMayoristas } from "@/features/admin/hooks/useAllMayoristas";
import {
  FiDownload,
  FiArrowUp,
  FiArrowDown,
  FiSearch,
  FiPlus,
  FiEye,
  FiEdit2,
  FiTrash2,
  FiClock,
  FiMapPin,
  FiFilter,
  FiX,
  FiUsers,
  FiTag,
  FiCalendar,
  FiDollarSign,
  FiActivity,
  FiPackage,
  FiCheckCircle,
  FiRefreshCw,
  FiXCircle,
  FiStar,
  FiHeart,
  FiFileText,
} from "react-icons/fi";
import AdminHeaderCard from "@/features/admin/components/AdminHeaderCard";
import api from "@/shared/api";
import apiClient from "@/shared/api/axiosConfig";
// import { useNotification } from "./AdminLayout";
import { useNotifications } from "@/features/admin/hooks/useNotifications";
import Pagination from "@/shared/components/ui/Pagination";
import OptimizedImage from "@/shared/components/ui/OptimizedImage";
import { getImageUrl } from "@/shared/utils/imageUtils";
import ConfirmDialog from "@/features/admin/components/ConfirmDialog";
import { formatPrecio, sanitizeMoneda } from "@/shared/utils/priceUtils";
import {
  getOperation,
  clearOperation,
} from "@/features/admin/utils/operationBus";
import { ROUTES, toPackage } from "@/app/routes";

const AdminPaquetes = () => {
  const fieldId = useId();
  const location = useLocation();
  const processedLocationKey = useRef(null);
  const {
    paquetes,
    setPaquetes,
    loading,
    error,
    page,
    limit,
    totalPages,
    totalItems,
    goToPage,
    nextPage,
    prevPage,
    setItemsPerPage,
    refetch,
    // búsqueda backend
    setSearch,
    // filtros backend (dinámicos)
    filters,
    setFilters,
  } = usePaginatedPackages();
  const { mayoristas, loading: mayoristasLoading } = useAllMayoristas();
  const [searchTerm, setSearchTerm] = useState("");
  const deferredSearchTerm = useDeferredValue(searchTerm);
  const [filteredPaquetes, setFilteredPaquetes] = useState([]);

  // Estado de ordenamiento para backend
  const [sortConfig, setSortConfig] = useState({
    sortBy: null,
    sortOrder: null,
  });

  const [priceFilter, setPriceFilter] = useState({ min: "", max: "" });
  const [durationFilter, setDurationFilter] = useState("");
  const [mayoristaFilter, setMayoristaFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [tipoProductoFilter, setTipoProductoFilter] = useState("");
  const [favoritoFilter, setFavoritoFilter] = useState(false); // nuevo filtro favoritos
  const [isFiltersOpen, setIsFiltersOpen] = useState(false);
  const [isSortMenuOpen, setIsSortMenuOpen] = useState(false);
  const [confirmDialog, setConfirmDialog] = useState({
    isOpen: false,
    packageId: null,
    packageName: "",
  });

  // Estado para modal de exportación
  const [exportDialog, setExportDialog] = useState({
    isOpen: false,
    packageId: null,
    packageName: "",
  });

  // const { addNotification } = useNotification();
  const { notify } = useNotifications();
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [favoritoLoading, setFavoritoLoading] = useState({}); // estado carga toggle favorito

  // Tipos únicos derivados de mayoristas (para filtro de tipo)
  const tiposUnicos = useMemo(
    () =>
      [...new Set((mayoristas || []).map((m) => m.tipo_producto))].filter(
        Boolean,
      ),
    [mayoristas],
  );

  // Debug: verificar que los mayoristas se cargan
  useEffect(() => {
    console.log("👥 Mayoristas cargados:", mayoristas?.length || 0, mayoristas);
  }, [mayoristas]);

  // Sincronizar búsqueda con backend (consulta global)
  useEffect(() => {
    setSearch(deferredSearchTerm || "");
  }, [deferredSearchTerm, setSearch]);

  // Stats overview para chips y totales
  const [stats, setStats] = useState(null);
  const [statsLoading, setStatsLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    const loadStats = async () => {
      try {
        const resp = await api.packages.getPaquetesStatsOverview();
        const data = resp?.data ?? resp;
        if (mounted) setStats(data);
      } catch (e) {
        if (import.meta.env.DEV)
          console.error("Error cargando stats paquetes:", e);
      } finally {
        if (mounted) setStatsLoading(false);
      }
    };
    loadStats();
    return () => {
      mounted = false;
    };
  }, []);

  // Nuevo: bandera de carga y valores seguros para evitar saltos de layout y LCP tardío
  const isLoading = loading;
  const isStatsOrListLoading = isLoading || statsLoading;

  // Manejar notificaciones al regresar de crear/editar paquetes
  useEffect(() => {
    // Solo procesar si hay un estado de notificación y no se ha procesado esta navegación
    if (
      location.state?.showNotification &&
      location.key !== processedLocationKey.current
    ) {
      const { notificationMessage, notificationType, shouldRefresh } =
        location.state;

      // Marcar esta navegación como procesada
      processedLocationKey.current = location.key;

      // Mostrar notificación
      if (notificationType && typeof notify[notificationType] === "function") {
        notify[notificationType](notificationMessage);
      } else {
        notify.info(notificationMessage);
      }

      // Refrescar la lista si es necesario
      if (shouldRefresh && refetch) {
        refetch();
      }

      // Limpiar el estado después de un breve delay para evitar conflictos
      setTimeout(() => {
        window.history.replaceState({}, document.title);
      }, 100);
    }

    // Manejar operaciones en segundo plano
    if (
      location.state?.backgroundOperation &&
      location.key !== processedLocationKey.current
    ) {
      const { operationType, packageTitle } = location.state;

      // Marcar esta navegación como procesada
      processedLocationKey.current = location.key;

      // Mostrar notificación informativa sobre la operación en segundo plano
      const message =
        operationType === "update"
          ? `La actualización de "${packageTitle}" continúa en segundo plano`
          : `La creación de "${packageTitle}" continúa en segundo plano`;

      notify.info(message);

      // Limpiar el estado después de un breve delay para evitar conflictos
      setTimeout(() => {
        window.history.replaceState({}, document.title);
      }, 100);
    }
  }, [
    location.state?.showNotification,
    location.state?.backgroundOperation,
    location.key,
    notify,
    refetch,
  ]);

  const handleExport = async (paqueteId) => {
    // Abrir modal de exportación en lugar de exportar directamente
    const found = paquetes?.find?.((p) => p.id === paqueteId);
    const packageName = found?.titulo || found?.title || "Paquete";

    setExportDialog({
      isOpen: true,
      packageId: paqueteId,
      packageName: packageName,
    });
  };

  const handleExportExcel = async () => {
    const { packageId } = exportDialog;

    // Local slugify (igual enfoque que en PackageLookupPanel)
    const slugify = (str = "") =>
      String(str)
        .normalize("NFD")
        .replace(/\p{Diacritic}/gu, "")
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-+|-+$/g, "")
        .substring(0, 80) || "paquete";

    const found = paquetes?.find?.((p) => p.id === packageId);
    const rawTitulo = found?.titulo || found?.title || `paquete-${packageId}`;
    const fileSlug = slugify(rawTitulo);

    // Cerrar modal
    setExportDialog({ isOpen: false, packageId: null, packageName: "" });

    await notify.operation(
      async () => {
        const response = await api.packages.exportToExcel(packageId);
        const url = window.URL.createObjectURL(new Blob([response.data]));
        const link = document.createElement("a");
        link.href = url;
        link.setAttribute("download", `${fileSlug}.xlsx`);
        document.body.appendChild(link);
        link.click();
        link.remove();
      },
      {
        loadingMessage: "Generando Excel...",
        successMessage: "Archivo Excel generado.",
        errorMessage: "No ha sido posible exportar el archivo.",
        loadingTitle: "Exportando",
        successTitle: "Exportación lista",
        errorTitle: "Error al exportar",
      },
    );
  };

  const handleExportPDF = async () => {
    const { packageId } = exportDialog;

    const slugify = (str = "") =>
      String(str)
        .normalize("NFD")
        .replace(/\p{Diacritic}/gu, "")
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-+|-+$/g, "")
        .substring(0, 80) || "paquete";

    const found = paquetes?.find?.((p) => p.id === packageId);
    const rawTitulo = found?.titulo || found?.title || `paquete-${packageId}`;
    const fileSlug = slugify(rawTitulo);

    // Cerrar modal
    setExportDialog({ isOpen: false, packageId: null, packageName: "" });

    await notify.operation(
      async () => {
        const response = await apiClient.get(
          `/admin/paquetes/pdf/${packageId}`,
          {
            responseType: "blob",
          },
        );
        const url = window.URL.createObjectURL(new Blob([response.data]));
        const link = document.createElement("a");
        link.href = url;
        link.setAttribute("download", `cotizacion_${fileSlug}.pdf`);
        document.body.appendChild(link);
        link.click();
        link.remove();
        window.URL.revokeObjectURL(url);
      },
      {
        loadingMessage: "Generando PDF...",
        successMessage: "Cotización PDF generada.",
        errorMessage: "No ha sido posible generar el PDF.",
        loadingTitle: "Generando cotización",
        successTitle: "PDF listo",
        errorTitle: "Error al generar PDF",
      },
    );
  };

  const handleRefresh = async () => {
    try {
      setIsRefreshing(true);
      await refetch(true);
      // Notificaciones removidas para el botón de actualizar
    } catch (e) {
      // Silenciar notificaciones en errores de actualización; solo registrar en consola
      console.error("Error al actualizar la lista de paquetes:", e);
    } finally {
      setIsRefreshing(false);
    }
  };

  // Función para manejar el ordenamiento
  const handleSort = (field) => {
    setSortConfig((prev) => {
      // Si es el mismo campo
      if (prev.sortBy === field) {
        // Si está en DESC, quitar el ordenamiento (volver a null)
        if (prev.sortOrder === "DESC") {
          return {
            sortBy: null,
            sortOrder: null,
          };
        }
        // Si está en ASC, cambiar a DESC
        return {
          sortBy: field,
          sortOrder: "DESC",
        };
      }
      // Si es un campo nuevo, ordenar ASC por defecto
      return {
        sortBy: field,
        sortOrder: "ASC",
      };
    });
  };

  // Sincronizar filtros y ordenamiento con backend
  useEffect(() => {
    const backendFilters = {};

    console.log("🔍 Estados de filtros:", {
      statusFilter,
      favoritoFilter,
      mayoristaFilter,
      tipoProductoFilter,
    });

    // Filtro de estado: activo=true o activo=false
    if (statusFilter) {
      backendFilters.activo = statusFilter === "activo";
      console.log("✅ Agregando filtro activo:", backendFilters.activo);
    }

    // Filtro de favoritos: favorito=true
    if (favoritoFilter) {
      backendFilters.favorito = true;
      console.log("✅ Agregando filtro favorito");
    }

    // Filtro de mayorista: mayorista=nombre (el backend usa el nombre, no el ID)
    if (mayoristaFilter) {
      // Buscar el nombre del mayorista por su ID
      const mayorista = mayoristas?.find((m) => m.id === mayoristaFilter);
      if (mayorista?.nombre) {
        backendFilters.mayorista = mayorista.nombre;
        console.log("✅ Agregando filtro mayorista:", mayorista.nombre);
      }
    }

    // Filtro de tipo de producto: tipoProducto=tours/hospedaje/etc
    if (tipoProductoFilter) {
      backendFilters.tipoProducto = tipoProductoFilter;
      console.log("✅ Agregando filtro tipoProducto:", tipoProductoFilter);
    }

    // Agregar ordenamiento solo si está activo
    if (sortConfig.sortBy && sortConfig.sortOrder) {
      backendFilters.sortBy = sortConfig.sortBy;
      backendFilters.sortOrder = sortConfig.sortOrder;
      console.log("🔀 Agregando ordenamiento:", sortConfig);
    } else {
      console.log(
        "🔀 Sin ordenamiento personalizado (usando default del backend)",
      );
    }

    console.log(
      "📊 Filtros finales que se enviarán al backend:",
      backendFilters,
    );
    setFilters(backendFilters);
  }, [
    statusFilter,
    favoritoFilter,
    mayoristaFilter,
    tipoProductoFilter,
    mayoristas,
    sortConfig,
    setFilters,
  ]);

  // Aplicar filtros locales: SOLO precio y ordenamiento
  // Los demás filtros (activo, favorito, mayorista, tipo) los maneja el backend
  useEffect(() => {
    if (paquetes && Array.isArray(paquetes)) {
      let result = [...paquetes];

      // Filtro de precio (local - no soportado aún en backend)
      if (priceFilter.min || priceFilter.max) {
        const minPrice = priceFilter.min ? parseFloat(priceFilter.min) : 0;
        const maxPrice = priceFilter.max
          ? parseFloat(priceFilter.max)
          : Number.MAX_VALUE;

        result = result.filter((p) => {
          const precio = parseFloat(p.precio_total);
          return !isNaN(precio) && precio >= minPrice && precio <= maxPrice;
        });
      }

      // Ordenamiento (local)
      if (sortConfig.key) {
        result.sort((a, b) => {
          let aValue = a[sortConfig.key];
          let bValue = b[sortConfig.key];

          if (sortConfig.key === "precio_total") {
            aValue = parseFloat(aValue) || 0;
            bValue = parseFloat(bValue) || 0;
          }

          if (sortConfig.key === "activo") {
            aValue = aValue ? 1 : 0;
            bValue = bValue ? 1 : 0;
          }

          if (aValue < bValue) {
            return sortConfig.direction === "asc" ? -1 : 1;
          }
          if (aValue > bValue) {
            return sortConfig.direction === "asc" ? 1 : -1;
          }
          return 0;
        });
      }

      setFilteredPaquetes(result);
    } else {
      setFilteredPaquetes([]);
    }
  }, [paquetes, sortConfig, priceFilter]);

  const requestSort = (key) => {
    let direction = "asc";
    if (sortConfig.key === key && sortConfig.direction === "asc") {
      direction = "desc";
    }
    setSortConfig({ key, direction });
    setIsSortMenuOpen(false);
  };

  const handleDelete = (id, packageName) => {
    setConfirmDialog({
      isOpen: true,
      packageId: id,
      packageName: packageName,
    });
  };

  const confirmDelete = async () => {
    try {
      await notify.operation(
        async () => {
          await api.packages.deletePaquete(confirmDialog.packageId);
          setPaquetes((prevPaquetes) =>
            Array.isArray(prevPaquetes)
              ? prevPaquetes.filter((p) => p.id !== confirmDialog.packageId)
              : [],
          );
        },
        {
          loadingMessage: "Moviendo paquete a la papelera...",
          successMessage:
            "Paquete movido a la papelera. Puedes restaurarlo desde la sección de papelera.",
          errorMessage:
            "No se pudo mover el paquete a la papelera. Inténtalo de nuevo.",
          loadingTitle: "Eliminando paquete",
          successTitle: "Paquete eliminado",
          errorTitle: "Error al eliminar",
        },
      );
      closeConfirmDialog();
    } catch (err) {
      // La notificación de error ya fue mostrada por notify.operation
      console.error("Error al eliminar el paquete:", err);
    }
  };

  const closeConfirmDialog = () => {
    setConfirmDialog({
      isOpen: false,
      packageId: null,
      packageName: "",
    });
  };

  const clearFilters = () => {
    // Limpiar filtros locales (UI)
    setPriceFilter({ min: "", max: "" });
    setDurationFilter("");
    setMayoristaFilter("");
    setStatusFilter("");
    setTipoProductoFilter("");
    setFavoritoFilter(false);
    setSearchTerm("");
    setSearch("");
    // Nota: setFilters({}) se llamará automáticamente por el useEffect de sincronización
  };

  // Efecto para manejar operaciones pendientes de creación/edición iniciadas en NewPackagePage
  useEffect(() => {
    // Procesar operaciones pendientes de creación/edición iniciadas en NewPackagePage
    if (
      location.state?.pendingOperation &&
      location.key !== processedLocationKey.current
    ) {
      const { operationType, packageTitle, opKey } = location.state;
      processedLocationKey.current = location.key;

      const loadingId = notify.loading(
        operationType === "update"
          ? `Actualizando "${packageTitle}"...`
          : `Creando "${packageTitle}"...`,
        {
          title:
            operationType === "update"
              ? "Actualizando paquete"
              : "Creando paquete",
          persistent: true,
        },
      );

      const doneSuccess = () =>
        notify.updateLoadingNotification(
          loadingId,
          "success",
          operationType === "update"
            ? `"${packageTitle}" actualizado exitosamente`
            : `"${packageTitle}" creado exitosamente`,
          {
            title:
              operationType === "update"
                ? "Paquete actualizado"
                : "Paquete creado",
            duration: 5000,
          },
        );

      const doneError = (err) =>
        notify.updateLoadingNotification(
          loadingId,
          "error",
          `Error: ${err?.response?.data?.message || err?.message || "Ocurrió un error"}`,
          {
            title:
              operationType === "update"
                ? "Error al actualizar"
                : "Error al crear",
            duration: 5000,
          },
        );

      const promise = opKey ? getOperation(opKey) : null;
      if (promise && typeof promise.then === "function") {
        promise
          .then(async () => {
            await refetch(true);
            doneSuccess();
          })
          .catch((err) => {
            doneError(err);
          })
          .finally(() => {
            if (opKey) clearOperation(opKey);
          });
      } else {
        // Fallback: polling
        const start = Date.now();
        const MAX_WAIT = 20000;
        const INTERVAL = 1500;
        const poll = async () => {
          try {
            await refetch(true);
            doneSuccess();
          } catch (err) {
            if (Date.now() - start < MAX_WAIT) {
              setTimeout(poll, INTERVAL);
            } else {
              doneError(err);
            }
          }
        };
        poll();
      }

      setTimeout(() => {
        window.history.replaceState({}, document.title);
      }, 100);
    }
  }, [location.state?.pendingOperation, location.key, notify, refetch]);

  const toggleFavorito = async (paquete) => {
    const id = paquete.id;
    const nuevoValor = !paquete.favorito;
    setFavoritoLoading((m) => ({ ...m, [id]: true }));
    // Optimista
    setPaquetes((prev) =>
      Array.isArray(prev)
        ? prev.map((p) => (p.id === id ? { ...p, favorito: nuevoValor } : p))
        : prev,
    );
    try {
      await api.packages.toggleFavorito(id, nuevoValor);
    } catch (e) {
      // Revertir
      setPaquetes((prev) =>
        Array.isArray(prev)
          ? prev.map((p) => (p.id === id ? { ...p, favorito: !nuevoValor } : p))
          : prev,
      );
      notify.error(
        `No se pudo ${nuevoValor ? "marcar" : "desmarcar"} como favorito`,
      );
    } finally {
      setFavoritoLoading((m) => ({ ...m, [id]: false }));
    }
  };

  if (error) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-window p-4">
        <div className="max-w-md rounded-card bg-destructive/10 p-6 text-center">
          <div className="mb-3 text-5xl text-destructive">⚠️</div>
          <h2 className="mb-2 text-xl font-bold text-destructive">
            Error al cargar los paquetes
          </h2>
          <p className="mb-4 text-destructive">{error}</p>
          <button
            className="transform rounded-control bg-destructive-bg px-4 py-2 font-medium text-white transition hover:-translate-y-0.5 hover:bg-destructive-bg"
            onClick={() => window.location.reload()}
          >
            Intentar de nuevo
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-window p-2 sm:p-4 lg:p-6">
      <div className="mx-auto max-w-7xl">
        <AdminHeaderCard
          title="Gestión de Paquetes"
          loading={isStatsOrListLoading}
          description={
            !isStatsOrListLoading &&
            "Administra todos tus paquetes turísticos en un solo lugar"
          }
          actions={
            <>
              <button
                type="button"
                onClick={handleRefresh}
                disabled={isRefreshing || isLoading}
                className={`group relative flex items-center justify-center gap-2 rounded-card px-4 py-3 text-sm font-semibold whitespace-nowrap transition-all sm:text-base ${
                  isRefreshing || isLoading
                    ? "border border-border-subtle bg-divider text-muted"
                    : "border border-white/60 bg-white/70 text-fg hover:bg-white/90 hover:shadow"
                }`}
                aria-label="Actualizar lista de paquetes"
                title="Actualizar"
              >
                <FiRefreshCw
                  className={`h-4 w-4 sm:h-5 sm:w-5 ${isRefreshing ? "animate-spin" : "transition-transform duration-700 group-hover:rotate-180"}`}
                />
                <span>Actualizar</span>
              </button>
              <Link
                to={ROUTES.adminPackageNew}
                className="group relative flex transform items-center justify-center gap-2 rounded-card bg-accent-bg px-5 py-3 text-sm font-semibold whitespace-nowrap text-white transition-all duration-400 ease-out hover:-translate-y-0.5 hover:from-blue-600 hover:via-indigo-500 hover:to-purple-600 sm:text-base"
              >
                <FiPlus className="h-4 w-4 sm:h-5 sm:w-5" />
                <span>Nuevo Paquete</span>
              </Link>
            </>
          }
        />

        <div className="mb-4 rounded-card border border-white/40 bg-gradient-to-br from-white/95 via-purple-50/30 to-blue-50/30 p-3 backdrop-blur-sm sm:mb-6 sm:rounded-card sm:p-4 lg:p-6">
          <div className="space-y-3 sm:space-y-4">
            {/* Barra de búsqueda */}
            <div className="relative">
              <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3 sm:pl-4">
                <FiSearch className="text-base text-accent sm:text-lg" />
              </div>
              <input
                type="text"
                placeholder="Buscar por título, precio o destino..."
                className="duración-200 bg-accent/10/50 w-full rounded-control border border-accent/25 py-3 pr-3 pl-10 text-sm font-medium transition-all focus:border-accent focus:ring-2 focus:ring-accent/30 sm:rounded-card sm:py-4 sm:pr-4 sm:pl-12"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>

            {/* Controles y estadísticas - Simplificado para móvil */}
            <div className="flex flex-col gap-3 sm:gap-4">
              {/* Botones de control - Solo en móvil */}
              <div className="grid grid-cols-1 gap-2 lg:hidden">
                <button
                  onClick={() => setIsFiltersOpen(!isFiltersOpen)}
                  className={`flex items-center justify-center gap-2 rounded-control px-3 py-3 text-xs font-medium transition ${
                    isFiltersOpen
                      ? "border border-accent/25 bg-accent/10 text-accent"
                      : "bg-divider text-fg hover:bg-divider"
                  }`}
                  disabled={isLoading}
                >
                  <FiFilter className="h-4 w-4" />
                  <span>Filtros</span>
                </button>
              </div>

              {/* Estadísticas - Solo en móvil, mejoradas */}
              <div className="grid grid-cols-2 gap-3 lg:hidden">
                <div
                  className="rounded-card bg-accent-bg p-3 text-white"
                  aria-label="Paquetes (totales)"
                >
                  <div className="flex items-center gap-2">
                    <FiPackage className="h-4 w-4 opacity-95" />
                    <span className="text-xs font-medium">Paquetes</span>
                  </div>
                  {isStatsOrListLoading ? (
                    <div className="mt-1 h-6 w-10 animate-pulse rounded-control bg-white/40" />
                  ) : (
                    <div className="mt-1 text-2xl leading-none font-extrabold">
                      {(stats?.total ?? stats?.paquetes) || 0}
                    </div>
                  )}
                </div>

                <div
                  className="rounded-card bg-success-bg p-3 text-white"
                  aria-label="Activos"
                >
                  <div className="flex items-center gap-2">
                    <FiCheckCircle className="h-4 w-4 opacity-95" />
                    <span className="text-xs font-medium">Activos</span>
                  </div>
                  {isStatsOrListLoading ? (
                    <div className="mt-1 h-6 w-10 animate-pulse rounded-control bg-white/40" />
                  ) : (
                    <div className="mt-1 text-2xl leading-none font-extrabold">
                      {stats?.activos ?? 0}
                    </div>
                  )}
                </div>

                <div className="hidden gap-3 md:flex">
                  <div className="flex items-center gap-2 rounded-card bg-accent-bg px-4 py-2.5 text-sm font-medium text-white">
                    <div className="h-2 w-2 rounded-full bg-card"></div>
                    {isStatsOrListLoading ? (
                      <div className="h-4 w-6 animate-pulse rounded-control bg-white/40" />
                    ) : (
                      <span className="font-bold">
                        {(stats?.total ?? stats?.paquetes) || 0}
                      </span>
                    )}
                    <span>paquetes</span>
                  </div>

                  <div className="flex items-center gap-2 rounded-card bg-success-bg px-4 py-2.5 text-sm font-medium text-white">
                    <div className="h-2 w-2 animate-pulse rounded-full bg-card"></div>
                    {isStatsOrListLoading ? (
                      <div className="h-4 w-6 animate-pulse rounded-control bg-white/40" />
                    ) : (
                      <span className="font-bold">{stats?.activos ?? 0}</span>
                    )}
                    <span>activos</span>
                  </div>

                  {/* Tarjeta de "inactivos" actualizada (ahora en rojo) */}
                  <div className="flex items-center gap-2 rounded-card bg-destructive-bg px-4 py-2.5 text-sm font-medium text-white">
                    <FiXCircle className="h-4 w-4" />
                    {isStatsOrListLoading ? (
                      <div className="h-4 w-8 animate-pulse rounded-control bg-white/40" />
                    ) : (
                      <span className="font-bold">
                        {typeof stats?.inactivos === "number"
                          ? stats.inactivos
                          : Array.isArray(paquetes)
                            ? paquetes.filter((p) => !p?.activo).length
                            : 0}
                      </span>
                    )}
                    <span>inactivos</span>
                  </div>
                </div>
              </div>

              {/* Estadísticas para desktop - en misma fila que controles */}
              <div className="hidden lg:flex lg:items-center lg:justify-between">
                <div className="grid grid-cols-2 gap-2">
                  <button
                    onClick={() => setIsFiltersOpen(!isFiltersOpen)}
                    className={`flex items-center justify-center gap-2 rounded-card px-4 py-3 text-sm font-medium transition ${
                      isFiltersOpen
                        ? "border border-accent/25 bg-accent/10 text-accent"
                        : "bg-divider text-fg hover:bg-divider"
                    }`}
                    disabled={isLoading}
                  >
                    <FiFilter className="h-4 w-4" />
                    <span>Filtros avanzados</span>
                  </button>

                  <button
                    onClick={() => setIsSortMenuOpen(!isSortMenuOpen)}
                    className={`flex items-center justify-center gap-2 rounded-card px-4 py-3 text-sm font-medium transition ${
                      isSortMenuOpen
                        ? "border border-accent/25 bg-accent/10 text-accent"
                        : "bg-divider text-fg hover:bg-divider"
                    }`}
                    disabled={isLoading}
                  >
                    {sortConfig.direction === "asc" ? (
                      <FiArrowUp className="h-4 w-4" />
                    ) : (
                      <FiArrowDown className="h-4 w-4" />
                    )}
                    <span>Ordenar</span>
                  </button>
                </div>

                <div className="flex gap-3">
                  <div className="flex items-center gap-2 rounded-card bg-accent-bg px-4 py-2.5 text-sm font-medium text-white">
                    <div className="h-2 w-2 rounded-full bg-card"></div>
                    {isStatsOrListLoading ? (
                      <div className="h-4 w-6 animate-pulse rounded-control bg-white/40" />
                    ) : (
                      <span className="font-bold">
                        {(stats?.total ?? stats?.paquetes) || 0}
                      </span>
                    )}
                    <span>paquetes</span>
                  </div>

                  <div className="flex items-center gap-2 rounded-card bg-success-bg px-4 py-2.5 text-sm font-medium text-white">
                    <div className="h-2 w-2 animate-pulse rounded-full bg-card"></div>
                    {isStatsOrListLoading ? (
                      <div className="h-4 w-6 animate-pulse rounded-control bg-white/40" />
                    ) : (
                      <span className="font-bold">{stats?.activos ?? 0}</span>
                    )}
                    <span>activos</span>
                  </div>

                  {/* Tarjeta de "inactivos" actualizada (ahora en rojo) */}
                  <div className="flex items-center gap-2 rounded-card bg-destructive-bg px-4 py-2.5 text-sm font-medium text-white">
                    <FiXCircle className="h-4 w-4" />
                    {isStatsOrListLoading ? (
                      <div className="h-4 w-8 animate-pulse rounded-control bg-white/40" />
                    ) : (
                      <span className="font-bold">
                        {typeof stats?.inactivos === "number"
                          ? stats.inactivos
                          : Array.isArray(paquetes)
                            ? paquetes.filter((p) => !p?.activo).length
                            : 0}
                      </span>
                    )}
                    <span>inactivos</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Menú de ordenamiento ahora anidado dentro del contenedor principal */}
          {isSortMenuOpen && (
            <div className="mt-3 rounded-control bg-window p-3 sm:mt-4 sm:rounded-card sm:p-4">
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-4">
                <button
                  className={`flex items-center justify-center gap-2 rounded-control px-3 py-2.5 text-sm font-medium transition ${
                    sortConfig.key === "titulo"
                      ? "bg-accent/10 text-accent"
                      : "bg-card text-fg hover:bg-divider"
                  }`}
                  onClick={() => requestSort("titulo")}
                >
                  <span>Título</span>
                  {sortConfig.key === "titulo" &&
                    (sortConfig.direction === "asc" ? (
                      <FiArrowUp className="h-3 w-3" />
                    ) : (
                      <FiArrowDown className="h-3 w-3" />
                    ))}
                </button>
                <button
                  className={`flex items-center justify-center gap-2 rounded-control px-3 py-2.5 text-sm font-medium transition ${
                    sortConfig.key === "precio_total"
                      ? "bg-accent/10 text-accent"
                      : "bg-card text-fg hover:bg-divider"
                  }`}
                  onClick={() => requestSort("precio_total")}
                >
                  <span>Precio</span>
                  {sortConfig.key === "precio_total" &&
                    (sortConfig.direction === "asc" ? (
                      <FiArrowUp className="h-3 w-3" />
                    ) : (
                      <FiArrowDown className="h-3 w-3" />
                    ))}
                </button>
                <button
                  className={`flex items-center justify-center gap-2 rounded-control px-3 py-2.5 text-sm font-medium transition ${
                    sortConfig.key === "fecha_inicio"
                      ? "bg-accent/10 text-accent"
                      : "bg-card text-fg hover:bg-divider"
                  }`}
                  onClick={() => requestSort("fecha_inicio")}
                >
                  <span>Fecha inicio</span>
                  {sortConfig.key === "fecha_inicio" &&
                    (sortConfig.direction === "asc" ? (
                      <FiArrowUp className="h-3 w-3" />
                    ) : (
                      <FiArrowDown className="h-3 w-3" />
                    ))}
                </button>
                <button
                  className={`flex items-center justify-center gap-2 rounded-control px-3 py-2.5 text-sm font-medium transition ${
                    sortConfig.key === "activo"
                      ? "bg-accent/10 text-accent"
                      : "bg-card text-fg hover:bg-divider"
                  }`}
                  onClick={() => requestSort("activo")}
                >
                  <span>Estado</span>
                  {sortConfig.key === "activo" &&
                    (sortConfig.direction === "asc" ? (
                      <FiArrowUp className="h-3 w-3" />
                    ) : (
                      <FiArrowDown className="h-3 w-3" />
                    ))}
                </button>
              </div>
            </div>
          )}

          {/* Filtros avanzados ahora anidados dentro del contenedor principal */}
          {isFiltersOpen && (
            <div className="mt-3 rounded-control bg-gradient-to-br from-white via-purple-50/40 to-blue-50/40 p-3 sm:mt-4 sm:rounded-card sm:p-4 lg:rounded-card lg:p-6">
              <div className="mb-3 flex items-center justify-between sm:mb-4 lg:mb-6">
                <h3 className="text-sm font-semibold text-fg sm:text-base lg:text-xl">
                  Filtros avanzados
                </h3>
                <button
                  onClick={() => setIsFiltersOpen(false)}
                  className="rounded-full p-2 transition hover:bg-divider"
                >
                  <FiX className="h-4 w-4 text-muted sm:h-5 sm:w-5" />
                </button>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:gap-5 lg:grid-cols-2 lg:gap-6 xl:grid-cols-4">
                {/* Rango de precios */}
                <div>
                  <label
                    htmlFor={`${fieldId}-campo1`}
                    className="mb-2 block text-sm font-medium text-fg lg:mb-3"
                  >
                    <FiDollarSign className="mr-1 inline h-4 w-4" /> Rango de
                    precios
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      id={`${fieldId}-campo1`}
                      type="number"
                      inputMode="decimal"
                      min="0"
                      placeholder="Mínimo"
                      value={priceFilter.min}
                      onChange={(e) =>
                        setPriceFilter((p) => ({ ...p, min: e.target.value }))
                      }
                      className="w-full rounded-control border border-border-subtle px-3 py-2.5 text-sm focus:border-transparent focus:ring-2 focus:ring-accent/30 lg:rounded-card lg:py-3 lg:text-base"
                    />
                    <input
                      type="number"
                      inputMode="decimal"
                      min="0"
                      placeholder="Máximo"
                      value={priceFilter.max}
                      onChange={(e) =>
                        setPriceFilter((p) => ({ ...p, max: e.target.value }))
                      }
                      className="w-full rounded-control border border-border-subtle px-3 py-2.5 text-sm focus:border-transparent focus:ring-2 focus:ring-accent/30 lg:rounded-card lg:py-3 lg:text-base"
                    />
                  </div>
                </div>

                {/* Mayorista */}
                <div>
                  <label
                    htmlFor={`${fieldId}-campo2`}
                    className="mb-2 block text-sm font-medium text-fg lg:mb-3"
                  >
                    <FiUsers className="mr-1 inline h-4 w-4" /> Mayorista
                  </label>
                  <select
                    id={`${fieldId}-campo2`}
                    value={mayoristaFilter}
                    onChange={(e) => setMayoristaFilter(e.target.value)}
                    className="w-full rounded-control border border-border-subtle px-3 py-2.5 text-sm focus:border-transparent focus:ring-2 focus:ring-accent/30 lg:rounded-card lg:py-3 lg:text-base"
                    disabled={mayoristasLoading}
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
                <div>
                  <label
                    htmlFor={`${fieldId}-campo3`}
                    className="mb-2 block text-sm font-medium text-fg lg:mb-3"
                  >
                    <FiTag className="mr-1 inline h-4 w-4" /> Tipo de producto
                  </label>
                  <select
                    id={`${fieldId}-campo3`}
                    value={tipoProductoFilter}
                    onChange={(e) => setTipoProductoFilter(e.target.value)}
                    className="w-full rounded-control border border-border-subtle px-3 py-2.5 text-sm focus:border-transparent focus:ring-2 focus:ring-accent/30 lg:rounded-card lg:py-3 lg:text-base"
                  >
                    <option value="">Todos los tipos</option>
                    {tiposUnicos.map((tipo) => (
                      <option key={tipo} value={tipo}>
                        {tipo}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Estado del paquete */}
                <div>
                  <label
                    htmlFor={`${fieldId}-campo4`}
                    className="mb-2 block text-sm font-medium text-fg lg:mb-3"
                  >
                    <FiActivity className="mr-1 inline h-4 w-4" /> Estado del
                    paquete
                  </label>
                  <select
                    id={`${fieldId}-campo4`}
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                    className="w-full rounded-control border border-border-subtle px-3 py-2.5 text-sm focus:border-transparent focus:ring-2 focus:ring-accent/30 lg:rounded-card lg:py-3 lg:text-base"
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
                  <span className="font-semibold text-accent">
                    {filteredPaquetes.length}
                  </span>
                  <span>
                    {" "}
                    paquete{filteredPaquetes.length !== 1 ? "s" : ""} encontrado
                    {filteredPaquetes.length !== 1 ? "s" : ""}
                  </span>
                  <span className="ml-2 text-muted">
                    de {Array.isArray(paquetes) ? paquetes.length : 0} total
                  </span>
                </div>
                <div className="order-1 flex w-full gap-3 lg:order-2 lg:w-auto lg:gap-4">
                  <button
                    onClick={clearFilters}
                    className="flex-1 rounded-control border border-border-subtle bg-window px-4 py-2.5 text-sm font-medium text-fg transition-all duration-200 hover:from-gray-200 hover:to-gray-300 lg:flex-none lg:rounded-card lg:px-6 lg:py-3 lg:text-base"
                  >
                    Limpiar todo
                  </button>
                  <button
                    onClick={() => setIsFiltersOpen(false)}
                    className="flex flex-1 items-center justify-center gap-2 rounded-control bg-accent-bg px-4 py-2.5 text-sm font-medium text-white transition-all duration-200 hover:from-blue-700 hover:to-indigo-800 lg:flex-none lg:rounded-card lg:px-6 lg:py-3 lg:text-base"
                  >
                    <FiFilter className="h-4 w-4" />
                    Aplicar filtros
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Filtros Rápidos - sección separada, consistente con otras páginas */}
        <section
          className="mb-4 rounded-card border border-border-subtle bg-gradient-to-r from-white via-gray-50 to-white p-3 sm:mb-6 sm:rounded-card sm:p-4 lg:p-5"
          aria-labelledby="filtros-rapidos-paquetes"
        >
          <div className="space-y-3 sm:space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 sm:gap-3">
              <div className="flex items-center gap-2 sm:gap-3">
                <div className="h-4 w-1 rounded-full bg-accent-bg sm:h-6"></div>
                <h2
                  id="filtros-rapidos-paquetes"
                  className="text-xs font-semibold text-fg sm:text-sm"
                >
                  Filtros Rápidos
                </h2>
              </div>
            </div>

            {/* Botones de Ordenamiento */}
            <div className="border-t border-border-subtle pt-3">
              <div className="mb-2 flex items-center gap-2">
                <FiArrowUp className="h-4 w-4 text-muted" />
                <span className="text-xs font-semibold text-muted">
                  Ordenar por:
                </span>
              </div>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                <button
                  onClick={() => handleSort("titulo")}
                  className={`flex items-center justify-center gap-2 rounded-control px-3 py-2.5 text-sm font-medium transition ${
                    sortConfig.sortBy === "titulo"
                      ? "bg-accent/10 text-accent"
                      : "border border-border-subtle bg-card text-fg hover:bg-divider"
                  }`}
                >
                  <span>Título</span>
                  {sortConfig.sortBy === "titulo" && (
                    <svg
                      stroke="currentColor"
                      fill="none"
                      strokeWidth="2"
                      viewBox="0 0 24 24"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className={`h-3 w-3 transition-transform ${
                        sortConfig.sortOrder === "DESC" ? "rotate-180" : ""
                      }`}
                      height="1em"
                      width="1em"
                      xmlns="http://www.w3.org/2000/svg"
                    >
                      <line x1="12" y1="19" x2="12" y2="5"></line>
                      <polyline points="5 12 12 5 19 12"></polyline>
                    </svg>
                  )}
                </button>
                <button
                  onClick={() => handleSort("precio_total")}
                  className={`flex items-center justify-center gap-2 rounded-control px-3 py-2.5 text-sm font-medium transition ${
                    sortConfig.sortBy === "precio_total"
                      ? "bg-accent/10 text-accent"
                      : "border border-border-subtle bg-card text-fg hover:bg-divider"
                  }`}
                >
                  <span>Precio</span>
                  {sortConfig.sortBy === "precio_total" && (
                    <svg
                      stroke="currentColor"
                      fill="none"
                      strokeWidth="2"
                      viewBox="0 0 24 24"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className={`h-3 w-3 transition-transform ${
                        sortConfig.sortOrder === "DESC" ? "rotate-180" : ""
                      }`}
                      height="1em"
                      width="1em"
                      xmlns="http://www.w3.org/2000/svg"
                    >
                      <line x1="12" y1="19" x2="12" y2="5"></line>
                      <polyline points="5 12 12 5 19 12"></polyline>
                    </svg>
                  )}
                </button>
                <button
                  onClick={() => handleSort("fecha_inicio")}
                  className={`flex items-center justify-center gap-2 rounded-control px-3 py-2.5 text-sm font-medium transition ${
                    sortConfig.sortBy === "fecha_inicio"
                      ? "bg-accent/10 text-accent"
                      : "border border-border-subtle bg-card text-fg hover:bg-divider"
                  }`}
                >
                  <span>Fecha inicio</span>
                  {sortConfig.sortBy === "fecha_inicio" && (
                    <svg
                      stroke="currentColor"
                      fill="none"
                      strokeWidth="2"
                      viewBox="0 0 24 24"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className={`h-3 w-3 transition-transform ${
                        sortConfig.sortOrder === "DESC" ? "rotate-180" : ""
                      }`}
                      height="1em"
                      width="1em"
                      xmlns="http://www.w3.org/2000/svg"
                    >
                      <line x1="12" y1="19" x2="12" y2="5"></line>
                      <polyline points="5 12 12 5 19 12"></polyline>
                    </svg>
                  )}
                </button>
                <button
                  onClick={() => handleSort("activo")}
                  className={`flex items-center justify-center gap-2 rounded-control px-3 py-2.5 text-sm font-medium transition ${
                    sortConfig.sortBy === "activo"
                      ? "bg-accent/10 text-accent"
                      : "border border-border-subtle bg-card text-fg hover:bg-divider"
                  }`}
                >
                  <span>Estado</span>
                  {sortConfig.sortBy === "activo" && (
                    <svg
                      stroke="currentColor"
                      fill="none"
                      strokeWidth="2"
                      viewBox="0 0 24 24"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className={`h-3 w-3 transition-transform ${
                        sortConfig.sortOrder === "DESC" ? "rotate-180" : ""
                      }`}
                      height="1em"
                      width="1em"
                      xmlns="http://www.w3.org/2000/svg"
                    >
                      <line x1="12" y1="19" x2="12" y2="5"></line>
                      <polyline points="5 12 12 5 19 12"></polyline>
                    </svg>
                  )}
                </button>
              </div>
            </div>

            {/* Grupo principal: Todos / Activos / Inactivos */}
            <div
              className="flex flex-col flex-wrap gap-2 sm:flex-row sm:gap-3"
              role="group"
              aria-labelledby="filtros-rapidos-paquetes"
            >
              <button
                onClick={() => {
                  setMayoristaFilter("");
                  setTipoProductoFilter("");
                  setStatusFilter("");
                  setFavoritoFilter(false);
                  setIsFiltersOpen(false);
                }}
                aria-pressed={
                  !mayoristaFilter &&
                  !tipoProductoFilter &&
                  !statusFilter &&
                  !favoritoFilter
                }
                aria-label="Mostrar todos los paquetes"
                className={`rounded-control px-3 py-2 text-xs font-medium transition-all duration-200 sm:rounded-card sm:px-4 sm:py-2.5 sm:text-sm ${
                  !mayoristaFilter &&
                  !tipoProductoFilter &&
                  !statusFilter &&
                  !favoritoFilter
                    ? "bg-accent-bg text-white"
                    : "border border-border-subtle bg-card text-muted hover:border-accent/25 hover:bg-accent/10 hover:text-accent"
                }`}
              >
                <div className="flex items-center justify-center gap-2">
                  <FiSearch className="h-3 w-3 sm:h-4 sm:w-4" />
                  <span className="hidden sm:inline">Todos los Paquetes</span>
                  <span className="sm:hidden">Todos</span>
                </div>
              </button>

              <button
                onClick={() => {
                  setStatusFilter("activo");
                  setFavoritoFilter(false);
                  setIsFiltersOpen(false);
                }}
                aria-pressed={statusFilter === "activo"}
                aria-label="Paquetes activos"
                className={`rounded-control px-3 py-2 text-xs font-medium transition-all duration-200 sm:rounded-card sm:px-4 sm:py-2.5 sm:text-sm ${
                  statusFilter === "activo"
                    ? "bg-success-bg text-white"
                    : "border border-border-subtle bg-card text-muted hover:border-success/25 hover:bg-success/10 hover:text-success"
                }`}
              >
                <div className="flex items-center justify-center gap-2">
                  <div
                    className={`h-2 w-2 rounded-full ${statusFilter === "activo" ? "bg-card" : "bg-success-bg"}`}
                  ></div>
                  <span className="hidden sm:inline">Paquetes Activos</span>
                  <span className="sm:hidden">Activos</span>
                </div>
              </button>

              <button
                onClick={() => {
                  setStatusFilter("inactivo");
                  setFavoritoFilter(false);
                  setIsFiltersOpen(false);
                }}
                aria-pressed={statusFilter === "inactivo"}
                aria-label="Paquetes inactivos"
                className={`rounded-control px-3 py-2 text-xs font-medium transition-all duration-200 sm:rounded-card sm:px-4 sm:py-2.5 sm:text-sm ${
                  statusFilter === "inactivo"
                    ? "bg-destructive-bg text-white"
                    : "border border-border-subtle bg-card text-muted hover:border-destructive/25 hover:bg-destructive/10 hover:text-destructive"
                }`}
              >
                <div className="flex items-center justify-center gap-2">
                  <div
                    className={`h-2 w-2 rounded-full ${statusFilter === "inactivo" ? "bg-card" : "bg-destructive-bg"}`}
                  ></div>
                  <span className="hidden sm:inline">Paquetes Inactivos</span>
                  <span className="sm:hidden">Inactivos</span>
                </div>
              </button>

              {/* Nuevo: botón de Favoritos */}
              <button
                onClick={() => {
                  setFavoritoFilter(!favoritoFilter);
                  setIsFiltersOpen(false);
                }}
                aria-pressed={favoritoFilter}
                aria-label="Paquetes favoritos"
                className={`rounded-control px-3 py-2 text-xs font-medium transition-all duration-200 sm:rounded-card sm:px-4 sm:py-2.5 sm:text-sm ${
                  favoritoFilter
                    ? "bg-warning/10 text-warning"
                    : "border border-border-subtle bg-card text-muted hover:border-warning/25 hover:bg-warning/10 hover:text-warning"
                }`}
              >
                <div className="flex items-center justify-center gap-1.5">
                  <FiStar
                    className={`h-3.5 w-3.5 ${
                      favoritoFilter ? "fill-yellow-900" : ""
                    }`}
                  />
                  <span className="hidden sm:inline">Favoritos</span>
                  <span className="sm:hidden">Favs</span>
                </div>
              </button>
            </div>

            {/* Chips por Mayorista */}
            {Array.isArray(mayoristas) && mayoristas.length > 0 && (
              <div className="space-y-2 sm:space-y-3">
                <div className="flex items-center gap-2">
                  <FiUsers className="h-3 w-3 text-accent sm:h-4 sm:w-4" />
                  <span className="text-xs font-medium text-fg sm:text-sm">
                    Filtrar por Mayorista:
                  </span>
                </div>

                {/* Móvil: primeros 3 */}
                <div className="grid grid-cols-2 gap-2 lg:hidden">
                  {mayoristas.slice(0, 3).map((m) => (
                    <button
                      key={m.id}
                      onClick={() => {
                        setMayoristaFilter(m.id);
                        setIsFiltersOpen(false);
                      }}
                      title={m.nombre}
                      className={`truncate rounded-control px-2 py-1.5 text-xs font-medium transition-all duration-200 ${
                        mayoristaFilter === m.id
                          ? "bg-accent-bg text-white"
                          : "border border-border-subtle bg-card text-muted hover:border-accent/25 hover:bg-accent/10 hover:text-accent"
                      }`}
                    >
                      {m.nombre.length > 12
                        ? `${m.nombre.substring(0, 12)}...`
                        : m.nombre}
                    </button>
                  ))}
                  {mayoristas.length > 3 && (
                    <button
                      onClick={() => setIsFiltersOpen(true)}
                      className="col-span-2 rounded-control border border-border-subtle bg-window px-2 py-1.5 text-xs font-medium text-fg transition-all duration-200 hover:from-gray-200 hover:to-gray-300"
                    >
                      +{mayoristas.length - 3} más
                    </button>
                  )}
                </div>

                {/* Desktop: todos */}
                <div className="hidden lg:grid lg:grid-cols-4 lg:gap-3">
                  {mayoristas.map((m) => (
                    <button
                      key={m.id}
                      onClick={() => {
                        setMayoristaFilter(m.id);
                        setIsFiltersOpen(false);
                      }}
                      title={`${m.nombre} - ${m.clave}`}
                      className={`flex items-center gap-2 rounded-card px-4 py-3 text-sm font-medium transition-all duration-200 ${
                        mayoristaFilter === m.id
                          ? "scale-105 transform bg-accent-bg text-white"
                          : "border border-border-subtle bg-card text-muted hover:border-accent/25 hover:bg-accent/10 hover:text-accent"
                      }`}
                    >
                      <div
                        className={`h-2 w-2 rounded-full ${mayoristaFilter === m.id ? "bg-card" : "bg-accent-bg"}`}
                      ></div>
                      <span className="truncate">{m.nombre}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Limpiar filtros si hay alguno aplicado */}
            {(searchTerm ||
              priceFilter.min ||
              priceFilter.max ||
              mayoristaFilter ||
              statusFilter ||
              tipoProductoFilter ||
              favoritoFilter) && (
              <div className="border-t border-border-subtle pt-2 sm:pt-2">
                <button
                  onClick={clearFilters}
                  aria-label="Limpiar todos los filtros aplicados"
                  className="flex w-full items-center justify-center gap-2 rounded-control border border-destructive/25 bg-destructive/10 px-3 py-2 text-xs font-medium text-destructive transition-all duration-200 hover:border-destructive/25 hover:from-red-100 hover:to-pink-100 sm:rounded-card sm:px-4 sm:py-2.5 sm:text-sm"
                >
                  <FiX className="h-3 w-3 sm:h-4 sm:w-4" />
                  <span className="hidden sm:inline">Limpiar filtros</span>
                  <span className="sm:hidden">Limpiar</span>
                </button>
              </div>
            )}
          </div>
        </section>

        {/* Lista / Skeleton / Vacío */}
        {isLoading ? (
          <>
            <div className="grid grid-cols-1 gap-4 [contain-intrinsic-size:600px_900px] [content-visibility:auto] sm:gap-6 lg:grid-cols-2 xl:grid-cols-3">
              {Array.from({ length: limit || 9 }).map((_, i) => (
                <div
                  key={i}
                  className="animate-pulse rounded-card border border-border-subtle bg-card p-4 sm:p-5"
                >
                  <div className="mb-4 h-48 rounded-card bg-divider sm:h-56 lg:h-64" />
                  <div className="mb-3 h-5 w-3/4 rounded-control bg-divider" />
                  <div className="mb-3 grid grid-cols-3 gap-2 sm:mb-4">
                    <div className="h-14 rounded-control bg-divider" />
                    <div className="h-14 rounded-control bg-divider" />
                    <div className="h-14 rounded-control bg-divider" />
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div className="h-10 rounded-control bg-divider" />
                    <div className="h-10 rounded-control bg-divider" />
                  </div>
                </div>
              ))}
            </div>
            {/* Paginación skeleton */}
            <div className="mt-6 flex items-center justify-between sm:mt-8">
              <div className="h-4 w-24 rounded-control bg-divider" />
              <div className="h-10 w-64 rounded-control bg-divider" />
              <div className="h-4 w-24 rounded-control bg-divider" />
            </div>
          </>
        ) : filteredPaquetes.length > 0 ? (
          <div className="grid grid-cols-1 items-stretch gap-4 [contain-intrinsic-size:600px_900px] [content-visibility:auto] sm:gap-6 lg:grid-cols-2 xl:grid-cols-3">
            {filteredPaquetes.map((paquete) => {
              const moneda = sanitizeMoneda(paquete?.moneda);
              const personasValue = parseInt(paquete?.personas, 10);
              const personasValidas =
                !isNaN(personasValue) && personasValue > 0;
              const precioTotalFormatted = formatPrecio(
                paquete?.precio_total,
                moneda,
              );
              const precioPersonaFormatted =
                personasValidas && paquete?.precio_total
                  ? formatPrecio(
                      (parseFloat(paquete?.precio_total) || 0) / personasValue,
                      moneda,
                    )
                  : null;

              return (
                <div
                  key={paquete.id}
                  className="group flex h-full transform flex-col overflow-hidden rounded-card border border-border-subtle bg-card transition-all duration-300 hover:-translate-y-1 sm:rounded-card"
                >
                  {/* Imagen del paquete */}
                  <div className="relative h-48 overflow-hidden sm:h-56 lg:h-64">
                    {paquete.primera_imagen ? (
                      <OptimizedImage
                        src={paquete.primera_imagen}
                        alt={paquete.titulo}
                        width={600}
                        height={400}
                        quality="auto"
                        format="webp"
                        crop="fill"
                        className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                        lazy={true}
                      />
                    ) : (
                      <div className="flex h-full w-full flex-col items-center justify-center bg-accent/10 p-4 text-muted sm:p-6">
                        <div className="mb-3 flex h-16 w-16 items-center justify-center rounded-card border-2 border-dashed border-border-subtle bg-white/80 backdrop-blur-sm sm:mb-4 sm:h-20 sm:w-20 sm:rounded-card">
                          <FiMapPin className="h-8 w-8 text-muted sm:h-10 sm:w-10" />
                        </div>
                        <span className="text-center text-xs font-medium text-muted sm:text-sm">
                          Sin imagen disponible
                        </span>
                      </div>
                    )}

                    {/* Overlay */}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/20 via-transparent to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100"></div>

                    {/* Botón favorito (separado del precio) */}
                    <div className="absolute top-2 right-2 z-20 sm:top-3 sm:right-3">
                      <button
                        type="button"
                        onClick={() => toggleFavorito(paquete)}
                        disabled={!!favoritoLoading[paquete.id]}
                        className={`group/fav relative flex items-center justify-center rounded-card border p-2 text-xs font-semibold transition-all duration-300 focus:ring-2 focus:ring-warning/30 focus:ring-offset-2 focus:outline-none ${
                          paquete.favorito
                            ? "bg-warning/10/95 border-warning/25 text-warning hover:bg-warning/10"
                            : "border-border-subtle bg-white/90 text-muted hover:bg-warning/10 hover:text-warning"
                        } ${favoritoLoading[paquete.id] ? "cursor-not-allowed opacity-50" : "cursor-pointer hover:scale-105 active:scale-95"}`}
                        title={
                          paquete.favorito
                            ? "Quitar de favoritos"
                            : "Marcar como favorito"
                        }
                        aria-pressed={paquete.favorito}
                        aria-label={
                          paquete.favorito
                            ? `Quitar ${paquete.titulo} de favoritos`
                            : `Marcar ${paquete.titulo} como favorito`
                        }
                      >
                        <FiStar
                          className={`h-4 w-4 transition-colors duration-300 ${
                            paquete.favorito
                              ? "fill-yellow-900"
                              : "group-hover/fav:scale-110"
                          }`}
                        />
                        <span className="sr-only">Toggle favorito</span>
                        <span
                          className={`ring-warning/30/40 absolute inset-0 animate-ping rounded-card ring-2 ${
                            paquete.favorito
                              ? "opacity-70"
                              : "opacity-0 group-hover/fav:opacity-40"
                          }`}
                        />
                        <span className="pointer-events-none absolute top-full mt-1 rounded-control bg-fg px-2 py-1 text-[10px] font-medium whitespace-nowrap text-window opacity-0 transition-opacity group-hover/fav:opacity-100">
                          {paquete.favorito ? "Favorito" : "Marcar favorito"}
                        </span>
                      </button>
                    </div>

                    {/* Badge de precio reposicionado (esquina inferior derecha) */}
                    <div
                      className="absolute right-2 bottom-2 z-20 sm:right-3 sm:bottom-3"
                      title={`Moneda: ${moneda}`}
                    >
                      <div className="flex items-center gap-1.5 rounded-card border border-border-subtle/70 bg-white/90 px-2.5 py-1.5 backdrop-blur-md sm:gap-2 sm:px-4 sm:py-2">
                        <span className="text-[11px] font-bold tracking-tight text-accent sm:text-sm">
                          {precioTotalFormatted}
                        </span>
                        <span className="rounded-control bg-accent-bg/10 px-1.5 py-0.5 text-[9px] leading-none font-semibold tracking-wide text-accent uppercase sm:text-[10px]">
                          {moneda}
                        </span>
                      </div>
                    </div>

                    {/* Badge de estado */}
                    <div className="absolute top-2 left-2 sm:top-4 sm:left-4">
                      <div
                        className={`rounded-control border px-2 py-1 text-xs font-semibold backdrop-blur-sm sm:rounded-card sm:px-3 sm:py-1.5 ${
                          paquete.activo
                            ? "border-success bg-success-bg text-white"
                            : "border-destructive bg-destructive-bg text-white"
                        }`}
                      >
                        <div className="flex items-center gap-1 sm:gap-2">
                          <div className="h-1.5 w-1.5 animate-pulse rounded-full bg-card sm:h-2 sm:w-2"></div>
                          <span className="hidden sm:inline">
                            {paquete.activo ? "ACTIVO" : "INACTIVO"}
                          </span>
                          <span className="sm:hidden">
                            {paquete.activo ? "ACTIVO" : "INACTIVO"}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Clave mayorista */}
                    {paquete.clave_mayorista && (
                      <div className="absolute bottom-2 left-2 sm:bottom-4 sm:left-4">
                        <div className="rounded-control border border-border-subtle bg-white/90 px-2 py-1 text-xs font-semibold text-fg backdrop-blur-sm sm:rounded-card sm:px-3 sm:py-1.5">
                          {paquete.clave_mayorista}
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Contenido de la tarjeta */}
                  <div className="flex flex-1 flex-col p-4 sm:p-5 lg:p-6">
                    {/* Título */}
                    <h2 className="mb-3 line-clamp-2 text-lg font-bold text-fg transition-colors duration-200 group-hover:text-accent sm:mb-4 sm:text-xl">
                      {paquete.titulo}
                    </h2>

                    {/* Contenido variable que puede crecer */}
                    <div className="flex-1">
                      {/* Información en cards pequeñas */}
                      <div className="mb-3 grid grid-cols-3 gap-1.5 sm:mb-4 sm:grid-cols-4 sm:gap-2">
                        {paquete.fecha_inicio && (
                          <div className="cursor-pointer rounded-control bg-accent/10 p-2 text-center transition-all duration-200 hover:scale-105 hover:bg-accent/10 sm:rounded-card sm:p-3">
                            <FiCalendar className="duración-200 mx-auto mb-1 h-3 w-3 text-accent transition-transform sm:h-4 sm:w-4" />
                            <div className="text-xs font-medium text-accent">
                              {new Date(
                                paquete.fecha_inicio,
                              ).toLocaleDateString("es-MX", {
                                month: "short",
                                day: "numeric",
                              })}
                            </div>
                          </div>
                        )}

                        {paquete.mayoristas &&
                          paquete.mayoristas.length > 0 && (
                            <div className="cursor-pointer rounded-control bg-accent/10 p-2 text-center transition-all duration-200 hover:scale-105 hover:bg-accent/10 sm:rounded-card sm:p-3">
                              <FiUsers className="duración-200 mx-auto mb-1 h-3 w-3 text-accent transition-transform sm:h-4 sm:w-4" />
                              <div className="text-xs font-medium text-accent">
                                {paquete.mayoristas.length}{" "}
                                <span className="hidden sm:inline">mayor.</span>
                              </div>
                            </div>
                          )}

                        {paquete.destinos && paquete.destinos.length > 0 && (
                          <div className="cursor-pointer rounded-control bg-success/10 p-2 text-center transition-all duration-200 hover:scale-105 hover:bg-success/10 sm:rounded-card sm:p-3">
                            <FiMapPin className="duración-200 mx-auto mb-1 h-3 w-3 text-success transition-transform sm:h-4 sm:w-4" />
                            <div className="text-xs font-medium text-success">
                              {paquete.destinos.length}{" "}
                              <span className="hidden sm:inline">dest.</span>
                            </div>
                          </div>
                        )}

                        {/* Moneda */}
                        <div
                          className="cursor-pointer rounded-control bg-warning/10 p-2 text-center transition-all duration-200 hover:scale-105 hover:bg-warning/10 sm:rounded-card sm:p-3"
                          title={`Moneda: ${sanitizeMoneda(paquete?.moneda)}`}
                        >
                          <FiDollarSign className="duración-200 mx-auto mb-1 h-3 w-3 text-warning transition-transform sm:h-4 sm:w-4" />
                          <div className="text-xs font-medium tracking-wide text-warning uppercase">
                            {sanitizeMoneda(paquete?.moneda)}
                          </div>
                        </div>
                        {paquete.favorito && (
                          <div className="ring-warning/30/60 relative col-span-1 cursor-pointer overflow-hidden rounded-control bg-warning/10 p-2 text-center ring-1 transition-all duration-200 hover:scale-105 hover:bg-warning/10 sm:rounded-card sm:p-3">
                            <FiStar className="mx-auto mb-1 h-3 w-3 text-warning sm:h-4 sm:w-4" />
                            <div className="text-[10px] font-medium tracking-wide text-warning uppercase">
                              Fav
                            </div>
                            <span className="absolute inset-0 bg-gradient-to-br from-yellow-300/10 via-transparent to-transparent" />
                          </div>
                        )}
                      </div>

                      {/* Mayoristas - Completo para desktop, simplificado para móvil */}
                      {paquete.mayoristas && paquete.mayoristas.length > 0 && (
                        <div className="mb-3 sm:mb-4">
                          <p className="mb-1 text-xs font-medium text-muted sm:mb-2">
                            MAYORISTAS
                          </p>
                          <div className="flex flex-wrap gap-1 lg:gap-2">
                            {/* Versión móvil - limitada a 2 */}
                            <div className="flex flex-wrap gap-1 lg:hidden">
                              {paquete.mayoristas
                                .slice(0, 2)
                                .map((mayorista, idx) => {
                                  const clave =
                                    (typeof mayorista === "string"
                                      ? mayorista
                                      : (mayorista?.clave ??
                                        mayorista?.nombre)) ?? "Mayorista";
                                  const displayClave =
                                    typeof clave === "string"
                                      ? clave.length > 8
                                        ? `${clave.substring(0, 8)}...`
                                        : clave
                                      : "Mayorista";
                                  const key = mayorista?.id ?? clave ?? idx;
                                  return (
                                    <span
                                      key={key}
                                      className="inline-block rounded-control bg-window px-2 py-1 text-xs font-medium text-fg"
                                      title={String(clave)}
                                    >
                                      {displayClave}
                                    </span>
                                  );
                                })}
                              {paquete.mayoristas.length > 2 && (
                                <span className="inline-block rounded-control bg-accent/10 px-2 py-1 text-xs font-medium text-accent">
                                  +{paquete.mayoristas.length - 2}
                                </span>
                              )}
                            </div>

                            {/* Versión desktop - completa */}
                            <div className="hidden lg:flex lg:flex-wrap lg:gap-2">
                              {paquete.mayoristas.map((mayorista, idx) => {
                                const clave =
                                  (typeof mayorista === "string"
                                    ? mayorista
                                    : (mayorista?.clave ??
                                      mayorista?.nombre)) ?? "Mayorista";
                                const nombre =
                                  typeof mayorista === "object"
                                    ? mayorista?.nombre
                                    : undefined;
                                const key = mayorista?.id ?? clave ?? idx;
                                const title = `${nombre ?? clave}${
                                  nombre && clave ? ` - ${clave}` : ""
                                }`;
                                return (
                                  <span
                                    key={key}
                                    className="inline-block rounded-card border border-border-subtle bg-window px-3 py-1.5 text-sm font-medium text-fg transition-all duration-200 hover:from-purple-100 hover:to-indigo-100 hover:text-accent"
                                    title={title}
                                  >
                                    {clave}
                                  </span>
                                );
                              })}
                            </div>
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Botones de acción - Rediseñados para móvil y siempre en la parte inferior */}
                    <div className="space-y-2 sm:space-y-3">
                      {/* Fila principal */}
                      <div className="grid grid-cols-2 gap-2 sm:gap-3">
                        {/* Vista Previa */}
                        <Link
                          to={toPackage(paquete.url)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="grupo/vista-previa flex transform items-center justify-center gap-1 rounded-control border border-border-subtle bg-window px-2 py-2.5 text-xs font-semibold text-fg transition-all duration-300 hover:-translate-y-1 hover:scale-105 hover:from-blue-50 hover:to-indigo-100 hover:text-accent sm:gap-2 sm:rounded-card sm:px-4 sm:py-3 sm:text-sm"
                          title="Vista previa del paquete"
                        >
                          <FiEye className="grupo-hover/vista-previa:scale-125 grupo-hover/vista-previa:text-accent h-3 w-3 transition-all duration-300 sm:h-4 sm:w-4" />
                          <span className="grupo-hover/vista-previa:font-bold hidden transition-all duration-200 sm:inline">
                            Vista previa
                          </span>
                          <span className="sm:hidden">Ver</span>
                        </Link>

                        {/* Editar */}
                        <Link
                          to={`/admin/paquetes/editar/${paquete.id}`}
                          className="grupo/editar flex transform items-center justify-center gap-1 rounded-control bg-accent-bg px-2 py-2.5 text-xs font-semibold text-white transition-all duration-300 hover:-translate-y-1 hover:scale-105 hover:from-indigo-600 hover:to-purple-700 sm:gap-2 sm:rounded-card sm:px-4 sm:py-3 sm:text-sm"
                          title="Editar paquete"
                        >
                          <FiEdit2 className="grupo-hover/editar:scale-110 grupo-hover/editar:rotate-45 grupo-hover/editar:text-warning h-3 w-3 transition-all duration-300 sm:h-4 sm:w-4" />
                          <span className="grupo-hover/editar:tracking-wide hidden transition-all duration-200 sm:inline">
                            Editar
                          </span>
                          <span className="sm:hidden">Editar</span>
                        </Link>
                      </div>

                      {/* Fila secundaria */}
                      <div className="grid grid-cols-2 gap-2 sm:gap-3">
                        {/* Exportar */}
                        <button
                          onClick={() => handleExport(paquete.id)}
                          className="grupo/exportar flex transform items-center justify-center gap-1 rounded-control bg-success-bg px-2 py-2.5 text-xs font-semibold text-white transition-all duration-300 hover:-translate-y-1 hover:scale-105 hover:from-green-600 hover:to-emerald-700 sm:gap-2 sm:rounded-card sm:px-4 sm:py-3 sm:text-sm"
                          title="Exportar a Excel"
                        >
                          <FiDownload className="grupo-hover/exportar:scale-125 grupo-hover/exportar:translate-y-2 grupo-hover/exportar:text-success h-3 w-3 transition-all duration-300 sm:h-4 sm:w-4" />
                          <span className="grupo-hover/exportar:font-bold grupo-hover/exportar:text-success hidden transition-all duration-200 sm:inline">
                            Exportar
                          </span>
                          <span className="sm:hidden">Excel</span>
                        </button>

                        {/* Mover a papelera */}
                        <button
                          onClick={() =>
                            handleDelete(paquete.id, paquete.titulo)
                          }
                          className="grupo/eliminar flex transform items-center justify-center gap-1 rounded-control bg-warning-bg px-2 py-2.5 text-xs font-semibold text-white transition-all duration-300 hover:-translate-y-1 hover:scale-105 hover:from-orange-600 hover:to-red-700 sm:gap-2 sm:rounded-card sm:px-4 sm:py-3 sm:text-sm"
                          title="Mover a papelera"
                        >
                          <FiTrash2 className="grupo-hover/eliminar:scale-125 grupo-hover/eliminar:-rotate-12 grupo-hover/eliminar:text-warning h-3 w-3 transition-all duration-300 sm:h-4 sm:w-4" />
                          <span className="grupo-hover/eliminar:font-bold hidden transition-all duration-200 sm:inline">
                            Eliminar
                          </span>
                          <span className="sm:hidden">Eliminar</span>
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="rounded-card border border-border-subtle bg-gradient-to-br from-white via-gray-50 to-white p-6 text-center sm:rounded-card sm:p-8 lg:p-12">
            <div className="mx-auto max-w-md">
              <div className="relative mb-4 inline-flex h-20 w-20 items-center justify-center rounded-full bg-accent/10 text-accent sm:mb-6 sm:h-24 sm:w-24">
                <FiPackage className="h-10 w-10 sm:h-12 sm:w-12" />
                <div className="absolute inset-0 animate-ping rounded-full bg-accent-bg"></div>
              </div>

              <h3 className="mb-3 text-xl font-bold text-accent sm:mb-4 sm:text-2xl lg:text-3xl">
                No se encontraron paquetes
              </h3>

              <p className="mb-6 text-sm leading-relaxed text-muted sm:mb-8 sm:text-base">
                {searchTerm
                  ? `No hay resultados para "${searchTerm}".`
                  : mayoristaFilter
                    ? `No hay paquetes del mayorista seleccionado.`
                    : statusFilter
                      ? `No hay paquetes ${statusFilter === "activo" ? "activos" : "inactivos"}.`
                      : "Parece que no hay paquetes disponibles."}{" "}
                Intenta ajustar los filtros o crear un nuevo paquete.
              </p>

              {/* Filtros aplicados - Simplificado para móvil */}
              {(searchTerm ||
                priceFilter.min ||
                priceFilter.max ||
                mayoristaFilter ||
                statusFilter ||
                tipoProductoFilter ||
                favoritoFilter) && (
                <div className="mb-6 rounded-card border border-border-subtle bg-window p-4 sm:mb-8 sm:rounded-card sm:p-6">
                  <p className="mb-2 text-xs font-semibold text-fg sm:mb-3 sm:text-sm">
                    FILTROS APLICADOS
                  </p>
                  <div className="flex flex-wrap justify-center gap-1 sm:gap-2">
                    {searchTerm && (
                      <span className="rounded-control bg-accent-bg px-2 py-1 text-xs font-medium text-white sm:rounded-card sm:px-3 sm:py-2">
                        <span className="hidden sm:inline">Búsqueda: "</span>
                        {searchTerm}
                        <span className="hidden sm:inline">"</span>
                      </span>
                    )}
                    {mayoristaFilter && (
                      <span className="rounded-control bg-accent-bg px-2 py-1 text-xs font-medium text-white sm:rounded-card sm:px-3 sm:py-2">
                        <span className="hidden sm:inline">Mayorista: </span>
                        {
                          mayoristas?.find((m) => m.id === mayoristaFilter)
                            ?.nombre
                        }
                      </span>
                    )}
                    {statusFilter && (
                      <span className="rounded-control bg-success-bg px-2 py-1 text-xs font-medium text-white sm:rounded-card sm:px-3 sm:py-2">
                        <span className="hidden sm:inline">Estado: </span>
                        {statusFilter === "activo" ? "Activos" : "Inactivos"}
                      </span>
                    )}
                    {tipoProductoFilter && (
                      <span className="sm:rounded-XL rounded-control bg-success-bg px-2 py-1 text-xs font-medium text-white sm:px-3 sm:py-2">
                        <span className="hidden sm:inline">Tipo: </span>
                        {tipoProductoFilter}
                      </span>
                    )}
                    {(priceFilter.min || priceFilter.max) && (
                      <span className="sm:rounded-XL rounded-control bg-warning-bg px-2 py-1 text-xs font-medium text-white sm:px-3 sm:py-2">
                        <span className="hidden sm:inline">Precio: </span>$
                        {priceFilter.min || "0"} - ${priceFilter.max || "∞"}
                      </span>
                    )}
                    {favoritoFilter && (
                      <span className="sm:rounded-XL flex items-center gap-1 rounded-control bg-warning-bg px-2 py-1 text-xs font-medium text-warning sm:px-3 sm:py-2">
                        <FiStar className="h-3 w-3" /> Favoritos
                      </span>
                    )}
                  </div>
                </div>
              )}

              {/* Botones de acción - Responsivos */}
              <div className="flex flex-col justify-center gap-3 sm:flex-row sm:gap-4">
                <button
                  onClick={clearFilters}
                  className="group duración-300 transform rounded-card border border-border-subtle bg-window px-4 py-2.5 text-sm font-semibold text-fg transition-all hover:-translate-y-1 hover:from-gray-200 hover:to-gray-300 sm:rounded-card sm:px-6 sm:py-3 sm:text-base"
                >
                  <span className="flex items-center justify-center gap-2">
                    <FiX className="duración-200 h-4 w-4 transition-transform group-hover:rotate-90" />
                    <span className="hidden sm:inline">Limpiar filtros</span>
                    <span className="sm:hidden">Limpiar</span>
                  </span>
                </button>

                <Link
                  to={ROUTES.adminPackageNew}
                  className="group duración-300 transform rounded-card bg-accent-bg px-4 py-2.5 text-sm font-semibold text-white transition-all hover:-translate-y-1 hover:from-blue-700 hover:to-indigo-800 sm:rounded-card sm:px-6 sm:py-3 sm:text-base"
                >
                  <span className="flex items-center justify-center gap-2">
                    <FiPlus className="duración-200 h-4 w-4 transition-transform group-hover:rotate-90" />
                    <span className="hidden sm:inline">
                      Crear nuevo paquete
                    </span>
                    <span className="sm:hidden">Crear paquete</span>
                  </span>
                </Link>
              </div>
            </div>
          </div>
        )}

        {/* Componente de Paginación */}
        <Pagination
          currentPage={page}
          totalPages={totalPages}
          totalItems={totalItems}
          itemsPerPage={limit}
          onPageChange={goToPage}
        />
      </div>

      {/* Diálogo de confirmación */}
      <ConfirmDialog
        isOpen={confirmDialog.isOpen}
        onClose={closeConfirmDialog}
        onConfirm={confirmDelete}
        title="Mover a papelera"
        message="¿Estás seguro de que quieres mover este paquete a la papelera? Podrás restaurarlo desde la sección de papelera."
        itemName={confirmDialog.packageName}
        confirmText="Mover a papelera"
        cancelText="Cancelar"
        type="warning"
      />

      {/* Modal de exportación */}
      {exportDialog.isOpen && (
        <div className="animate-fadeIn fixed inset-0 z-50 flex items-center justify-center p-4">
          <button
            type="button"
            aria-label="Cerrar"
            onClick={() =>
              setExportDialog({
                isOpen: false,
                packageId: null,
                packageName: "",
              })
            }
            className="absolute inset-0 bg-black/50 backdrop-blur-sm"
          />
          <div className="animate-scaleIn relative w-full max-w-md rounded-card bg-card shadow-dialog transition-all">
            {/* Header */}
            <div className="rounded-t-card bg-accent-bg px-6 py-4">
              <h3 className="flex items-center gap-2 text-xl font-bold text-white">
                <FiDownload className="h-5 w-5" />
                Exportar Paquete
              </h3>
              {exportDialog.packageName && (
                <p className="mt-1 truncate text-sm text-accent">
                  {exportDialog.packageName}
                </p>
              )}
            </div>

            {/* Body */}
            <div className="p-6">
              <p className="mb-6 text-center text-muted">
                Selecciona el formato de exportación
              </p>

              {/* Botones de exportación */}
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {/* Botón PDF */}
                <button
                  onClick={handleExportPDF}
                  className="group flex transform flex-col items-center justify-center gap-2 rounded-card bg-destructive-bg px-4 py-4 font-semibold text-white transition-all duration-300 hover:scale-105 hover:from-red-600 hover:to-pink-700"
                >
                  <FiFileText className="h-8 w-8 transition-transform group-hover:scale-110" />
                  <span className="text-sm">Cotización PDF</span>
                  <span className="text-xs opacity-90">
                    Documento profesional
                  </span>
                </button>

                {/* Botón Excel */}
                <button
                  onClick={handleExportExcel}
                  className="group flex transform flex-col items-center justify-center gap-2 rounded-card bg-success-bg px-4 py-4 font-semibold text-white transition-all duration-300 hover:scale-105 hover:from-emerald-600 hover:to-green-700"
                >
                  <FiDownload className="h-8 w-8 transition-all group-hover:translate-y-1 group-hover:scale-110" />
                  <span className="text-sm">Datos Excel</span>
                  <span className="text-xs opacity-90">Hoja de cálculo</span>
                </button>
              </div>

              {/* Botón cancelar */}
              <button
                onClick={() =>
                  setExportDialog({
                    isOpen: false,
                    packageId: null,
                    packageName: "",
                  })
                }
                className="mt-4 w-full rounded-card bg-divider px-4 py-3 font-medium text-fg transition-all duration-200 hover:bg-divider"
              >
                Cancelar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminPaquetes;
