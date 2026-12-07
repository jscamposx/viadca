import {
  useId,
  useState,
  useEffect,
  useDeferredValue,
  useMemo,
  useCallback,
  useRef,
} from "react";
import { Link, useLocation } from "react-router-dom";
import { useMayoristas } from "@/features/admin/hooks/useMayoristas";
import {
  FiArrowUp,
  FiArrowDown,
  FiSearch,
  FiPlus,
  FiFilter,
  FiX,
  FiUsers,
  FiTag,
  FiRefreshCw,
} from "react-icons/fi";
import AdminHeaderCard from "@/features/admin/components/AdminHeaderCard";
import MayoristaCard from "@/features/admin/components/MayoristaCard";
import ConfirmDialog from "@/features/admin/components/ConfirmDialog";
import { useNotifications } from "@/features/admin/hooks/useNotifications";
import Pagination from "@/shared/components/ui/Pagination";
import {
  getOperation,
  clearOperation,
} from "@/features/admin/utils/operationBus";
import { ROUTES } from "@/app/routes";
import { useUrlParam } from "@/shared/hooks/useUrlState";

const AdminMayoristasPage = () => {
  const fieldId = useId();
  const location = useLocation();
  const processedLocationKey = useRef(null);
  const { notify } = useNotifications();
  const {
    mayoristas,
    /* setMayoristas, */ loading,
    error,
    deleteMayorista,
    refetch,
    // Controles de paginación del hook
    page,
    limit,
    totalPages,
    totalItems,
    goToPage,
    setItemsPerPage,
    // búsqueda backend
    search,
    setSearch,
  } = useMayoristas();
  // Búsqueda en la URL (regla 2.2).
  const [searchTerm, setSearchTerm] = useUrlParam("q", "");
  const deferredSearchTerm = useDeferredValue(searchTerm);
  const [sortConfig, setSortConfig] = useState({
    key: "nombre",
    direction: "asc",
  });
  // Estados añadidos tras refactor de header que se habían perdido
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isSortMenuOpen, setIsSortMenuOpen] = useState(false);
  const [confirmDialog, setConfirmDialog] = useState({
    isOpen: false,
    mayoristaId: null,
    mayoristaName: "",
  });
  // Stats (placeholder). Si existe endpoint futuro se puede poblar aquí.
  const [stats, setStats] = useState(null);
  const [statsLoading, setStatsLoading] = useState(false);

  // Carga inicial: mientras el hook indica loading y aún no hay datos cargados
  const isInitialLoading =
    loading && (!Array.isArray(mayoristas) || mayoristas.length === 0);
  const [tipoFilter, setTipoFilter] = useUrlParam("tipo", "");
  // '' = todos, 'Crucero', 'Circuito', 'Paquete', 'Hotel'
  const [tipoProductoFilter, setTipoProductoFilter] = useUrlParam(
    "producto",
    "",
  );
  const [isFiltersOpen, setIsFiltersOpen] = useState(false);
  // Gestionar operación pendiente (bloque restaurado dentro de useEffect)
  useEffect(() => {
    if (
      location.state?.pendingOperation &&
      location.key !== processedLocationKey.current
    ) {
      const { operationType, mayoristaName, opKey } = location.state;
      processedLocationKey.current = location.key;

      const loadingId = notify.loading(
        operationType === "update"
          ? `Actualizando "${mayoristaName}"...`
          : `Creando "${mayoristaName}"...`,
        {
          title:
            operationType === "update"
              ? "Actualizando mayorista"
              : "Creando mayorista",
          persistent: true,
        },
      );

      const doneSuccess = () =>
        notify.updateLoadingNotification(
          loadingId,
          "success",
          operationType === "update"
            ? `"${mayoristaName}" actualizado exitosamente`
            : `"${mayoristaName}" creado exitosamente`,
          {
            title:
              operationType === "update"
                ? "Mayorista actualizado"
                : "Mayorista creado",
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
        // Fallback con polling si no se encuentra la promesa compartida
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
      // Limpiar el state de la navegación para evitar reprocesos
      setTimeout(() => {
        window.history.replaceState({}, document.title);
      }, 100);
    }
  }, [location.state?.pendingOperation, location.key, refetch, notify]);

  // Sincronizar búsqueda local con el hook (backend)
  useEffect(() => {
    setSearch(deferredSearchTerm);
  }, [deferredSearchTerm, setSearch]);

  const handleDelete = useCallback((mayoristaId, mayoristaName) => {
    setConfirmDialog({
      isOpen: true,
      mayoristaId: mayoristaId,
      mayoristaName: mayoristaName,
    });
  }, []);

  const confirmDelete = async () => {
    try {
      await notify.operation(() => deleteMayorista(confirmDialog.mayoristaId), {
        loadingMessage: `Moviendo "${confirmDialog.mayoristaName}" a la papelera...`,
        successMessage: `"${confirmDialog.mayoristaName}" movido a la papelera. Puedes restaurarlo desde la sección de papelera.`,
        errorMessage: "Error al mover el mayorista a la papelera",
        loadingTitle: "Eliminando mayorista",
        successTitle: "Mayorista eliminado",
        errorTitle: "Error al eliminar",
      });
    } catch (error) {
      console.error("Error al eliminar mayorista:", error);
      // El error ya se maneja en notify.operation
    } finally {
      closeConfirmDialog();
    }
  };

  const closeConfirmDialog = () => {
    setConfirmDialog({
      isOpen: false,
      mayoristaId: null,
      mayoristaName: "",
    });
  };

  const handleSort = (key) => {
    let direction = "asc";
    if (sortConfig.key === key && sortConfig.direction === "asc") {
      direction = "desc";
    }
    setSortConfig({ key, direction });
    setIsSortMenuOpen(false);
  };

  const clearFilters = () => {
    setSearchTerm("");
    setSearch(""); // Limpiar búsqueda en el backend
    setTipoFilter("");
    setTipoProductoFilter("");
    setSortConfig({ key: "nombre", direction: "asc" });
  };

  const handleRefresh = async () => {
    try {
      setIsRefreshing(true);
      await refetch(true);
      // Notificaciones removidas para el botón de actualizar
    } catch (e) {
      // Silenciar notificaciones en errores de actualización; solo registrar en consola
      console.error("Error al actualizar la lista de mayoristas:", e);
    } finally {
      setIsRefreshing(false);
    }
  };

  // useEffect reemplazado por useMemo para evitar un render extra al derivar estado
  const filteredMayoristas = useMemo(() => {
    if (!Array.isArray(mayoristas)) return [];

    let filtered = [...mayoristas];

    // La búsqueda ahora se hace en el backend (no filtrar por deferredSearchTerm aquí)

    // Filtrar por tipo de producto (filtros rápidos)
    if (tipoProductoFilter) {
      filtered = filtered.filter(
        (mayorista) => mayorista.tipo_producto === tipoProductoFilter,
      );
    }

    // Filtrar por tipo de producto (filtro avanzado)
    if (tipoFilter && tipoFilter !== tipoProductoFilter) {
      filtered = filtered.filter(
        (mayorista) => mayorista.tipo_producto === tipoFilter,
      );
    }

    if (sortConfig.key) {
      filtered.sort((a, b) => {
        let aValue = a[sortConfig.key];
        let bValue = b[sortConfig.key];

        if (typeof aValue === "string") {
          aValue = aValue.toLowerCase();
          bValue = bValue.toLowerCase();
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

    return filtered;
  }, [
    mayoristas,
    /*deferredSearchTerm,*/ tipoFilter,
    tipoProductoFilter,
    sortConfig,
  ]);

  const tiposUnicos = useMemo(
    () =>
      [...new Set((mayoristas || []).map((m) => m.tipo_producto))].filter(
        Boolean,
      ),
    [mayoristas],
  );

  // Skeleton de tarjetas para carga inicial
  const renderSkeletonCards = (count = 9) => (
    <div className="grid grid-cols-1 gap-4 [contain-intrinsic-size:600px_900px] [content-visibility:auto] sm:gap-6 lg:grid-cols-2 xl:grid-cols-3">
      {Array.from({ length: count }).map((_, idx) => (
        <div
          key={idx}
          className="min-h-[220px] animate-pulse rounded-card border border-border-subtle bg-card p-4 sm:p-5"
        >
          <div className="mb-4 flex items-center gap-3">
            <div className="h-12 w-12 rounded-card bg-divider" />
            <div className="flex-1">
              <div className="mb-2 h-4 w-2/3 rounded-control bg-divider" />
              <div className="h-3 w-1/2 rounded-control bg-divider" />
            </div>
          </div>
          <div className="mb-2 h-3 w-full rounded-control bg-divider" />
          <div className="mb-4 h-3 w-5/6 rounded-control bg-divider" />
          <div className="mt-auto grid grid-cols-2 gap-2">
            <div className="h-10 rounded-card bg-divider" />
            <div className="h-10 rounded-card bg-divider" />
          </div>
        </div>
      ))}
    </div>
  );

  // Eliminar pantalla de carga bloqueante para mejorar LCP
  // if (loading) { ... }  -> Se reemplaza por UI con skeletons

  if (error) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-window p-4">
        <div className="max-w-md rounded-card bg-destructive/10 p-6 text-center">
          <div className="mb-3 text-5xl text-destructive">⚠️</div>
          <h2 className="mb-2 text-xl font-bold text-destructive">
            Error al cargar los mayoristas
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
          title="Gestión de Mayoristas"
          loading={isInitialLoading}
          description={
            !isInitialLoading &&
            "Administra todos tus mayoristas en un solo lugar"
          }
          actions={
            <>
              <button
                type="button"
                onClick={handleRefresh}
                disabled={isRefreshing || loading}
                className={`group relative flex items-center justify-center gap-2 rounded-card px-4 py-3 text-sm font-semibold whitespace-nowrap transition-all sm:text-base ${
                  isRefreshing || loading
                    ? "border border-border-subtle bg-divider text-muted"
                    : "border border-white/60 bg-white/70 text-fg hover:bg-white/90 hover:shadow"
                }`}
                aria-label="Actualizar lista de mayoristas"
                title="Actualizar"
              >
                <FiRefreshCw
                  className={`h-4 w-4 sm:h-5 sm:w-5 ${isRefreshing ? "animate-spin" : "transition-transform duration-700 group-hover:rotate-180"}`}
                />
                <span>Actualizar</span>
              </button>
              <Link
                to={ROUTES.adminWholesalerNew}
                className="group relative flex transform items-center justify-center gap-2 rounded-card bg-accent-bg px-5 py-3 text-sm font-semibold whitespace-nowrap text-white transition-all duration-400 ease-out hover:-translate-y-0.5 hover:from-blue-600 hover:via-indigo-500 hover:to-purple-600 sm:text-base"
              >
                <FiPlus className="h-4 w-4 sm:h-5 sm:w-5" />
                <span>Nuevo Mayorista</span>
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
                placeholder="Buscar por nombre, clave o tipo de producto..."
                className="duración-200 bg-accent/10/50 w-full rounded-control border border-accent/25 py-3 pr-3 pl-10 text-sm font-medium transition-all focus:border-accent focus:ring-2 focus:ring-accent/30 sm:rounded-card sm:py-4 sm:pr-4 sm:pl-12"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>

            {/* Controles y estadísticas */}
            <div className="flex flex-col gap-3">
              {/* Botones de control - Solo en móvil */}
              <div className="grid grid-cols-2 gap-2 lg:hidden">
                <button
                  onClick={() => setIsFiltersOpen(!isFiltersOpen)}
                  className={`flex items-center justify-center gap-2 rounded-control px-3 py-3 text-xs font-medium transition ${
                    isFiltersOpen
                      ? "border border-accent/25 bg-accent/10 text-accent"
                      : "bg-divider text-fg hover:bg-divider"
                  }`}
                >
                  <FiFilter className="h-4 w-4" />
                  <span>Filtros</span>
                </button>

                <button
                  onClick={() => setIsSortMenuOpen(!isSortMenuOpen)}
                  className={`flex items-center justify-center gap-2 rounded-control px-3 py-3 text-xs font-medium transition ${
                    isSortMenuOpen
                      ? "border border-accent/25 bg-accent/10 text-accent"
                      : "bg-divider text-fg hover:bg-divider"
                  }`}
                >
                  {sortConfig.direction === "asc" ? (
                    <FiArrowUp className="h-4 w-4" />
                  ) : (
                    <FiArrowDown className="h-4 w-4" />
                  )}
                  <span>Ordenar</span>
                </button>
              </div>

              {/* Estadísticas - Solo en móvil (mejoradas) */}
              <div className="grid grid-cols-2 gap-3 lg:hidden">
                <div
                  className="rounded-card bg-accent-bg p-3 text-white"
                  aria-label="Mayoristas"
                >
                  <div className="flex items-center gap-2">
                    <FiUsers className="h-4 w-4 opacity-95" />
                    <span className="text-xs font-medium">Mayoristas</span>
                  </div>
                  <div className="mt-1 text-2xl leading-none font-extrabold">
                    {statsLoading ? (
                      <div className="h-7 w-8 animate-pulse rounded-control bg-white/30" />
                    ) : (
                      (stats?.total ??
                      stats?.mayoristas ??
                      totalItems ??
                      mayoristas?.length ??
                      0)
                    )}
                  </div>
                </div>

                <div
                  className="rounded-card bg-success-bg p-3 text-white"
                  aria-label="Tipos de producto"
                >
                  <div className="flex items-center gap-2">
                    <FiTag className="h-4 w-4 opacity-95" />
                    <span className="text-xs font-medium">
                      Tipos de producto
                    </span>
                  </div>
                  <div className="mt-1 text-2xl leading-none font-extrabold">
                    {statsLoading ? (
                      <div className="h-7 w-8 animate-pulse rounded-control bg-white/30" />
                    ) : (
                      (stats?.tipos ?? 0)
                    )}
                  </div>
                </div>
              </div>

              {/* Estadísticas para desktop */}
              <div className="hidden lg:flex lg:items-center lg:justify-between">
                <div className="grid grid-cols-2 gap-2">
                  <button
                    onClick={() => setIsFiltersOpen(!isFiltersOpen)}
                    className={`flex items-center justify-center gap-2 rounded-card px-4 py-3 text-sm font-medium transition ${
                      isFiltersOpen
                        ? "border border-accent/25 bg-accent/10 text-accent"
                        : "bg-divider text-fg hover:bg-divider"
                    }`}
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
                    <span className="font-bold">
                      {statsLoading ? (
                        <span className="inline-block h-4 w-6 animate-pulse rounded-control bg-white/40" />
                      ) : (
                        (stats?.total ??
                        stats?.mayoristas ??
                        totalItems ??
                        mayoristas?.length ??
                        0)
                      )}
                    </span>
                    <span>mayoristas</span>
                  </div>

                  <div className="flex items-center gap-2 rounded-card bg-success-bg px-4 py-2.5 text-sm font-medium text-white">
                    <FiTag className="h-4 w-4" />
                    <span className="font-bold">
                      {statsLoading ? (
                        <span className="inline-block h-4 w-6 animate-pulse rounded-control bg-white/40" />
                      ) : (
                        (stats?.tipos ?? 0)
                      )}
                    </span>
                    <span>tipos</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Filtros Rápidos (se removió de aquí para respetar la sección separada) */}
          </div>

          {isSortMenuOpen && (
            <div className="mt-3 rounded-control bg-window p-3 sm:mt-4 sm:rounded-card sm:p-4">
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                <button
                  className={`flex items-center justify-center gap-2 rounded-control px-3 py-2.5 text-sm font-medium transition ${
                    sortConfig.key === "nombre"
                      ? "bg-accent/10 text-accent"
                      : "bg-card text-fg hover:bg-divider"
                  }`}
                  onClick={() => handleSort("nombre")}
                >
                  <span>Nombre</span>
                  {sortConfig.key === "nombre" &&
                    (sortConfig.direction === "asc" ? (
                      <FiArrowUp className="h-3 w-3" />
                    ) : (
                      <FiArrowDown className="h-3 w-3" />
                    ))}
                </button>
                <button
                  className={`flex items-center justify-center gap-2 rounded-control px-3 py-2.5 text-sm font-medium transition ${
                    sortConfig.key === "clave"
                      ? "bg-accent/10 text-accent"
                      : "bg-card text-fg hover:bg-divider"
                  }`}
                  onClick={() => handleSort("clave")}
                >
                  <span>Clave</span>
                  {sortConfig.key === "clave" &&
                    (sortConfig.direction === "asc" ? (
                      <FiArrowUp className="h-3 w-3" />
                    ) : (
                      <FiArrowDown className="h-3 w-3" />
                    ))}
                </button>
                <button
                  className={`flex items-center justify-center gap-2 rounded-control px-3 py-2.5 text-sm font-medium transition ${
                    sortConfig.key === "tipo_producto"
                      ? "bg-accent/10 text-accent"
                      : "bg-card text-fg hover:bg-divider"
                  }`}
                  onClick={() => handleSort("tipo_producto")}
                >
                  <span>Tipo</span>
                  {sortConfig.key === "tipo_producto" &&
                    (sortConfig.direction === "asc" ? (
                      <FiArrowUp className="h-3 w-3" />
                    ) : (
                      <FiArrowDown className="h-3 w-3" />
                    ))}
                </button>
              </div>
            </div>
          )}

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

              <div className="grid grid-cols-1 gap-4 sm:gap-5 lg:grid-cols-2 lg:gap-6 xl:grid-cols-3">
                {/* Tipo de producto */}
                <div>
                  <label
                    htmlFor={`${fieldId}-campo1`}
                    className="mb-2 block text-sm font-medium text-fg lg:mb-3"
                  >
                    <FiTag className="mr-1 inline h-4 w-4" />
                    Tipo de Producto
                  </label>
                  <select
                    id={`${fieldId}-campo1`}
                    value={tipoFilter}
                    onChange={(e) => setTipoFilter(e.target.value)}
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
              </div>

              {/* Botones de acción */}
              <div className="mt-4 flex flex-col items-center justify-between gap-3 border-t border-border-subtle pt-4 lg:mt-6 lg:flex-row lg:gap-4 lg:pt-6">
                <div className="order-2 text-center text-sm text-muted lg:order-1 lg:text-left lg:text-base">
                  <span className="font-semibold text-accent">
                    {filteredMayoristas.length}
                  </span>
                  <span>
                    {" "}
                    mayorista{filteredMayoristas.length !== 1 ? "s" : ""}{" "}
                    encontrado{filteredMayoristas.length !== 1 ? "s" : ""}
                  </span>
                  <span className="ml-2 text-muted">
                    de {Array.isArray(mayoristas) ? mayoristas.length : 0} total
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

        {/* 🎯 FILTROS RÁPIDOS POR TIPO DE PRODUCTO */}
        <section
          className="mb-4 rounded-card border border-border-subtle bg-gradient-to-r from-white via-gray-50 to-white p-3 sm:mb-6 sm:rounded-card sm:p-4 lg:p-5"
          aria-labelledby="filtros-rapidos-mayoristas"
        >
          <div className="space-y-3 sm:space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 sm:gap-3">
              <div className="flex items-center gap-2 sm:gap-3">
                <div className="h-4 w-1 rounded-full bg-accent-bg sm:h-6"></div>
                <h2
                  id="filtros-rapidos-mayoristas"
                  className="text-xs font-semibold text-fg sm:text-sm"
                >
                  Filtros Rápidos
                </h2>
              </div>
            </div>

            <div
              className="flex flex-col flex-wrap gap-2 sm:flex-row sm:gap-3"
              role="group"
              aria-labelledby="filtros-rapidos-mayoristas"
            >
              {/* Botón: Todos */}
              <button
                onClick={() => {
                  setTipoProductoFilter("");
                  goToPage(1);
                }}
                aria-pressed={tipoProductoFilter === ""}
                aria-label="Mostrar todos los mayoristas sin filtros"
                className={`group relative rounded-control px-3 py-2 text-xs font-medium transition-all duration-200 sm:rounded-card sm:px-4 sm:py-2.5 sm:text-sm ${
                  tipoProductoFilter === ""
                    ? "bg-accent-bg text-white"
                    : "border border-border-subtle bg-card text-muted hover:border-accent/25 hover:bg-accent/10 hover:text-accent"
                } `}
              >
                <div className="flex items-center justify-center gap-2">
                  <svg
                    className="h-3 w-3 sm:h-4 sm:w-4"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"
                    />
                  </svg>
                  <span className="hidden sm:inline">Todos los Mayoristas</span>
                  <span className="sm:hidden">Todos</span>
                </div>
              </button>

              {/* Botón: Crucero */}
              <button
                onClick={() => {
                  setTipoProductoFilter("Crucero");
                  goToPage(1);
                }}
                aria-pressed={tipoProductoFilter === "Crucero"}
                aria-label="Mostrar solo Crucero"
                className={`group relative rounded-control px-3 py-2 text-xs font-medium transition-all duration-200 sm:rounded-card sm:px-4 sm:py-2.5 sm:text-sm ${
                  tipoProductoFilter === "Crucero"
                    ? "bg-accent-bg text-white"
                    : "border border-border-subtle bg-card text-muted hover:border-accent/25 hover:bg-accent/10 hover:text-accent"
                } `}
              >
                <div className="flex items-center justify-center gap-2">
                  <svg
                    className="h-3 w-3 sm:h-4 sm:w-4"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z"
                    />
                  </svg>
                  <span className="hidden sm:inline">Crucero</span>
                  <span className="max-w-[70px] truncate sm:hidden">
                    Crucero
                  </span>
                </div>
              </button>

              {/* Botón: Circuito */}
              <button
                onClick={() => {
                  setTipoProductoFilter("Circuito");
                  goToPage(1);
                }}
                aria-pressed={tipoProductoFilter === "Circuito"}
                aria-label="Mostrar solo Circuito"
                className={`group relative rounded-control px-3 py-2 text-xs font-medium transition-all duration-200 sm:rounded-card sm:px-4 sm:py-2.5 sm:text-sm ${
                  tipoProductoFilter === "Circuito"
                    ? "bg-accent-bg text-white"
                    : "border border-border-subtle bg-card text-muted hover:border-accent/25 hover:bg-accent/10 hover:text-accent"
                } `}
              >
                <div className="flex items-center justify-center gap-2">
                  <svg
                    className="h-3 w-3 sm:h-4 sm:w-4"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 0L9 7"
                    />
                  </svg>
                  <span className="hidden sm:inline">Circuito</span>
                  <span className="max-w-[70px] truncate sm:hidden">
                    Circuito
                  </span>
                </div>
              </button>

              {/* Botón: Paquete */}
              <button
                onClick={() => {
                  setTipoProductoFilter("Paquete");
                  goToPage(1);
                }}
                aria-pressed={tipoProductoFilter === "Paquete"}
                aria-label="Mostrar solo Paquete"
                className={`group relative rounded-control px-3 py-2 text-xs font-medium transition-all duration-200 sm:rounded-card sm:px-4 sm:py-2.5 sm:text-sm ${
                  tipoProductoFilter === "Paquete"
                    ? "bg-accent-bg text-white"
                    : "border border-border-subtle bg-card text-muted hover:border-accent/25 hover:bg-accent/10 hover:text-accent"
                } `}
              >
                <div className="flex items-center justify-center gap-2">
                  <svg
                    className="h-3 w-3 sm:h-4 sm:w-4"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4"
                    />
                  </svg>
                  <span className="hidden sm:inline">Paquete</span>
                  <span className="max-w-[70px] truncate sm:hidden">
                    Paquete
                  </span>
                </div>
              </button>

              {/* Botón: Hotel */}
              <button
                onClick={() => {
                  setTipoProductoFilter("Hotel");
                  goToPage(1);
                }}
                aria-pressed={tipoProductoFilter === "Hotel"}
                aria-label="Mostrar solo Hotel"
                className={`group relative rounded-control px-3 py-2 text-xs font-medium transition-all duration-200 sm:rounded-card sm:px-4 sm:py-2.5 sm:text-sm ${
                  tipoProductoFilter === "Hotel"
                    ? "bg-accent-bg text-white"
                    : "border border-border-subtle bg-card text-muted hover:border-accent/25 hover:bg-accent/10 hover:text-accent"
                } `}
              >
                <div className="flex items-center justify-center gap-2">
                  <svg
                    className="h-3 w-3 sm:h-4 sm:w-4"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4"
                    />
                  </svg>
                  <span className="hidden sm:inline">Hotel</span>
                  <span className="max-w-[70px] truncate sm:hidden">Hotel</span>
                </div>
              </button>
            </div>
          </div>

          {/* Badge de filtros activos */}
          {tipoProductoFilter && (
            <div className="mt-3">
              <div className="inline-flex items-center gap-2 rounded-full bg-accent/10 px-3 py-1.5 text-sm text-accent">
                <svg
                  className="h-4 w-4"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z"
                  />
                </svg>
                <span>Filtrando por: {tipoProductoFilter}</span>
                <button
                  onClick={() => setTipoProductoFilter("")}
                  className="ml-1 rounded-full p-0.5 hover:bg-accent/10"
                  aria-label="Quitar filtro"
                >
                  <svg
                    className="h-3 w-3"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M6 18L18 6M6 6l12 12"
                    />
                  </svg>
                </button>
              </div>
            </div>
          )}
        </section>

        {/* Lista / Skeleton / Vacío */}
        {isInitialLoading ? (
          renderSkeletonCards()
        ) : filteredMayoristas.length > 0 ? (
          <>
            <div className="grid grid-cols-1 items-stretch gap-4 [contain-intrinsic-size:600px_900px] [content-visibility:auto] sm:gap-6 lg:grid-cols-2 xl:grid-cols-3">
              {filteredMayoristas.map((mayorista) => (
                <MayoristaCard
                  key={mayorista.id}
                  mayorista={mayorista}
                  onDelete={handleDelete}
                />
              ))}
            </div>

            {/* Paginación */}
            <Pagination
              currentPage={page}
              totalPages={totalPages}
              totalItems={totalItems || mayoristas.length}
              itemsPerPage={limit}
              onPageChange={goToPage}
            />
          </>
        ) : (
          <div className="rounded-card border border-border-subtle bg-gradient-to-br from-white via-gray-50 to-white p-6 text-center sm:rounded-card sm:p-8 lg:p-12">
            <div className="mx-auto max-w-md">
              <div className="relative mb-4 inline-flex h-20 w-20 items-center justify-center rounded-full bg-accent/10 text-accent sm:mb-6 sm:h-24 sm:w-24">
                <FiUsers className="h-10 w-10 sm:h-12 sm:w-12" />
                <div className="absolute inset-0 animate-ping rounded-full bg-accent-bg"></div>
              </div>

              <h3 className="mb-3 text-xl font-bold text-accent sm:mb-4 sm:text-2xl lg:text-3xl">
                No se encontraron mayoristas
              </h3>

              <p className="mx-auto mb-6 max-w-prose text-sm leading-relaxed text-muted sm:mb-8 sm:text-base">
                {searchTerm
                  ? `No hay resultados para "${searchTerm}".`
                  : tipoFilter
                    ? `No hay mayoristas del tipo "${tipoFilter}".`
                    : "Parece que no hay mayoristas disponibles."}{" "}
                Intenta ajustar los filtros o crear un nuevo mayorista.
              </p>

              {/* Filtros aplicados */}
              {(searchTerm || tipoFilter) && (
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
                    {tipoFilter && (
                      <span className="rounded-control bg-success-bg px-2 py-1 text-xs font-medium text-white sm:rounded-card sm:px-3 sm:py-2">
                        <span className="hidden sm:inline">Tipo: </span>
                        {tipoFilter}
                      </span>
                    )}
                  </div>
                </div>
              )}

              <div className="flex flex-col justify-center gap-3 sm:flex-row sm:gap-4">
                <button
                  onClick={clearFilters}
                  className="group transform rounded-card border border-border-subtle bg-window px-4 py-2.5 text-sm font-semibold text-fg transition-all duration-300 hover:-translate-y-1 hover:from-gray-200 hover:to-gray-300 sm:rounded-card sm:px-6 sm:py-3 sm:text-base"
                >
                  <span className="flex items-center justify-center gap-2">
                    <FiX className="h-4 w-4 transition-transform duration-200 group-hover:rotate-90" />
                    <span className="hidden sm:inline">Limpiar filtros</span>
                    <span className="sm:hidden">Limpiar</span>
                  </span>
                </button>

                <Link
                  to={ROUTES.adminWholesalerNew}
                  className="group transform rounded-card bg-accent-bg px-4 py-2.5 text-sm font-semibold text-white transition-all duration-300 hover:-translate-y-1 hover:from-purple-700 hover:to-indigo-800 sm:rounded-card sm:px-6 sm:py-3 sm:text-base"
                >
                  <span className="flex items-center justify-center gap-2">
                    <FiPlus className="h-4 w-4 transition-transform duration-200 group-hover:rotate-90" />
                    <span className="hidden sm:inline">
                      Crear nuevo mayorista
                    </span>
                    <span className="sm:hidden">Crear mayorista</span>
                  </span>
                </Link>
              </div>
            </div>
          </div>
        )}

        {/* Diálogo de confirmación */}
        <ConfirmDialog
          isOpen={confirmDialog.isOpen}
          onClose={closeConfirmDialog}
          onConfirm={confirmDelete}
          title="Mover a papelera"
          message="¿Estás seguro de que quieres mover este mayorista a la papelera? Podrás restaurarlo desde la sección de papelera."
          itemName={confirmDialog.mayoristaName}
          confirmText="Mover a papelera"
          cancelText="Cancelar"
          type="warning"
        />
      </div>
    </div>
  );
};

export default AdminMayoristasPage;
