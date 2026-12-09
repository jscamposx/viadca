import { useEffect, useRef, useState } from "react";
import type { UsuarioDeAdmin } from "@/features/admin/adminTypes";

/** El dialogo de confirmacion que abre la tarjeta. */
type DialogoDeUsuario = {
  isOpen: boolean;
  type: "delete";
  user: UsuarioDeAdmin;
};
import {
  FiUser,
  FiMoreVertical,
  FiShield,
  FiClock,
  FiTrash2,
  FiCheckCircle,
  FiCalendar,
} from "react-icons/fi";

const UserCard = ({
  user,
  currentUser,
  handleRoleChange,
  setConfirmDialog,
  loading,
}: {
  user: UsuarioDeAdmin;
  currentUser?: UsuarioDeAdmin | null;
  handleRoleChange: (user: UsuarioDeAdmin, rol: string) => void;
  setConfirmDialog: (dialogo: DialogoDeUsuario) => void;
  loading?: boolean;
}) => {
  // Referencias (menú eliminado)
  const menuRef = useRef<HTMLDivElement | null>(null);
  const menuBtnRef = useRef<HTMLButtonElement | null>(null);
  const [roleMenuOpen, setRoleMenuOpen] = useState(false);

  // Helpers UI
  const getInitials = (name?: string | null) => {
    if (!name) return "U";
    const parts = String(name).trim().split(" ").filter(Boolean);
    if (parts.length === 1) return (parts[0] ?? "").charAt(0).toUpperCase();
    return (
      (parts[0] ?? "").charAt(0) + (parts[1] ? parts[1].charAt(0) : "")
    ).toUpperCase();
  };

  const getRoleLabel = (role?: string | null) => {
    switch (role) {
      case "admin":
        return "Administrador";
      case "pre-autorizado":
        return "Pre-autorizado";
      default:
        return "Usuario";
    }
  };

  const formatDate = (dateString?: string | null) => {
    if (!dateString) return "No disponible";

    try {
      const date = new Date(dateString);
      if (isNaN(date.getTime())) return "Fecha inválida";

      return date.toLocaleDateString("es-ES", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      });
    } catch {
      return "Error en fecha";
    }
  };

  const getRegistrationDate = (user: UsuarioDeAdmin) => {
    const dateField =
      user.creadoEn ||
      user.createdAt ||
      user.created_at ||
      user.fechaCreacion ||
      user.fecha_creacion ||
      user.fechaRegistro;
    return formatDate(dateField);
  };

  const isEmailVerified = (user: UsuarioDeAdmin) => {
    return user.email_verificado || user.emailVerificado || user.verificado;
  };

  // Cerrar menú 3 puntos
  useEffect(() => {
    if (!roleMenuOpen) return;
    const onDown = (e: MouseEvent) => {
      const destino = e.target as Node;
      if (
        menuRef.current &&
        !menuRef.current.contains(destino) &&
        !menuBtnRef.current?.contains(destino)
      )
        setRoleMenuOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setRoleMenuOpen(false);
    };
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [roleMenuOpen]);

  // Color del fondo del icono según el rol
  const getRoleIconBg = (role?: string | null) => {
    switch (role) {
      case "admin":
        return "bg-destructive-bg";
      case "pre-autorizado":
        return "bg-warning-bg";
      default:
        return "bg-accent-bg";
    }
  };

  // Truncado elegante de username
  const rawUsername = user.usuario || "";
  const MAX_NAME_LEN = 22;
  const isUsernameTruncated = rawUsername.length > MAX_NAME_LEN;
  const displayUsername = isUsernameTruncated
    ? rawUsername.slice(0, MAX_NAME_LEN) + "…"
    : rawUsername;

  return (
    <div>
      <div className="group flex h-full transform flex-col overflow-visible rounded-card border border-border-subtle bg-card transition-all duration-300 hover:-translate-y-1 sm:rounded-card">
        {/* Header gradiente */}
        <div className="relative bg-accent/10 p-4 pr-14 sm:p-5 sm:pr-16 lg:p-6 lg:pr-20">
          {/* Botón 3 puntos */}
          {user.id !== currentUser?.id && (
            <button
              ref={menuBtnRef}
              onClick={() => setRoleMenuOpen((o) => !o)}
              className="absolute top-2 right-2 z-20 flex h-10 w-10 touch-manipulation items-center justify-center rounded-card border border-border-subtle text-muted backdrop-blur transition-colors hover:bg-card hover:text-accent focus-visible:ring-2 focus-visible:ring-accent/30 focus-visible:outline-none sm:top-3 sm:right-3 sm:h-10 sm:w-10"
              aria-haspopup="true"
              aria-expanded={roleMenuOpen}
              aria-label="Abrir opciones de rol"
              title="Opciones de rol"
            >
              <FiMoreVertical className="h-5 w-5" />
            </button>
          )}
          <div className="flex items-center gap-4">
            {/* Avatar / Ícono */}
            <div
              className={`${getRoleIconBg(user.rol)} flex items-center justify-center rounded-card p-3 transition-all duration-300 sm:p-4`}
            >
              <FiUser className="h-6 w-6 text-white sm:h-7 sm:w-7" />
            </div>
            <div className="min-w-0 flex-1">
              {/* Ajuste de truncado: estructura flex con min-w-0 para evitar encimado */}
              <h3 className="text-lg font-bold text-fg transition-colors duration-200 group-hover:text-accent sm:text-xl">
                <div className="flex min-w-0 items-center gap-2">
                  <span className="relative min-w-0 flex-1" title={rawUsername}>
                    <span className="block truncate pr-2 sm:pr-4">
                      {displayUsername}
                    </span>
                    {isUsernameTruncated && (
                      <span className="pointer-events-none absolute inset-y-0 right-0 w-6 bg-gradient-to-l from-card via-card/80 to-transparent"></span>
                    )}
                  </span>
                  {user.id === currentUser?.id && (
                    <span className="inline-flex shrink-0 items-center rounded-control border border-accent/25 bg-card px-2 py-0.5 text-[10px] font-semibold text-accent backdrop-blur">
                      Tú
                    </span>
                  )}
                </div>
              </h3>
              <div className="mt-1 flex flex-wrap items-center gap-2">
                <span
                  className={`inline-flex items-center gap-1 rounded-control bg-card px-2.5 py-1 text-[10px] font-medium sm:text-xs ${
                    user.rol === "admin"
                      ? "text-destructive"
                      : user.rol === "pre-autorizado"
                        ? "text-warning"
                        : "text-accent"
                  }`}
                >
                  {/* Ícono unificado */}
                  <FiUser className="h-3.5 w-3.5" />
                  {getRoleLabel(user.rol)}
                </span>
                <span
                  className={`inline-flex items-center gap-1 rounded-control bg-card px-2.5 py-1 text-[10px] font-medium sm:text-xs ${isEmailVerified(user) ? "text-success" : "text-warning"}`}
                >
                  {isEmailVerified(user) ? (
                    <FiCheckCircle className="h-3 w-3" />
                  ) : (
                    <FiClock className="h-3 w-3" />
                  )}
                  {isEmailVerified(user) ? "Verificado" : "Pendiente"}
                </span>
              </div>
            </div>
          </div>
          {roleMenuOpen && (
            <div
              ref={menuRef}
              className="absolute top-12 right-3 z-50 mt-2 w-60"
            >
              <div className="rounded-card bg-accent-bg p-0.5">
                <div className="overflow-hidden rounded-card border border-border-subtle bg-card">
                  <div className="flex items-center justify-between border-b border-accent/25 px-3 py-2">
                    <span className="text-[11px] font-semibold tracking-wide text-accent">
                      Cambiar rol
                    </span>
                    <button
                      onClick={() => setRoleMenuOpen(false)}
                      className="rounded-control p-1 text-accent hover:bg-accent/10"
                    >
                      <span className="sr-only">Cerrar</span>✕
                    </button>
                  </div>
                  <ul className="py-1">
                    {/*
                      { value:'usuario', icon:<FiUser className='w-4 h-4' />, desc:'Acceso básico' },
                      { value:'pre-autorizado', icon:<FiClock className='w-4 h-4' />, desc:'Pendiente revisión' },
                      { value:'admin', icon:<FiShield className='w-4 h-4' />, desc:'Control total' }
                    */}
                    {["usuario", "pre-autorizado", "admin"].map((role) => (
                      <li key={role}>
                        <button
                          onClick={() => {
                            if (user.rol !== role) {
                              handleRoleChange(user, role);
                            }
                            setRoleMenuOpen(false);
                          }}
                          disabled={user.rol === role}
                          className={`group flex w-full items-start gap-3 px-3 py-2 text-left text-xs transition-all sm:text-sm ${user.rol === role ? "cursor-default bg-accent/10 text-accent" : "text-fg hover:bg-accent/10"}`}
                        >
                          <span
                            className={`mt-0.5 ${user.rol === role ? "text-accent" : "text-accent transition-transform group-hover:scale-110"}`}
                          >
                            {role === "admin" ? (
                              <FiShield className="h-4 w-4" />
                            ) : role === "pre-autorizado" ? (
                              <FiClock className="h-4 w-4" />
                            ) : (
                              <FiUser className="h-4 w-4" />
                            )}
                          </span>
                          <span className="min-w-0 flex-1">
                            <span className="block leading-tight font-medium">
                              {getRoleLabel(role)}
                            </span>
                            <span
                              className={`text-[10px] leading-tight opacity-80 ${user.rol === role ? "text-accent" : "text-muted"}`}
                            >
                              {role === "admin"
                                ? "Control total"
                                : role === "pre-autorizado"
                                  ? "Pendiente revisión"
                                  : "Acceso básico"}
                            </span>
                          </span>
                          {user.rol === role && (
                            <FiCheckCircle className="h-4 w-4 shrink-0 text-success" />
                          )}
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Cuerpo */}
        <div className="flex flex-1 flex-col p-4 sm:p-5 lg:p-6">
          {/* Grid resumen */}
          <div className="mb-4 grid grid-cols-2 gap-2">
            <div className="cursor-default rounded-control bg-accent/10 p-3 text-center transition-all duration-200 hover:scale-105 hover:bg-accent/10">
              <FiCalendar className="mx-auto mb-1 h-4 w-4 text-accent" />
              <div
                className="truncate text-[11px] font-medium text-accent"
                title={getRegistrationDate(user)}
              >
                {getRegistrationDate(user)}
              </div>
            </div>
            <div
              className={`cursor-default rounded-control p-3 text-center transition-all duration-200 hover:scale-105 ${isEmailVerified(user) ? "bg-success/10 hover:bg-success/10" : "bg-warning/10 hover:bg-warning/10"}`}
            >
              {isEmailVerified(user) ? (
                <FiCheckCircle className="mx-auto mb-1 h-4 w-4 text-success" />
              ) : (
                <FiClock className="mx-auto mb-1 h-4 w-4 text-warning" />
              )}
              <div
                className={`truncate text-[11px] font-medium ${isEmailVerified(user) ? "text-success" : "text-warning"}`}
              >
                {isEmailVerified(user) ? "Email OK" : "Sin verificar"}
              </div>
            </div>
          </div>

          {/* Información detallada */}
          <div className="w-full flex-1">
            <div className="mb-5">
              <p className="mb-2 text-xs font-semibold tracking-wide text-muted">
                INFORMACIÓN
              </p>
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-4">
                  <span className="text-sm text-muted">Email</span>
                  <span
                    className="max-w-[55%] truncate text-sm font-medium text-fg"
                    title={user.correo || user.email || undefined}
                  >
                    {user.correo || user.email || "—"}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-4">
                  <span className="text-sm text-muted">Rol</span>
                  <span className="max-w-[55%] truncate text-sm font-medium text-fg">
                    {getRoleLabel(user.rol)}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Acciones */}
          {user.id !== currentUser?.id && (
            <div className="mt-auto">
              {/* Solo botón eliminar */}
              <button
                onClick={() =>
                  setConfirmDialog({ isOpen: true, type: "delete", user })
                }
                className="flex w-full items-center justify-center gap-2 rounded-card bg-warning-bg px-4 py-2.5 text-sm font-semibold text-white transition-all duration-300 focus:ring-2 focus:ring-destructive/30 focus:outline-none"
                title="Eliminar usuario"
              >
                <FiTrash2 className="h-4 w-4" />
                <span>Eliminar</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default UserCard;
