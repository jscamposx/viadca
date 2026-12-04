import React, { useEffect, useRef, useState } from "react";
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
  getRoleColor,
  getRoleIcon,
  loading,
}) => {
  // Referencias (menú eliminado)
  const menuRef = useRef(null);
  const menuBtnRef = useRef(null);
  const [roleMenuOpen, setRoleMenuOpen] = useState(false);

  // Helpers UI
  const getInitials = (name) => {
    if (!name) return "U";
    const parts = String(name).trim().split(" ").filter(Boolean);
    if (parts.length === 1) return parts[0].charAt(0).toUpperCase();
    return (
      parts[0].charAt(0) + (parts[1] ? parts[1].charAt(0) : "")
    ).toUpperCase();
  };

  const getRoleLabel = (role) => {
    switch (role) {
      case "admin":
        return "Administrador";
      case "pre-autorizado":
        return "Pre-autorizado";
      default:
        return "Usuario";
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return "No disponible";

    try {
      const date = new Date(dateString);
      if (isNaN(date.getTime())) return "Fecha inválida";

      return date.toLocaleDateString("es-ES", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      });
    } catch (error) {
      return "Error en fecha";
    }
  };

  const getRegistrationDate = (user) => {
    const dateField =
      user.creadoEn ||
      user.createdAt ||
      user.created_at ||
      user.fechaCreacion ||
      user.fecha_creacion ||
      user.fechaRegistro;
    return formatDate(dateField);
  };

  const isEmailVerified = (user) => {
    return user.email_verificado || user.emailVerificado || user.verificado;
  };

  // Cerrar menú 3 puntos
  useEffect(() => {
    if (!roleMenuOpen) return;
    const onDown = (e) => {
      if (
        menuRef.current &&
        !menuRef.current.contains(e.target) &&
        !menuBtnRef.current.contains(e.target)
      )
        setRoleMenuOpen(false);
    };
    const onKey = (e) => {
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
  const getRoleIconBg = (role) => {
    switch (role) {
      case "admin":
        return "bg-gradient-to-br from-red-500 to-red-600";
      case "pre-autorizado":
        return "bg-gradient-to-br from-orange-500 to-orange-600";
      default:
        return "bg-gradient-to-br from-blue-500 to-blue-600";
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
      <div className="group flex h-full transform flex-col overflow-visible rounded-2xl border border-gray-100 bg-white shadow-lg transition-all duration-300 hover:-translate-y-1 hover:shadow-xl sm:rounded-3xl">
        {/* Header gradiente */}
        <div className="relative bg-gradient-to-br from-purple-50 via-indigo-50 to-blue-50 p-4 pr-14 sm:p-5 sm:pr-16 lg:p-6 lg:pr-20">
          {/* Botón 3 puntos */}
          {user.id !== currentUser?.id && (
            <button
              ref={menuBtnRef}
              onClick={() => setRoleMenuOpen((o) => !o)}
              className="absolute top-2 right-2 z-20 flex h-10 w-10 touch-manipulation items-center justify-center rounded-xl border border-white/60 text-gray-600 shadow-sm backdrop-blur transition-colors hover:bg-white/80 hover:text-indigo-600 focus-visible:ring-2 focus-visible:ring-indigo-400 focus-visible:outline-none sm:top-3 sm:right-3 sm:h-10 sm:w-10"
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
              className={`${getRoleIconBg(user.rol)} flex items-center justify-center rounded-xl p-3 shadow-md transition-all duration-300 sm:p-4`}
            >
              <FiUser className="h-6 w-6 text-white sm:h-7 sm:w-7" />
            </div>
            <div className="min-w-0 flex-1">
              {/* Ajuste de truncado: estructura flex con min-w-0 para evitar encimado */}
              <h3 className="text-lg font-bold text-gray-900 transition-colors duration-200 group-hover:text-purple-600 sm:text-xl">
                <div className="flex min-w-0 items-center gap-2">
                  <span className="relative min-w-0 flex-1" title={rawUsername}>
                    <span className="block truncate pr-2 sm:pr-4">
                      {displayUsername}
                    </span>
                    {isUsernameTruncated && (
                      <span className="pointer-events-none absolute inset-y-0 right-0 w-6 bg-gradient-to-l from-purple-50 via-purple-50/80 to-transparent"></span>
                    )}
                  </span>
                  {user.id === currentUser?.id && (
                    <span className="inline-flex shrink-0 items-center rounded-md border border-blue-200 bg-white/70 px-2 py-0.5 text-[10px] font-semibold text-blue-700 shadow-sm backdrop-blur">
                      Tú
                    </span>
                  )}
                </div>
              </h3>
              <div className="mt-1 flex flex-wrap items-center gap-2">
                <span
                  className={`inline-flex items-center gap-1 rounded-lg bg-white/80 px-2.5 py-1 text-[10px] font-medium shadow-sm sm:text-xs ${
                    user.rol === "admin"
                      ? "text-red-700"
                      : user.rol === "pre-autorizado"
                        ? "text-orange-700"
                        : "text-blue-700"
                  }`}
                >
                  {/* Ícono unificado */}
                  <FiUser className="h-3.5 w-3.5" />
                  {getRoleLabel(user.rol)}
                </span>
                <span
                  className={`inline-flex items-center gap-1 rounded-lg bg-white/80 px-2.5 py-1 text-[10px] font-medium shadow-sm sm:text-xs ${isEmailVerified(user) ? "text-green-700" : "text-yellow-700"}`}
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
              <div className="rounded-2xl bg-gradient-to-br from-blue-500 via-indigo-500 to-purple-600 p-0.5 shadow-xl">
                <div className="overflow-hidden rounded-2xl border border-white/50 bg-white/90 backdrop-blur-xl">
                  <div className="flex items-center justify-between border-b border-indigo-100/60 px-3 py-2">
                    <span className="text-[11px] font-semibold tracking-wide text-indigo-600">
                      Cambiar rol
                    </span>
                    <button
                      onClick={() => setRoleMenuOpen(false)}
                      className="rounded-md p-1 text-indigo-500 hover:bg-indigo-50"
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
                          className={`group flex w-full items-start gap-3 px-3 py-2 text-left text-xs transition-all sm:text-sm ${user.rol === role ? "cursor-default bg-indigo-50/70 text-indigo-700" : "text-gray-700 hover:bg-indigo-50"}`}
                        >
                          <span
                            className={`mt-0.5 ${user.rol === role ? "text-indigo-600" : "text-indigo-500 transition-transform group-hover:scale-110"}`}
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
                              className={`text-[10px] leading-tight opacity-80 ${user.rol === role ? "text-indigo-600" : "text-gray-500"}`}
                            >
                              {role === "admin"
                                ? "Control total"
                                : role === "pre-autorizado"
                                  ? "Pendiente revisión"
                                  : "Acceso básico"}
                            </span>
                          </span>
                          {user.rol === role && (
                            <FiCheckCircle className="h-4 w-4 shrink-0 text-green-500" />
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
            <div className="cursor-default rounded-lg bg-blue-50 p-3 text-center transition-all duration-200 hover:scale-105 hover:bg-blue-100 hover:shadow-md">
              <FiCalendar className="mx-auto mb-1 h-4 w-4 text-blue-500" />
              <div
                className="truncate text-[11px] font-medium text-blue-700"
                title={getRegistrationDate(user)}
              >
                {getRegistrationDate(user)}
              </div>
            </div>
            <div
              className={`cursor-default rounded-lg p-3 text-center transition-all duration-200 hover:scale-105 hover:shadow-md ${isEmailVerified(user) ? "bg-green-50 hover:bg-green-100" : "bg-yellow-50 hover:bg-yellow-100"}`}
            >
              {isEmailVerified(user) ? (
                <FiCheckCircle className="mx-auto mb-1 h-4 w-4 text-green-600" />
              ) : (
                <FiClock className="mx-auto mb-1 h-4 w-4 text-yellow-600" />
              )}
              <div
                className={`truncate text-[11px] font-medium ${isEmailVerified(user) ? "text-green-700" : "text-yellow-700"}`}
              >
                {isEmailVerified(user) ? "Email OK" : "Sin verificar"}
              </div>
            </div>
          </div>

          {/* Información detallada */}
          <div className="w-full flex-1">
            <div className="mb-5">
              <p className="mb-2 text-xs font-semibold tracking-wide text-gray-500">
                INFORMACIÓN
              </p>
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-4">
                  <span className="text-sm text-gray-600">Email</span>
                  <span
                    className="max-w-[55%] truncate text-sm font-medium text-gray-900"
                    title={user.correo || user.email}
                  >
                    {user.correo || user.email || "—"}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-4">
                  <span className="text-sm text-gray-600">Rol</span>
                  <span className="max-w-[55%] truncate text-sm font-medium text-gray-900">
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
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-orange-500 to-red-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-all duration-300 hover:from-orange-600 hover:to-red-700 hover:shadow-xl focus:ring-2 focus:ring-red-400 focus:outline-none"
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
