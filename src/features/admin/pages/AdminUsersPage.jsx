import {
  useState,
  useEffect,
  useMemo,
  lazy,
  Suspense,
  useDeferredValue,
  useRef,
} from "react";
import { useUsers } from "../../../hooks/useUsers";
import { useAuth } from "../../../contexts/AuthContext";
import { useNotifications } from "../hooks/useNotifications";
const ConfirmDialog = lazy(() => import("../components/ConfirmDialog"));
const UserCard = lazy(() => import("../components/UserCard"));
import Pagination from "../../../components/ui/Pagination";

import {
  FiUsers,
  FiSearch,
  FiFilter,
  FiMoreVertical,
  FiTrash2,
  FiRotateCcw,
  FiAlertTriangle,
  FiShield,
  FiUser,
  FiMail,
  FiCalendar,
  FiRefreshCw,
  FiTrendingUp,
  FiCheckCircle,
  FiClock,
  FiX,
  FiArrowUp,
  FiArrowDown,
  FiPlus,
} from "react-icons/fi";
import AdminHeaderCard from "../components/AdminHeaderCard";

const AdminUsersPage = () => {
  const { user: currentUser } = useAuth();
  const { notify } = useNotifications();
  const {
    users,
    stats,
    loading,
    error,
    fetchUsers,
    fetchStats,
    updateUserRole,
    deleteUser,
    refresh,
    // Paginación
    page,
    limit,
    totalPages,
    totalItems,
    goToPage,
    setItemsPerPage,
    // búsqueda backend
    search,
    setSearch,
    isInitialized, // <-- añadido
  } = useUsers();

  // Evitar doble montaje/llamadas en StrictMode (dev) para la carga inicial
  const didInitRef = useRef(false);

  const [searchTerm, setSearchTerm] = useState("");
  const deferredSearch = useDeferredValue(searchTerm);
  const [roleFilter, setRoleFilter] = useState("todos");
  const [verificationFilter, setVerificationFilter] = useState("todos");
  const [sortConfig, setSortConfig] = useState({
    key: "usuario",
    direction: "asc",
  });
  const [isFiltersOpen, setIsFiltersOpen] = useState(false);
  const [isSortMenuOpen, setIsSortMenuOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);
  const [showActionMenu, setShowActionMenu] = useState(null);
  const [confirmDialog, setConfirmDialog] = useState({
    isOpen: false,
    type: "",
    user: null,
    newRole: null,
  });

  useEffect(() => {
    if (didInitRef.current) return;
    didInitRef.current = true;
    // Evitar doble carga de usuarios: el hook ya hace fetch inicial.
    // Solo obtenemos stats aquí.
    fetchStats().catch((e) => {
      console.error("Error en carga inicial de estadísticas de usuarios:", e);
    });
  }, []);

  // Estado de carga inicial para evitar bloquear el layout (mejora LCP)
  const isInitialLoading = loading && users.length === 0;

  // Función para limpiar todos los filtros
  const clearFilters = () => {
    setSearchTerm("");
    setRoleFilter("todos");
    setVerificationFilter("todos");
    setSortConfig({ key: "usuario", direction: "asc" });
    setIsFiltersOpen(false);
    setIsSortMenuOpen(false);
  };

  // Función para manejar ordenamiento
  const handleSort = (key) => {
    setSortConfig((prev) => ({
      key,
      direction: prev.key === key && prev.direction === "asc" ? "desc" : "asc",
    }));
    setIsSortMenuOpen(false); // Cerrar el menú después de seleccionar
  };

  // Función para verificar si el usuario está verificado (unificada y robusta)
  const isUserVerified = (user) => {
    if (!user || typeof user !== "object") return false;

    const truthy = (val) => [true, "true", 1, "1"].includes(val);
    const falsy = (val) =>
      [false, "false", 0, "0", null, undefined, ""].includes(val);

    // Campos booleanos / flags posibles
    const booleanFlags = [
      user.email_verificado, // variante español snake
      user.emailVerificado, // camel español
      user.email_verified, // english snake
      user.emailVerified, // english camel
      user.verificado, // genérico
      user.isVerified,
      user.verified,
    ];

    for (const flag of booleanFlags) {
      if (truthy(flag)) return true;
      if (falsy(flag)) continue; // ignora explícitos false para seguir buscando otra evidencia
    }

    // Campos fecha/timestamp de verificación
    const dateCandidates = [
      user.email_verified_at,
      user.emailVerificadoEn,
      user.email_verificado_en,
      user.fecha_verificacion,
      user.fechaVerificacion,
    ];
    for (const val of dateCandidates) {
      if (!val) continue;
      if (val instanceof Date && !isNaN(val.getTime())) return true;
      if (typeof val === "number" && val > 0) return true;
      if (typeof val === "string") {
        const d = new Date(val);
        if (!isNaN(d.getTime())) return true;
      }
    }

    return false; // por defecto no verificado
  };

  // Estadísticas efectivas con datos calculados localmente si no hay stats del backend
  const effectiveStats = stats || {
    total: users.length,
    porRol: users.reduce((acc, user) => {
      const rol = user.rol || "sin-rol";
      acc[rol] = (acc[rol] || 0) + 1;
      return acc;
    }, {}),
    verificados: users.filter(isUserVerified).length,
    pendientes: users.filter((user) => !isUserVerified(user)).length,
  };

  // Calcular contadores específicos para garantizar que siempre tengan valores
  const adminCount = users.filter((user) => user.rol === "admin").length;
  const preAuthCount = users.filter(
    (user) => user.rol === "pre-autorizado",
  ).length;
  const userCount = users.filter((user) => user.rol === "usuario").length;
  const verifiedCount = users.filter((user) => isUserVerified(user)).length;

  // Skeleton de tarjetas de usuario para carga inicial (evitar pantalla en blanco y CLS)
  const renderSkeletonCards = (count = 8) => (
    <div className="grid grid-cols-1 gap-4 [contain-intrinsic-size:600px_900px] [content-visibility:auto] sm:grid-cols-2 sm:gap-5 lg:grid-cols-3 lg:gap-6 xl:grid-cols-4 2xl:grid-cols-5">
      {Array.from({ length: count }).map((_, idx) => (
        <div
          key={idx}
          className="min-h-[220px] animate-pulse rounded-2xl border border-gray-200 bg-white p-4 shadow-sm sm:p-5"
        >
          <div className="mb-4 flex items-center gap-3">
            <div className="h-12 w-12 rounded-full bg-gray-200" />
            <div className="flex-1">
              <div className="mb-2 h-4 w-2/3 rounded bg-gray-200" />
              <div className="h-3 w-1/2 rounded bg-gray-200" />
            </div>
          </div>
          <div className="mb-2 h-3 w-full rounded bg-gray-200" />
          <div className="mb-4 h-3 w-5/6 rounded bg-gray-200" />
          <div className="mt-auto flex gap-2">
            <div className="h-9 w-20 rounded-xl bg-gray-200" />
            <div className="h-9 w-24 rounded-xl bg-gray-200" />
          </div>
        </div>
      ))}
    </div>
  );

  // Filtrar usuarios (memoizado para reducir trabajo en el primer render)
  const filteredUsers = useMemo(() => {
    const list = users
      .filter((user) => {
        // La búsqueda se delega al backend, no filtrar por deferredSearch aquí.
        const matchesSearch = true;

        const matchesRole = roleFilter === "todos" || user.rol === roleFilter;

        const matchesVerification =
          verificationFilter === "todos" ||
          (verificationFilter === "verificado" && isUserVerified(user)) ||
          (verificationFilter === "pendiente" && !isUserVerified(user));

        return matchesSearch && matchesRole && matchesVerification;
      })
      .sort((a, b) => {
        const { key, direction } = sortConfig;
        let aVal = a[key];
        let bVal = b[key];

        if (key === "fechaCreacion") {
          aVal = new Date(
            a.fecha_creacion || a.fechaCreacion || a.created_at || 0,
          );
          bVal = new Date(
            b.fecha_creacion || b.fechaCreacion || b.created_at || 0,
          );
        }

        if (!(aVal instanceof Date)) {
          aVal = String(aVal || "").toLowerCase();
          bVal = String(bVal || "").toLowerCase();
        }

        if (aVal < bVal) return direction === "asc" ? -1 : 1;
        if (aVal > bVal) return direction === "asc" ? 1 : -1;
        return 0;
      });

    return list;
  }, [users, /*deferredSearch,*/ roleFilter, verificationFilter, sortConfig]);

  const confirmRoleChange = async () => {
    try {
      if (!confirmDialog.user?.id || !confirmDialog.newRole) {
        throw new Error("Datos de usuario o rol inválidos");
      }

      await notify.operation(
        () => updateUserRole(confirmDialog.user.id, confirmDialog.newRole),
        {
          loadingMessage: `Actualizando rol de "${confirmDialog.user.usuario}" a ${confirmDialog.newRole}...`,
          successMessage: `Rol de "${confirmDialog.user.usuario}" actualizado a ${confirmDialog.newRole}`,
          errorMessage: "Error al cambiar el rol del usuario",
          loadingTitle: "Actualizando usuario",
          successTitle: "Usuario actualizado",
          errorTitle: "Error al actualizar",
        },
      );

      setConfirmDialog({ isOpen: false, type: "", user: null, newRole: null });
      setShowActionMenu(null);
      // Actualizar estadísticas después del cambio
      fetchStats();
    } catch (error) {
      console.error("Error al cambiar el rol del usuario:", error);
      // El error ya se maneja en notify.operation
    }
  };

  // Eliminación (soft delete) de usuario con notificaciones unificadas
  const handleDeleteUser = async (id) => {
    if (!id) {
      console.error("handleDeleteUser: id inválido", id);
      notify.error("ID de usuario inválido", { title: "Error" });
      return;
    }
    try {
      await notify.operation(() => deleteUser(id), {
        loadingMessage: "Moviendo usuario a la papelera...",
        successMessage: "Usuario movido a la papelera",
        errorMessage: "Error al eliminar el usuario",
        loadingTitle: "Eliminando",
        successTitle: "Eliminado",
        errorTitle: "Error",
      });
      // Cerrar diálogo y limpiar selección
      setConfirmDialog({ isOpen: false, type: "", user: null, newRole: null });
      setShowActionMenu(null);
      // Actualizar estadísticas porque cambia el total
      fetchStats();
    } catch (e) {
      console.error("Error en handleDeleteUser:", e);
    }
  };

  const handleRoleChange = (user, newRole) => {
    // Validación de datos
    if (!user || !user.id) {
      console.error("Usuario inválido o sin ID:", user);
      notify.error("Error: Usuario inválido", { title: "Error de validación" });
      return;
    }

    if (!newRole) {
      console.error("Rol inválido:", newRole);
      notify.error("Error: Rol inválido", { title: "Error de validación" });
      return;
    }

    if (newRole === "admin") {
      setConfirmDialog({
        isOpen: true,
        type: "role-admin",
        user,
        newRole,
      });
      return; // esperar confirmación antes de continuar
    }

    // Confirmación directa para otros roles sin diálogo especial
    setConfirmDialog({
      isOpen: true,
      type: "role-change",
      user,
      newRole,
    });
  };

  const getRoleColor = (role) => {
    switch (role) {
      case "admin":
        return "bg-red-100 text-red-800 border-red-200";
      case "pre-autorizado":
        return "bg-orange-100 text-orange-800 border-orange-200";
      default:
        return "bg-blue-100 text-blue-800 border-blue-200";
    }
  };

  const getRoleIcon = (role) => {
    switch (role) {
      case "admin":
        return <FiShield className="h-3 w-3" />;
      case "pre-autorizado":
        return <FiUsers className="h-3 w-3" />;
      default:
        return <FiUser className="h-3 w-3" />;
    }
  };

  useEffect(() => {
    // Evitar setSearch redundante que causaría un segundo fetch inmediato.
    if ((deferredSearch || "") !== (search || "")) {
      setSearch(deferredSearch || "");
    }
  }, [deferredSearch, setSearch, search]);

  return (
    <div className="min-h-screen bg-gray-50 p-2 sm:p-4 md:p-5 lg:p-6 xl:p-8">
      <div className="mx-auto max-w-7xl">
        <AdminHeaderCard
          title="Gestión de Usuarios"
          loading={isInitialLoading}
          description={
            !isInitialLoading && "Administra todos los usuarios del sistema"
          }
          persistentGlass
          actions={
            <button
              onClick={() => {
                refresh();
              }}
              className={`group relative flex items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-semibold whitespace-nowrap transition-all sm:text-base ${
                loading
                  ? "border border-gray-200 bg-gray-100 text-gray-400"
                  : "border border-white/60 bg-white/70 text-gray-700 shadow-sm hover:bg-white/90 hover:shadow"
              }`}
              disabled={loading}
            >
              <FiRefreshCw
                className={`h-4 w-4 sm:h-5 sm:w-5 ${loading ? "animate-spin" : "transition-transform duration-700 group-hover:rotate-180"}`}
              />
              <span>Actualizar</span>
            </button>
          }
        />

        {/* Contenedor principal unificado */}
        <div className="mb-4 rounded-xl border border-white/40 bg-gradient-to-br from-white/95 via-purple-50/30 to-blue-50/30 p-3 shadow-lg backdrop-blur-sm sm:mb-6 sm:rounded-2xl sm:p-4 lg:p-6">
          <div className="space-y-3 sm:space-y-4">
            {/* Búsqueda principal */}
            <div className="relative">
              <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3 sm:pl-4">
                <FiSearch className="text-base text-purple-400 sm:text-lg" />
              </div>
              <input
                placeholder="Buscar por usuario, email o rol..."
                className="duración-200 w-full rounded-lg border border-purple-200 bg-purple-50/50 py-3 pr-3 pl-10 text-sm font-medium shadow-md transition-all focus:border-purple-500 focus:shadow-lg focus:ring-2 focus:ring-purple-500 sm:rounded-xl sm:py-4 sm:pr-4 sm:pl-12"
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>

            <div className="flex flex-col gap-3">
              {/* Controles móviles */}
              <div className="grid grid-cols-2 gap-2 md:hidden">
                <button
                  onClick={() => setIsFiltersOpen(!isFiltersOpen)}
                  className={`flex items-center justify-center gap-2 rounded-lg px-3 py-3 text-xs font-medium transition ${
                    isFiltersOpen
                      ? "border border-blue-200 bg-blue-100 text-blue-700"
                      : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                  }`}
                >
                  <FiFilter className="h-4 w-4" />
                  <span>Filtros</span>
                </button>
                <button
                  onClick={() => setIsSortMenuOpen(!isSortMenuOpen)}
                  className={`flex items-center justify-center gap-2 rounded-lg px-3 py-3 text-xs font-medium transition ${
                    isSortMenuOpen
                      ? "border border-blue-200 bg-blue-100 text-blue-700"
                      : "bg-gray-100 text-gray-700 hover:bg-gray-200"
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

              {/* Estadísticas móviles (mejoradas) */}
              <div className="grid grid-cols-2 gap-3 md:hidden">
                <div
                  className="rounded-xl bg-gradient-to-r from-red-500 to-red-600 p-3 text-white shadow-md"
                  aria-label="Administradores"
                >
                  <div className="flex items-center gap-2">
                    <FiShield className="h-4 w-4 opacity-95" />
                    <span className="text-xs font-medium">Administradores</span>
                  </div>
                  <div className="mt-1 text-2xl leading-none font-extrabold tabular-nums">
                    {isInitialLoading ? (
                      <div className="h-7 w-8 animate-pulse rounded bg-white/30" />
                    ) : (
                      <span className="inline-block w-8 text-center">
                        {adminCount}
                      </span>
                    )}
                  </div>
                </div>
                <div
                  className="rounded-xl bg-gradient-to-r from-orange-500 to-amber-600 p-3 text-white shadow-md"
                  aria-label="Pre-autorizados"
                >
                  <div className="flex items-center gap-2">
                    <FiClock className="h-4 w-4 animate-pulse opacity-95" />
                    <span className="text-xs font-medium">Pre-autorizados</span>
                  </div>
                  <div className="mt-1 text-2xl leading-none font-extrabold tabular-nums">
                    {isInitialLoading ? (
                      <div className="h-7 w-8 animate-pulse rounded bg-white/30" />
                    ) : (
                      <span className="inline-block w-8 text-center">
                        {preAuthCount}
                      </span>
                    )}
                  </div>
                </div>
                <div
                  className="rounded-xl bg-gradient-to-r from-blue-500 to-indigo-600 p-3 text-white shadow-md"
                  aria-label="Usuarios"
                >
                  <div className="flex items-center gap-2">
                    <FiUsers className="h-4 w-4 opacity-95" />
                    <span className="text-xs font-medium">Usuarios</span>
                  </div>
                  <div className="mt-1 text-2xl leading-none font-extrabold tabular-nums">
                    {isInitialLoading ? (
                      <div className="h-7 w-8 animate-pulse rounded bg-white/30" />
                    ) : (
                      <span className="inline-block w-8 text-center">
                        {userCount}
                      </span>
                    )}
                  </div>
                </div>
                <div
                  className="rounded-xl bg-gradient-to-r from-green-500 to-emerald-600 p-3 text-white shadow-md"
                  aria-label="Verificados"
                >
                  <div className="flex items-center gap-2">
                    <FiCheckCircle className="h-4 w-4 opacity-95" />
                    <span className="text-xs font-medium">Verificados</span>
                  </div>
                  <div className="mt-1 text-2xl leading-none font-extrabold tabular-nums">
                    {isInitialLoading ? (
                      <div className="h-7 w-8 animate-pulse rounded bg-white/30" />
                    ) : (
                      <span className="inline-block w-8 text-center">
                        {verifiedCount}
                      </span>
                    )}
                  </div>
                </div>
              </div>

              {/* Controles desktop */}
              <div className="hidden gap-3 md:flex md:flex-col md:items-center md:justify-between lg:flex-row lg:gap-0">
                <div className="grid w-full grid-cols-2 gap-2 lg:w-auto">
                  <button
                    onClick={() => setIsFiltersOpen(!isFiltersOpen)}
                    className={`flex items-center justify-center gap-2 rounded-xl px-3 py-3 text-xs font-medium transition lg:px-4 lg:text-sm ${
                      isFiltersOpen
                        ? "border border-blue-200 bg-blue-100 text-blue-700"
                        : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                    }`}
                  >
                    <FiFilter className="h-3 w-3 lg:h-4 lg:w-4" />
                    <span className="hidden lg:inline">Filtros avanzados</span>
                    <span className="lg:hidden">Filtros</span>
                  </button>
                  <button
                    onClick={() => setIsSortMenuOpen(!isSortMenuOpen)}
                    className={`flex items-center justify-center gap-2 rounded-xl px-3 py-3 text-xs font-medium transition lg:px-4 lg:text-sm ${
                      isSortMenuOpen
                        ? "border border-blue-200 bg-blue-100 text-blue-700"
                        : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                    }`}
                  >
                    {sortConfig.direction === "asc" ? (
                      <FiArrowUp className="h-3 w-3 lg:h-4 lg:w-4" />
                    ) : (
                      <FiArrowDown className="h-3 w-3 lg:h-4 lg:w-4" />
                    )}
                    <span>Ordenar</span>
                  </button>
                </div>

                <div className="flex flex-wrap gap-2 lg:gap-3">
                  <div className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-red-500 to-red-600 px-3 py-2.5 text-xs font-medium text-white shadow-md lg:px-4 lg:text-sm">
                    <FiShield className="h-3 w-3 lg:h-4 lg:w-4" />
                    {isInitialLoading ? (
                      <div className="h-5 w-6 animate-pulse rounded bg-white/30" />
                    ) : (
                      <span className="inline-block w-6 text-center font-bold tabular-nums">
                        {adminCount}
                      </span>
                    )}
                    <span className="hidden sm:inline">administradores</span>
                    <span className="sm:hidden">admin</span>
                  </div>
                  <div className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-orange-500 to-amber-600 px-3 py-2.5 text-xs font-medium text-white shadow-md lg:px-4 lg:text-sm">
                    <div className="h-2 w-2 animate-pulse rounded-full bg-white"></div>
                    {isInitialLoading ? (
                      <div className="h-5 w-6 animate-pulse rounded bg-white/30" />
                    ) : (
                      <span className="inline-block w-6 text-center font-bold tabular-nums">
                        {preAuthCount}
                      </span>
                    )}
                    <span className="hidden sm:inline">pre-autorizados</span>
                    <span className="sm:hidden">pre-auth</span>
                  </div>
                  <div className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-blue-500 to-indigo-600 px-3 py-2.5 text-xs font-medium text-white shadow-md lg:px-4 lg:text-sm">
                    <FiCheckCircle className="h-3 w-3 lg:h-4 lg:w-4" />
                    {isInitialLoading ? (
                      <div className="h-5 w-6 animate-pulse rounded bg-white/30" />
                    ) : (
                      <span className="inline-block w-6 text-center font-bold tabular-nums">
                        {userCount}
                      </span>
                    )}
                    <span className="hidden sm:inline">usuarios</span>
                    <span className="sm:hidden">users</span>
                  </div>
                  <div className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-green-500 to-emerald-600 px-3 py-2.5 text-xs font-medium text-white shadow-md lg:px-4 lg:text-sm">
                    <FiCheckCircle className="h-3 w-3 lg:h-4 lg:w-4" />
                    {isInitialLoading ? (
                      <div className="h-5 w-6 animate-pulse rounded bg-white/30" />
                    ) : (
                      <span className="inline-block w-6 text-center font-bold tabular-nums">
                        {verifiedCount}
                      </span>
                    )}
                    <span className="hidden sm:inline">verificados</span>
                    <span className="sm:hidden">verified</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Menú de ordenamiento */}
          {isSortMenuOpen && (
            <div className="mt-3 rounded-lg bg-gray-50 p-3 sm:mt-4 sm:rounded-xl sm:p-4">
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                <button
                  className={`flex items-center justify-center gap-2 rounded-lg px-3 py-2.5 text-sm font-medium transition ${
                    sortConfig.key === "usuario"
                      ? "bg-blue-100 text-blue-700"
                      : "bg-white text-gray-700 hover:bg-gray-100"
                  }`}
                  onClick={() => handleSort("usuario")}
                >
                  <span>Usuario</span>
                  {sortConfig.key === "usuario" &&
                    (sortConfig.direction === "asc" ? (
                      <FiArrowUp className="h-3 w-3" />
                    ) : (
                      <FiArrowDown className="h-3 w-3" />
                    ))}
                </button>
                <button
                  className={`transición flex items-center justify-center gap-2 rounded-lg px-3 py-2.5 text-sm font-medium ${
                    sortConfig.key === "correo"
                      ? "bg-blue-100 text-blue-700"
                      : "bg-white text-gray-700 hover:bg-gray-100"
                  }`}
                  onClick={() => handleSort("correo")}
                >
                  <span>Email</span>
                  {sortConfig.key === "correo" &&
                    (sortConfig.direction === "asc" ? (
                      <FiArrowUp className="h-3 w-3" />
                    ) : (
                      <FiArrowDown className="h-3 w-3" />
                    ))}
                </button>
                <button
                  className={`transición flex items-center justify-center gap-2 rounded-lg px-3 py-2.5 text-sm font-medium ${
                    sortConfig.key === "rol"
                      ? "bg-blue-100 text-blue-700"
                      : "bg-white text-gray-700 hover:bg-gray-100"
                  }`}
                  onClick={() => handleSort("rol")}
                >
                  <span>Rol</span>
                  {sortConfig.key === "rol" &&
                    (sortConfig.direction === "asc" ? (
                      <FiArrowUp className="h-3 w-3" />
                    ) : (
                      <FiArrowDown className="h-3 w-3" />
                    ))}
                </button>
              </div>
            </div>
          )}

          {/* Filtros avanzados */}
          {isFiltersOpen && (
            <div className="mt-3 rounded-lg bg-gradient-to-br from-white via-purple-50/40 to-blue-50/40 p-3 sm:mt-4 sm:rounded-xl sm:p-4 lg:rounded-2xl lg:p-6">
              <div className="mb-3 flex items-center justify-between sm:mb-4 lg:mb-6">
                <h3 className="text-sm font-semibold text-gray-800 sm:text-base lg:text-xl">
                  Filtros avanzados
                </h3>
                <button
                  onClick={() => setIsFiltersOpen(false)}
                  className="rounded-full p-2 transition hover:bg-gray-200"
                >
                  <FiX className="h-4 w-4 text-gray-500 sm:h-5 sm:w-5" />
                </button>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:gap-5 lg:grid-cols-2 lg:gap-6 xl:grid-cols-3">
                {/* Filtro por rol */}
                <div>
                  <label className="mb-2 block text-sm font-medium text-gray-700 lg:mb-3">
                    <FiUsers className="mr-1 inline h-4 w-4" />
                    Rol de Usuario
                  </label>
                  <select
                    value={roleFilter}
                    onChange={(e) => setRoleFilter(e.target.value)}
                    className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm focus:border-transparent focus:ring-2 focus:ring-blue-500 lg:rounded-xl lg:py-3 lg:text-base"
                  >
                    <option value="todos">Todos los roles</option>
                    <option value="admin">Administradores</option>
                    <option value="pre-autorizado">Pre-autorizados</option>
                    <option value="usuario">Usuarios estándar</option>
                  </select>
                </div>

                {/* Filtro por verificación */}
                <div>
                  <label className="mb-2 block text-sm font-medium text-gray-700 lg:mb-3">
                    <FiCheckCircle className="mr-1 inline h-4 w-4" />
                    Estado de Verificación
                  </label>
                  <select
                    value={verificationFilter}
                    onChange={(e) => setVerificationFilter(e.target.value)}
                    className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm focus:border-transparent focus:ring-2 focus:ring-blue-500 lg:rounded-xl lg:py-3 lg:text-base"
                  >
                    <option value="todos">Todos los estados</option>
                    <option value="verificado">Email verificado</option>
                    <option value="pendiente">No verificados</option>
                  </select>
                </div>

                {/* Filtro por ordenamiento */}
                <div>
                  <label className="mb-2 block text-sm font-medium text-gray-700 lg:mb-3">
                    <FiTrendingUp className="mr-1 inline h-4 w-4" />
                    Ordenar por
                  </label>
                  <select
                    value={`${sortConfig.key}-${sortConfig.direction}`}
                    onChange={(e) => {
                      const [key, direction] = e.target.value.split("-");
                      setSortConfig({ key, direction });
                    }}
                    className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm focus:border-transparent focus:ring-2 focus:ring-blue-500 lg:rounded-xl lg:py-3 lg:text-base"
                  >
                    <option value="usuario-asc">Usuario (A-Z)</option>
                    <option value="usuario-desc">Usuario (Z-A)</option>
                    <option value="correo-asc">Email (A-Z)</option>
                    <option value="correo-desc">Email (Z-A)</option>
                    <option value="rol-asc">Rol (A-Z)</option>
                    <option value="rol-desc">Rol (Z-A)</option>
                    <option value="fechaCreacion-desc">Más recientes</option>
                    <option value="fechaCreacion-asc">Más antiguos</option>
                  </select>
                </div>
              </div>

              {/* Botones de acción de filtros */}
              <div className="mt-4 flex flex-col items-center justify-between gap-3 border-t border-gray-200 pt-4 lg:mt-6 lg:flex-row lg:gap-4 lg:pt-6">
                <div className="order-2 text-center text-sm text-gray-600 lg:order-1 lg:text-left lg:text-base">
                  <span className="font-semibold text-blue-600">
                    {filteredUsers.length}
                  </span>
                  <span>
                    {" "}
                    usuario{filteredUsers.length !== 1 ? "s" : ""} encontrado
                    {filteredUsers.length !== 1 ? "s" : ""}
                  </span>
                  <span className="ml-2 text-gray-500">
                    de {users.length} total
                  </span>
                </div>
                <div className="order-1 flex w-full gap-3 lg:order-2 lg:w-auto lg:gap-4">
                  <button
                    onClick={clearFilters}
                    className="duración-200 flex-1 rounded-lg bg-gradient-to-r from-gray-100 to-gray-200 px-4 py-2.5 text-sm font-medium text-gray-700 shadow-sm transition-all hover:from-gray-200 hover:to-gray-300 hover:shadow-md lg:flex-none lg:rounded-xl lg:px-6 lg:py-3 lg:text-base"
                  >
                    Limpiar todo
                  </button>
                  <button
                    onClick={() => setIsFiltersOpen(false)}
                    className="duración-200 flex flex-1 items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-blue-600 to-indigo-700 px-4 py-2.5 text-sm font-medium text-white shadow-lg transition-all hover:from-blue-700 hover:to-indigo-800 hover:shadow-xl lg:flex-none lg:rounded-xl lg:px-6 lg:py-3 lg:text-base"
                  >
                    <FiFilter className="h-4 w-4" />
                    Aplicar filtros
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Filtros Rápidos - Mejorado para móvil */}
        <section
          className="mb-4 rounded-xl border border-gray-100 bg-gradient-to-r from-white via-gray-50 to-white p-3 shadow-lg sm:mb-6 sm:rounded-2xl sm:p-4 lg:p-5"
          aria-labelledby="filtros-rapidos-usuarios"
        >
          <div className="space-y-3 sm:space-y-4">
            {/* Header de filtros */}
            <div className="flex flex-wrap items-center justify-between gap-2 sm:gap-3">
              <div className="flex items-center gap-2 sm:gap-3">
                <div className="h-4 w-1 rounded-full bg-gradient-to-b from-purple-500 to-indigo-600 sm:h-6"></div>
                <h2
                  id="filtros-rapidos-usuarios"
                  className="text-xs font-semibold text-gray-800 sm:text-sm"
                >
                  Filtros Rápidos
                </h2>
              </div>
            </div>

            {/* Filtros principales */}
            <div
              className="flex flex-col flex-wrap gap-2 sm:flex-row sm:gap-3"
              role="group"
              aria-labelledby="filtros-rapidos-usuarios"
            >
              <button
                onClick={() => {
                  setRoleFilter("todos");
                  setVerificationFilter("todos");
                  setIsFiltersOpen(false);
                }}
                aria-pressed={
                  roleFilter === "todos" && verificationFilter === "todos"
                }
                aria-label="Mostrar todos los usuarios sin filtros"
                className={`group duración-200 relative rounded-lg px-3 py-2 text-xs font-medium transition-all sm:rounded-xl sm:px-4 sm:py-2.5 sm:text-sm ${
                  roleFilter === "todos" && verificationFilter === "todos"
                    ? "bg-gradient-to-r from-purple-500 to-indigo-600 text-white shadow-lg"
                    : "border border-gray-200 bg-white text-gray-600 hover:border-purple-200 hover:bg-purple-50 hover:text-purple-700"
                }`}
              >
                <div className="flex items-center justify-center gap-2">
                  <FiUsers className="h-3 w-3 sm:h-4 sm:w-4" />
                  <span className="hidden sm:inline">Todos</span>
                  <span className="sm:hidden">Todos</span>
                </div>
              </button>

              <button
                onClick={() => {
                  setRoleFilter("admin");
                  setVerificationFilter("todos");
                  setIsFiltersOpen(false);
                }}
                aria-pressed={roleFilter === "admin"}
                aria-label="Mostrar solo administradores"
                className={`group duración-200 relative rounded-lg px-3 py-2 text-xs font-medium transition-all sm:rounded-xl sm:px-4 sm:py-2.5 sm:text-sm ${
                  roleFilter === "admin"
                    ? "bg-gradient-to-r from-red-500 to-red-600 text-white shadow-lg"
                    : "border border-gray-200 bg-white text-gray-600 hover:border-red-200 hover:bg-red-50 hover:text-red-700"
                }`}
              >
                <div className="flex items-center justify-center gap-2">
                  <FiShield className="h-3 w-3 sm:h-4 sm:w-4" />
                  <span className="hidden sm:inline">Administradores</span>
                  <span className="sm:hidden">Admin</span>
                </div>
              </button>

              <button
                onClick={() => {
                  setRoleFilter("pre-autorizado");
                  setVerificationFilter("todos");
                  setIsFiltersOpen(false);
                }}
                aria-pressed={roleFilter === "pre-autorizado"}
                aria-label="Mostrar solo usuarios pre-autorizados"
                className={`group duración-200 relative rounded-lg px-3 py-2 text-xs font-medium transition-all sm:rounded-xl sm:px-4 sm:py-2.5 sm:text-sm ${
                  roleFilter === "pre-autorizado"
                    ? "bg-gradient-to-r from-orange-500 to-amber-600 text-white shadow-lg"
                    : "border border-gray-200 bg-white text-gray-600 hover:border-orange-200 hover:bg-orange-50 hover:text-orange-700"
                }`}
              >
                <div className="flex items-center justify-center gap-2">
                  <FiClock className="h-3 w-3 sm:h-4 sm:w-4" />
                  <span className="hidden sm:inline">Pre-autorizados</span>
                  <span className="sm:hidden">Pre-auth</span>
                </div>
              </button>

              <button
                onClick={() => {
                  setRoleFilter("usuario");
                  setVerificationFilter("todos");
                  setIsFiltersOpen(false);
                }}
                aria-pressed={roleFilter === "usuario"}
                aria-label="Mostrar solo usuarios regulares"
                className={`group duración-200 relative rounded-lg px-3 py-2 text-xs font-medium transition-all sm:rounded-xl sm:px-4 sm:py-2.5 sm:text-sm ${
                  roleFilter === "usuario"
                    ? "bg-gradient-to-r from-blue-500 to-indigo-600 text-white shadow-lg"
                    : "border border-gray-200 bg-white text-gray-600 hover:border-blue-200 hover:bg-blue-50 hover:text-blue-700"
                }`}
              >
                <div className="flex items-center justify-center gap-2">
                  <FiUser className="h-3 w-3 sm:h-4 sm:w-4" />
                  <span className="hidden sm:inline">Usuarios</span>
                  <span className="sm:hidden">User</span>
                </div>
              </button>
            </div>

            {/* Filtros por verificación */}
            <div className="space-y-2 sm:space-y-3">
              <div className="flex items-center gap-2">
                <FiCheckCircle className="h-3 w-3 text-green-500 sm:h-4 sm:w-4" />
                <span className="text-xs font-medium text-gray-700 sm:text-sm">
                  Estado de Verificación:
                </span>
              </div>

              <div className="flex flex-wrap gap-2 sm:gap-3">
                <button
                  onClick={() => {
                    setVerificationFilter("verificado");
                    setIsFiltersOpen(false);
                  }}
                  aria-pressed={verificationFilter === "verificado"}
                  aria-label="Mostrar solo usuarios verificados"
                  className={`duración-200 rounded-lg px-3 py-2 text-xs font-medium transition-all sm:rounded-xl sm:px-4 sm:py-2.5 sm:text-sm ${
                    verificationFilter === "verificado"
                      ? "bg-gradient-to-r from-green-500 to-emerald-600 text-white shadow-lg"
                      : "border border-gray-200 bg-white text-gray-600 hover:border-green-200 hover:bg-green-50 hover:text-green-700"
                  }`}
                >
                  <div className="flex items-center justify-center gap-2">
                    <FiCheckCircle className="h-3 w-3 sm:h-4 sm:w-4" />
                    <span>Verificados</span>
                  </div>
                </button>

                <button
                  onClick={() => {
                    setVerificationFilter("pendiente");
                    setIsFiltersOpen(false);
                  }}
                  aria-pressed={verificationFilter === "pendiente"}
                  aria-label="Mostrar solo usuarios no verificados"
                  className={`duración-200 rounded-lg px-3 py-2 text-xs font-medium transition-all sm:rounded-xl sm:px-4 sm:py-2.5 sm:text-sm ${
                    verificationFilter === "pendiente"
                      ? "bg-gradient-to-r from-yellow-500 to-orange-600 text-white shadow-lg"
                      : "border border-gray-200 bg-white text-gray-600 hover:border-yellow-200 hover:bg-yellow-50 hover:text-yellow-700"
                  }`}
                >
                  <div className="flex items-center justify-center gap-2">
                    <FiClock className="h-3 w-3 sm:h-4 sm:w-4" />
                    <span>No verificados</span>
                  </div>
                </button>
              </div>
            </div>

            {/* Botón Limpiar filtros al fondo de la sección */}
            {(searchTerm ||
              roleFilter !== "todos" ||
              verificationFilter !== "todos") && (
              <div className="border-t border-gray-200 pt-2 sm:pt-2">
                <button
                  onClick={clearFilters}
                  aria-label="Limpiar todos los filtros aplicados"
                  className="duración-200 flex w-full items-center justify-center gap-2 rounded-lg border border-red-200 bg-gradient-to-r from-red-50 to-pink-50 px-3 py-2 text-xs font-medium text-red-600 transition-all hover:border-red-300 hover:from-red-100 hover:to-pink-100 sm:rounded-xl sm:px-4 sm:py-2.5 sm:text-sm"
                >
                  <FiX className="h-3 w-3 sm:h-4 sm:w-4" />
                  <span className="hidden sm:inline">Limpiar filtros</span>
                  <span className="sm:hidden">Limpiar</span>
                </button>
              </div>
            )}
          </div>
        </section>

        {/* Lista de usuarios */}
        <div className="rounded-xl sm:rounded-2xl">
          {!isInitialized || loading ? (
            // Mientras no se haya completado la primera carga o haya una petición activa: skeleton
            renderSkeletonCards(10)
          ) : filteredUsers.length > 0 ? (
            <>
              <Suspense fallback={renderSkeletonCards(8)}>
                <div className="grid grid-cols-1 gap-4 [contain-intrinsic-size:600px_900px] [content-visibility:auto] sm:grid-cols-2 sm:gap-5 lg:grid-cols-3 lg:gap-6 xl:grid-cols-4 2xl:grid-cols-5">
                  {filteredUsers.map((user) => (
                    <UserCard
                      key={user.id}
                      user={user}
                      currentUser={currentUser}
                      showActionMenu={showActionMenu}
                      setShowActionMenu={setShowActionMenu}
                      handleRoleChange={handleRoleChange}
                      setConfirmDialog={setConfirmDialog}
                      getRoleColor={getRoleColor}
                      getRoleIcon={getRoleIcon}
                      loading={loading}
                    />
                  ))}
                </div>
              </Suspense>

              {/* Paginación */}
              <Pagination
                currentPage={page}
                totalPages={totalPages}
                totalItems={totalItems || users.length}
                itemsPerPage={limit}
                onPageChange={goToPage}
              />
            </>
          ) : (
            // Estado vacío (solo cuando ya se inicializó y no hay resultados)
            <div className="rounded-2xl border border-gray-200 bg-gradient-to-br from-white via-gray-50 to-white p-6 text-center shadow-xl sm:rounded-3xl sm:p-8 lg:p-12">
              <div className="mx-auto max-w-md">
                {/* Icono central con animación */}
                <div className="relative mb-4 inline-flex h-20 w-20 items-center justify-center rounded-full bg-gradient-to-br from-blue-100 to-indigo-100 text-blue-500 sm:mb-6 sm:h-24 sm:w-24">
                  <FiUsers className="h-10 w-10 sm:h-12 sm:w-12" />
                  <div className="absolute inset-0 animate-ping rounded-full bg-gradient-to-br from-blue-500/20 to-indigo-500/20"></div>
                </div>

                <h3 className="mb-3 text-xl font-bold text-indigo-700 sm:mb-4 sm:text-2xl lg:text-3xl">
                  No se encontraron usuarios
                </h3>

                <p className="mb-6 text-sm leading-relaxed text-gray-600 sm:mb-8 sm:text-base">
                  {deferredSearch
                    ? `No hay resultados para "${deferredSearch}".`
                    : roleFilter !== "todos"
                      ? `No hay usuarios con el rol "${roleFilter}".`
                      : verificationFilter !== "todos"
                        ? `No hay usuarios ${verificationFilter === "verificado" ? "verificados" : "no verificados"}.`
                        : "Parece que no hay usuarios disponibles."}{" "}
                  Intenta ajustar los filtros de búsqueda o verifica que haya
                  usuarios registrados.
                </p>

                {/* Filtros aplicados */}
                {(deferredSearch ||
                  roleFilter !== "todos" ||
                  verificationFilter !== "todos") && (
                  <div className="mb-6 rounded-xl border border-gray-200 bg-gradient-to-r from-gray-50 to-blue-50 p-4 sm:mb-8 sm:rounded-2xl sm:p-6">
                    <p className="mb-2 text-xs font-semibold text-gray-700 sm:mb-3 sm:text-sm">
                      FILTROS APLICADOS
                    </p>
                    <div className="flex flex-wrap justify-center gap-1 sm:gap-2">
                      {deferredSearch && (
                        <span className="rounded-lg bg-gradient-to-r from-blue-500 to-indigo-600 px-2 py-1 text-xs font-medium text-white shadow-md sm:rounded-xl sm:px-3 sm:py-2">
                          <span className="hidden sm:inline">Búsqueda: "</span>
                          {deferredSearch}
                          <span className="hidden sm:inline">"</span>
                        </span>
                      )}
                      {roleFilter !== "todos" && (
                        <span className="rounded-lg bg-gradient-to-r from-orange-500 to-red-600 px-2 py-1 text-xs font-medium text-white shadow-md sm:rounded-xl sm:px-3 sm:py-2">
                          <span className="hidden sm:inline">Rol: </span>
                          {roleFilter}
                        </span>
                      )}
                      {verificationFilter !== "todos" && (
                        <span
                          className={`bg-gradient-to-r px-2 py-1 sm:px-3 sm:py-2 ${verificationFilter === "pendiente" ? "from-yellow-500 to-orange-600" : "from-green-500 to-emerald-600"} rounded-lg text-xs font-medium text-white shadow-md sm:rounded-xl`}
                        >
                          <span className="hidden sm:inline">Estado: </span>
                          {verificationFilter === "pendiente"
                            ? "no verificados"
                            : verificationFilter}
                        </span>
                      )}
                    </div>
                  </div>
                )}

                {/* Botones de acción */}
                <div className="flex flex-col justify-center gap-3 sm:flex-row sm:gap-4">
                  <button
                    onClick={() => {
                      setSearchTerm("");
                      setRoleFilter("todos");
                      setVerificationFilter("todos");
                    }}
                    className="group transición-all duración-300 transform rounded-xl bg-gradient-to-r from-gray-100 to-gray-200 px-4 py-2.5 text-sm font-semibold text-gray-700 shadow-md hover:-translate-y-1 hover:from-gray-200 hover:to-gray-300 hover:shadow-lg sm:rounded-2xl sm:px-6 sm:py-3 sm:text-base"
                  >
                    <span className="flex items-center justify-center gap-2">
                      <FiX className="transición-transform duración-200 h-4 w-4 group-hover:rotate-90" />
                      <span className="hidden sm:inline">Limpiar filtros</span>
                      <span className="sm:hidden">Limpiar</span>
                    </span>
                  </button>

                  <button
                    onClick={() => {
                      refresh(); // Actualizar lista sin notificaciones
                    }}
                    className="group transición-all duración-300 transform rounded-xl bg-gradient-to-r from-blue-600 to-indigo-700 px-4 py-2.5 text-sm font-semibold text-white shadow-lg hover:-translate-y-1 hover:from-blue-700 hover:to-indigo-800 hover:shadow-xl sm:rounded-2xl sm:px-6 sm:py-3 sm:text-base"
                  >
                    <span className="flex items-center justify-center gap-2">
                      <FiRefreshCw className="transición-transform duración-300 h-4 w-4 group-hover:rotate-180" />
                      <span className="hidden sm:inline">Actualizar lista</span>
                      <span className="sm:hidden">Actualizar</span>
                    </span>
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Modal de confirmación */}
        <Suspense fallback={null}>
          <ConfirmDialog
            isOpen={confirmDialog.isOpen}
            onClose={() =>
              setConfirmDialog({
                isOpen: false,
                type: "",
                user: null,
                newRole: null,
              })
            }
            onConfirm={() => {
              if (confirmDialog.type === "delete") {
                handleDeleteUser(confirmDialog.user.id);
              } else if (
                confirmDialog.type === "role-admin" ||
                confirmDialog.type === "role-change"
              ) {
                confirmRoleChange();
              }
            }}
            title={
              confirmDialog.type === "role-admin"
                ? "Advertencia: Rol Administrador"
                : confirmDialog.type === "role-change"
                  ? "Confirmar cambio de rol"
                  : "Mover a papelera"
            }
            message={
              confirmDialog.type === "role-admin"
                ? `⚠️ Estás a punto de otorgar permisos de ADMINISTRADOR a "${confirmDialog.user?.usuario}". Los administradores tienen acceso completo al sistema, incluyendo la gestión de otros usuarios, paquetes y configuraciones críticas. ¿Estás seguro de continuar?`
                : confirmDialog.type === "role-change"
                  ? `¿Seguro que quieres cambiar el rol de "${confirmDialog.user?.usuario}" a ${confirmDialog.newRole}? Se aplicarán los permisos correspondientes de inmediato.`
                  : `¿Estás seguro de que quieres mover al usuario "${confirmDialog.user?.usuario}" a la papelera? Podrás restaurarlo desde la sección de papelera.`
            }
            confirmText={
              confirmDialog.type === "role-admin"
                ? "Sí, hacer administrador"
                : confirmDialog.type === "role-change"
                  ? "Sí, cambiar rol"
                  : "Mover a papelera"
            }
            cancelText="Cancelar"
            type={
              confirmDialog.type === "role-admin"
                ? "warning"
                : confirmDialog.type === "role-change"
                  ? "info"
                  : "danger"
            }
            itemName={confirmDialog.user?.usuario}
          />
        </Suspense>
      </div>
    </div>
  );
};

export default AdminUsersPage;
