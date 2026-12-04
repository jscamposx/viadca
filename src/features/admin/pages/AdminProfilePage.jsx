import React, { useState, useEffect } from "react";
import {
  FiUser,
  FiMail,
  FiEdit3,
  FiSave,
  FiX,
  FiCheckCircle,
  FiAlertTriangle,
  FiLock,
  FiShield,
  FiActivity,
  FiKey,
} from "react-icons/fi";
import { motion, AnimatePresence } from "framer-motion";
import { useAuth } from "../../../contexts/AuthContext";
import authService from "../../../api/authService";

const AdminProfilePage = () => {
  const { user, updateProfile } = useAuth();
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({
    nombre: "",
    correo: "",
  });
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState(null);
  const [pwdLoading, setPwdLoading] = useState(false);
  const [pwdMsg, setPwdMsg] = useState(null);

  useEffect(() => {
    if (user) {
      setFormData({
        nombre: user.nombre || user.nombre_completo || "",
        correo: user.correo || user.email || "",
      });
    }
  }, [user]);

  const isInitialLoading = !user;

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (isInitialLoading) return;
    setLoading(true);
    setMessage(null);

    try {
      const updateData = {};
      if (formData.nombre !== (user?.nombre || user?.nombre_completo || "")) {
        updateData.nombre = formData.nombre;
      }
      if (formData.correo !== (user?.correo || user?.email || "")) {
        updateData.email = formData.correo;
      }

      if (Object.keys(updateData).length === 0) {
        setMessage({ type: "info", text: "Sin cambios para guardar." });
        setIsEditing(false);
        return;
      }

      await authService.updateProfile(updateData);
      await updateProfile();

      setMessage({
        type: "success",
        text: "Perfil actualizado correctamente.",
      });
      setIsEditing(false);
    } catch (error) {
      setMessage({
        type: "error",
        text: error.response?.data?.message || "Error al actualizar.",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = () => {
    setFormData({
      nombre: user?.nombre || user?.nombre_completo || "",
      correo: user?.correo || user?.email || "",
    });
    setIsEditing(false);
    setMessage(null);
  };

  const sendPasswordReset = async () => {
    if (!user) return;
    setPwdLoading(true);
    setPwdMsg(null);
    try {
      await authService.forgotPassword(user.correo || user.email);
      setPwdMsg({
        type: "success",
        text: "Correo de restablecimiento enviado. Revisa tu bandeja.",
      });
    } catch (err) {
      setPwdMsg({
        type: "error",
        text: err.response?.data?.message || "Error al enviar el correo.",
      });
    } finally {
      setPwdLoading(false);
    }
  };

  // --- Helpers ---
  const getInitials = (name) => {
    if (!name) return "U";
    const words = name.trim().split(" ");
    return words.length === 1
      ? words[0].charAt(0).toUpperCase()
      : words
          .slice(0, 2)
          .map((w) => w.charAt(0))
          .join("")
          .toUpperCase();
  };

  // Helper modificado para usar colores sólidos en lugar de gradientes
  const getRoleStyle = (role) => {
    switch (role) {
      case "admin":
        return {
          badgeBg: "bg-rose-100",
          badgeText: "text-rose-800",
          solidBg: "bg-rose-600", // Color sólido para el avatar
        };
      case "pre-autorizado":
        return {
          badgeBg: "bg-amber-100",
          badgeText: "text-amber-800",
          solidBg: "bg-amber-500",
        };
      default:
        return {
          badgeBg: "bg-indigo-100",
          badgeText: "text-indigo-800",
          solidBg: "bg-indigo-600",
        };
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return "Reciente";
    try {
      return new Date(dateString).toLocaleDateString("es-ES", {
        month: "long",
        year: "numeric",
      });
    } catch {
      return "Reciente";
    }
  };

  const isVerified = Boolean(
    user?.email_verificado || user?.emailVerificado || user?.verificado,
  );
  const roleStyle = getRoleStyle(user?.rol);

  return (
    <div className="relative min-h-screen overflow-hidden bg-gray-100 pb-12 font-sans">
      {/* --- BANNER SUPERIOR DE COLOR SÓLIDO (Sin degradado) --- */}
      <div className="absolute top-0 left-0 z-0 h-72 w-full bg-gradient-to-r from-blue-600 to-indigo-700 shadow-sm">
        {/* Patrón decorativo sutil */}
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_1px_1px,#ffffff_1px,transparent_0)] bg-[length:20px_20px] opacity-10"></div>
      </div>

      <div className="relative z-10 mx-auto max-w-6xl px-4 pt-28 sm:px-6 md:pt-36">
        {/* Título de la página en blanco sobre el banner */}
        <div className="mb-8 md:mb-12">
          <h1 className="font-volkhov text-3xl font-bold text-white drop-shadow-lg md:text-4xl">
            Configuración de Cuenta
          </h1>
          <p className="mt-2 text-lg text-white/90 drop-shadow">
            Gestiona tu perfil y preferencias de seguridad.
          </p>
        </div>

        <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12">
          {/* --- COLUMNA IZQUIERDA: TARJETA DE IDENTIDAD (Sticky) --- */}
          <div className="lg:sticky lg:top-8 lg:col-span-4">
            <div className="overflow-hidden rounded-3xl bg-white shadow-xl">
              {/* Header de la tarjeta */}
              <div className="relative flex flex-col items-center border-b border-slate-100 bg-slate-50/80 p-8">
                {/* Avatar con color sólido */}
                <div
                  className={`relative z-10 h-28 w-28 rounded-full ${roleStyle.solidBg} mb-5 flex items-center justify-center border-[5px] border-white text-4xl font-bold text-white shadow-lg`}
                >
                  {getInitials(
                    user?.nombre || user?.nombre_completo || user?.usuario,
                  )}
                </div>

                <h2 className="relative z-10 text-center text-2xl font-bold text-slate-800">
                  {user?.nombre || user?.nombre_completo || "Usuario"}
                </h2>
                <p className="relative z-10 mt-1 text-sm font-medium text-slate-500">
                  @{user?.usuario}
                </p>

                {/* Badges de Rol */}
                <div className="relative z-10 mt-5 flex gap-2">
                  <span
                    className={`rounded-full px-3 py-1 text-xs font-extrabold ${roleStyle.badgeBg} ${roleStyle.badgeText} flex items-center gap-1 tracking-wider uppercase`}
                  >
                    <FiShield className="h-3.5 w-3.5" />{" "}
                    {user?.rol || "Usuario"}
                  </span>
                </div>
              </div>

              {/* Stats / Info rápida */}
              <div className="py-2">
                <div className="group flex items-center justify-between border-b border-slate-50 px-6 py-4 transition-colors hover:bg-slate-50">
                  <span className="flex items-center gap-3 text-sm font-medium text-slate-500 group-hover:text-slate-700">
                    <div
                      className={`rounded-lg p-1.5 ${isVerified ? "bg-emerald-100 text-emerald-600" : "bg-amber-100 text-amber-600"}`}
                    >
                      {isVerified ? (
                        <FiCheckCircle size={16} />
                      ) : (
                        <FiAlertTriangle size={16} />
                      )}
                    </div>
                    Estado
                  </span>
                  <span
                    className={`text-sm font-bold ${isVerified ? "text-emerald-700" : "text-amber-600"}`}
                  >
                    {isVerified ? "Verificado" : "Pendiente"}
                  </span>
                </div>
                <div className="group flex items-center justify-between px-6 py-4 transition-colors hover:bg-slate-50">
                  <span className="flex items-center gap-3 text-sm font-medium text-slate-500 group-hover:text-slate-700">
                    <div className="rounded-lg bg-slate-100 p-1.5 text-slate-600">
                      <FiActivity size={16} />
                    </div>
                    Registro
                  </span>
                  <span className="text-sm font-bold text-slate-700">
                    {formatDate(user?.creadoEn || user?.createdAt)}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* --- COLUMNA DERECHA: CONTENIDO --- */}
          <div className="space-y-8 lg:col-span-8">
            {/* --- SECCIÓN 1: DATOS PERSONALES --- */}
            <div className="relative overflow-hidden rounded-3xl bg-white p-8 shadow-xl">
              <div className="relative z-10 mb-8 flex items-center justify-between border-b border-slate-100 pb-6">
                <div className="flex items-center gap-4">
                  <div className="rounded-2xl bg-indigo-100 p-3 text-indigo-600 shadow-sm">
                    <FiUser size={24} />
                  </div>
                  <div>
                    <h3 className="text-xl font-bold text-slate-900">
                      Datos Personales
                    </h3>
                    <p className="mt-1 text-sm text-slate-500">
                      Información básica de tu cuenta.
                    </p>
                  </div>
                </div>
                {!isEditing && (
                  <button
                    onClick={() => setIsEditing(true)}
                    className="group flex items-center gap-2 rounded-xl bg-indigo-50 px-4 py-2 text-sm font-bold text-indigo-600 transition-all hover:bg-indigo-100"
                  >
                    <FiEdit3 className="h-4 w-4 transition-transform group-hover:rotate-12" />
                    <span>Editar</span>
                  </button>
                )}
              </div>

              <form onSubmit={handleSubmit} className="relative z-10">
                <div className="grid grid-cols-1 gap-8 md:grid-cols-2">
                  {/* Input Nombre */}
                  <div className="space-y-2">
                    <label className="ml-1 text-xs font-bold tracking-wider text-slate-500 uppercase">
                      Nombre Completo
                    </label>
                    {isEditing ? (
                      <div className="group relative">
                        <FiUser
                          className="absolute top-4 left-4 text-slate-400 transition-colors group-focus-within:text-indigo-500"
                          size={18}
                        />
                        <input
                          type="text"
                          name="nombre"
                          value={formData.nombre}
                          onChange={handleInputChange}
                          disabled={loading}
                          className="w-full rounded-2xl border-2 border-slate-100 bg-slate-50/50 py-3.5 pr-4 pl-12 font-medium text-slate-700 transition-all outline-none focus:border-indigo-500 focus:bg-white focus:ring-4 focus:ring-indigo-100/50"
                          placeholder="Ej. Juan Pérez"
                        />
                      </div>
                    ) : (
                      <div className="border-b border-slate-100 px-1 py-3 text-lg font-bold text-slate-800">
                        {formData.nombre}
                      </div>
                    )}
                  </div>

                  {/* Input Correo */}
                  <div className="space-y-2">
                    <label className="ml-1 text-xs font-bold tracking-wider text-slate-500 uppercase">
                      Correo Electrónico
                    </label>
                    {isEditing ? (
                      <div className="group relative">
                        <FiMail
                          className="absolute top-4 left-4 text-slate-400 transition-colors group-focus-within:text-indigo-500"
                          size={18}
                        />
                        <input
                          type="email"
                          name="correo"
                          value={formData.correo}
                          onChange={handleInputChange}
                          disabled={loading}
                          className="w-full rounded-2xl border-2 border-slate-100 bg-slate-50/50 py-3.5 pr-4 pl-12 font-medium text-slate-700 transition-all outline-none focus:border-indigo-500 focus:bg-white focus:ring-4 focus:ring-indigo-100/50"
                          placeholder="ejemplo@correo.com"
                        />
                      </div>
                    ) : (
                      <div className="flex items-center gap-2 border-b border-slate-100 px-1 py-3 text-lg font-bold text-slate-800">
                        {formData.correo}
                        {!isVerified && (
                          <span className="rounded-md bg-amber-100 px-2 py-0.5 text-xs font-bold text-amber-700">
                            Sin verificar
                          </span>
                        )}
                      </div>
                    )}
                  </div>

                  {/* Usuario (Solo lectura) */}
                  <div className="flex items-center justify-between rounded-2xl border border-slate-200 bg-slate-50 p-4 md:col-span-2">
                    <div className="flex items-center gap-3">
                      <div className="rounded-xl bg-slate-200 p-2 text-slate-500">
                        <FiKey size={20} />
                      </div>
                      <div>
                        <p className="text-xs font-bold tracking-wider text-slate-500 uppercase">
                          Nombre de Usuario
                        </p>
                        <p className="mt-0.5 text-base font-bold text-slate-700">
                          @{user?.usuario}
                        </p>
                      </div>
                    </div>
                    <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-bold text-slate-400 uppercase">
                      No editable
                    </span>
                  </div>
                </div>

                {/* Mensajes de Estado Animados */}
                <AnimatePresence>
                  {message && (
                    <motion.div
                      initial={{ opacity: 0, y: -10, scale: 0.95 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: -10, scale: 0.95 }}
                      className={`mt-8 flex items-start gap-3 rounded-2xl px-5 py-4 text-sm font-medium shadow-sm ${
                        message.type === "success"
                          ? "border border-emerald-100 bg-emerald-50 text-emerald-800"
                          : message.type === "error"
                            ? "border border-rose-100 bg-rose-50 text-rose-800"
                            : "border border-blue-100 bg-blue-50 text-blue-800"
                      }`}
                    >
                      <div
                        className={`mt-0.5 rounded-full p-1 ${message.type === "success" ? "bg-emerald-100 text-emerald-600" : message.type === "error" ? "bg-rose-100 text-rose-600" : "bg-blue-100 text-blue-600"}`}
                      >
                        {message.type === "success" ? (
                          <FiCheckCircle size={16} />
                        ) : (
                          <FiAlertTriangle size={16} />
                        )}
                      </div>
                      <p className="leading-snug">{message.text}</p>
                    </motion.div>
                  )}
                </AnimatePresence>

                {/* Botones de acción (Sin degradado) */}
                {isEditing && (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="mt-8 flex items-center justify-end gap-4 border-t border-slate-100 pt-6"
                  >
                    <button
                      type="button"
                      onClick={handleCancel}
                      className="flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-bold text-slate-600 transition-colors hover:bg-slate-100"
                    >
                      <FiX size={18} /> Cancelar
                    </button>
                    <button
                      type="submit"
                      disabled={loading}
                      // Color sólido índigo
                      className="flex items-center gap-2 rounded-xl bg-indigo-600 px-8 py-2.5 text-sm font-bold text-white shadow-md transition-all hover:-translate-y-0.5 hover:bg-indigo-700 hover:shadow-lg disabled:transform-none disabled:opacity-70 disabled:shadow-none"
                    >
                      {loading ? (
                        <>
                          <div className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                          Guardando...
                        </>
                      ) : (
                        <>
                          <FiSave size={18} /> Guardar Cambios
                        </>
                      )}
                    </button>
                  </motion.div>
                )}
              </form>
            </div>

            {/* --- SECCIÓN 2: SEGURIDAD --- */}
            <div className="relative overflow-hidden rounded-3xl bg-white p-8 shadow-xl">
              <div className="mb-6 border-b border-slate-100 pb-6">
                <div className="flex items-center gap-4">
                  <div className="rounded-2xl bg-indigo-100 p-3 text-indigo-600 shadow-sm">
                    <FiLock size={24} />
                  </div>
                  <div>
                    <h3 className="text-xl font-bold text-slate-900">
                      Seguridad de la Cuenta
                    </h3>
                    <p className="mt-1 text-sm text-slate-500">
                      Gestiona la seguridad de tu cuenta.
                    </p>
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                <div className="flex items-start gap-4">
                  <div className="flex-shrink-0 rounded-lg bg-blue-100 p-2 text-blue-600">
                    <FiLock className="h-6 w-6" />
                  </div>
                  <div className="flex-1">
                    <h4 className="text-base font-semibold text-slate-900">
                      Restablecer contraseña
                    </h4>
                    <p className="mt-2 text-sm text-slate-600">
                      Te enviaremos un enlace a tu correo electrónico para
                      restablecer tu contraseña.
                    </p>
                    <div className="mt-4">
                      <button
                        onClick={sendPasswordReset}
                        disabled={pwdLoading}
                        className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-700 px-5 py-2.5 text-sm font-semibold text-white shadow-lg transition-all hover:-translate-y-0.5 hover:from-blue-700 hover:to-indigo-800 disabled:transform-none disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        {pwdLoading ? (
                          <>
                            <div className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                            Enviando...
                          </>
                        ) : (
                          <>
                            <FiLock size={16} />
                            Enviar enlace de restablecimiento
                          </>
                        )}
                      </button>
                    </div>

                    {/* Mensaje de estado para password reset */}
                    <AnimatePresence>
                      {pwdMsg && (
                        <motion.div
                          initial={{ opacity: 0, y: -10, scale: 0.95 }}
                          animate={{ opacity: 1, y: 0, scale: 1 }}
                          exit={{ opacity: 0, y: -10, scale: 0.95 }}
                          className={`mt-4 flex items-start gap-3 rounded-2xl px-4 py-3 text-sm font-medium ${
                            pwdMsg.type === "success"
                              ? "border border-emerald-100 bg-emerald-50 text-emerald-800"
                              : "border border-rose-100 bg-rose-50 text-rose-800"
                          }`}
                        >
                          <div
                            className={`mt-0.5 rounded-full p-1 ${
                              pwdMsg.type === "success"
                                ? "bg-emerald-100 text-emerald-600"
                                : "bg-rose-100 text-rose-600"
                            }`}
                          >
                            {pwdMsg.type === "success" ? (
                              <FiCheckCircle size={16} />
                            ) : (
                              <FiAlertTriangle size={16} />
                            )}
                          </div>
                          <p className="leading-snug">{pwdMsg.text}</p>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminProfilePage;
