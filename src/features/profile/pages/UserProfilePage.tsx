import { useId, useEffect, useState } from "react";
import {
  FiUser,
  FiEdit3,
  FiCheckCircle,
  FiClock,
  FiLock,
  FiRefreshCw,
  FiShield,
  FiArrowLeft,
  FiActivity,
} from "react-icons/fi";
import { useLocation, useNavigate } from "react-router-dom";
import { motion, AnimatePresence, MotionConfig } from "framer-motion";
import { useAuth } from "@/app/AuthContext";
import { reducedMotionDe, useMotionStore } from "@/app/motionStore";
import ProfilePreferencesCard from "@/features/profile/components/ProfilePreferencesCard";
import authService from "@/shared/api/authService";
import { ROUTES } from "@/app/routes";
import { usePageSeo } from "@/app/usePageSeo";
import { cn } from "@/shared/utils/cn";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ProfileFormSchema } from "@/features/profile/schemas";
import type { ProfileFormInput } from "@/features/profile/schemas";
import { mensajeDeError } from "@/shared/api/parseResponse";
import type { Usuario } from "@/shared/api/schemas/usuario";
import { textoDeEstado } from "@/shared/utils/estadoDeRuta";

/** Lo que se le enseña al administrador tras guardar. */
type MensajeDeEstado = { type: "success" | "error" | "info"; text: string };

/**
 * Lee del usuario una clave que el esquema no declara.
 *
 * `UsuarioSchema` es un `looseObject`: deja pasar lo que el backend mande de
 * más, pero sin tipo. El perfil llega con tres nombres posibles para lo
 * mismo y solo `nombre_completo` y `correo` están declarados.
 */
const textoDe = (usuario: Usuario | null, ...claves: string[]) => {
  const bolsa = usuario as Record<string, unknown> | null;
  for (const clave of claves) {
    const valor = bolsa?.[clave];
    if (typeof valor === "string" && valor) return valor;
  }
  return "";
};

const UserProfilePage = () => {
  usePageSeo(ROUTES.profile);
  const preferenciaMovimiento = useMotionStore((estado) => estado.preferencia);
  const fieldId = useId();
  const { user, updateProfile } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  // El perfil llega del backend con tres nombres posibles para lo mismo.
  const nombreGuardado = textoDe(
    user,
    "nombre",
    "nombre_completo",
    "nombreCompleto",
  );
  const correoGuardado = textoDe(user, "correo", "email");

  const {
    register: campo,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(ProfileFormSchema),
    defaultValues: { nombre: "", correo: "" },
  });

  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<MensajeDeEstado | null>(null);
  const [pwdLoading, setPwdLoading] = useState(false);

  // Los valores llegan despues del primer render, cuando responde la API.
  useEffect(() => {
    if (user) {
      reset({ nombre: nombreGuardado, correo: correoGuardado });
    }
  }, [user, nombreGuardado, correoGuardado, reset]);

  const isInitialLoading = !user;
  const isVerified = Boolean(
    user?.email_verificado || user?.emailVerificado || user?.verificado,
  );

  // --- HANDLERS ---

  const handleBack = () => {
    const fromState = textoDeEstado(location.state, "from");
    const referrer = document.referrer;
    if (fromState) {
      void navigate(fromState, { replace: true });
      return;
    }
    if (referrer && new URL(referrer).origin === window.location.origin) {
      void navigate(-1);
      return;
    }
    void navigate(ROUTES.home, { replace: true });
  };

  const enviar = async ({ nombre, correo }: ProfileFormInput) => {
    if (isInitialLoading) return;
    setMessage(null);
    try {
      if (nombre === nombreGuardado && correo === correoGuardado) {
        setMessage({ type: "info", text: "No hay cambios para guardar" });
        setIsEditing(false);
        return;
      }

      // Solo se manda lo que cambio: el PATCH es parcial.
      const updateData: Record<string, string> = {};
      if (nombre !== nombreGuardado) updateData.nombre = nombre;
      if (correo !== correoGuardado) updateData.email = correo;

      await authService.updateProfile(updateData);
      await updateProfile();

      setMessage({ type: "success", text: "Perfil actualizado exitosamente." });
      setIsEditing(false);
    } catch (error) {
      setMessage({
        type: "error",
        text:
          mensajeDeError(error, "Error al actualizar el perfil") ??
          "Error al actualizar el perfil",
      });
    }
  };

  const sendPasswordReset = async () => {
    if (!user) return;
    setPwdLoading(true);
    setMessage(null);
    try {
      await authService.forgotPassword(textoDe(user, "correo", "email"));
      setMessage({
        type: "success",
        text: "Correo de restablecimiento enviado. Revisa tu bandeja.",
      });
    } catch (err) {
      setMessage({
        type: "error",
        text:
          mensajeDeError(err, "Error al enviar el correo.") ??
          "Error al enviar el correo.",
      });
    } finally {
      setPwdLoading(false);
    }
  };

  const refreshProfile = async () => {
    setLoading(true);
    setMessage(null);
    try {
      await updateProfile();
      setMessage({
        type: "success",
        text: "Datos sincronizados correctamente.",
      });
    } catch {
      setMessage({ type: "error", text: "No se pudo sincronizar el perfil." });
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = () => {
    reset({ nombre: nombreGuardado, correo: correoGuardado });
    setIsEditing(false);
    setMessage(null);
  };

  const getInitials = (name?: string) => {
    if (!name) return "U";
    const [primera = "", segunda = ""] = name.trim().split(/\s+/);
    if (!segunda) return primera.charAt(0).toUpperCase() || "U";
    return (primera.charAt(0) + segunda.charAt(0)).toUpperCase();
  };

  const formatDate = (dateString?: string) => {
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

  return (
    <MotionConfig reducedMotion={reducedMotionDe(preferenciaMovimiento)}>
      <main
        id="main-content"
        className="relative min-h-dvh bg-window pb-12 font-sans"
      >
        {/* --- BANNER SUPERIOR (Diseño Solicitado) --- */}
        <div className="absolute top-0 left-0 z-0 h-72 w-full bg-accent-bg">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_1px_1px,#ffffff_1px,transparent_0)] bg-[length:20px_20px] opacity-10"></div>
        </div>

        <div className="relative z-10 mx-auto max-w-6xl px-4 pt-10 sm:px-6">
          {/* Cabecera con Botón Volver */}
          <div className="mb-8 flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div>
              {/* Botón Volver */}
              <button
                onClick={handleBack}
                className="group mb-4 flex items-center gap-2 text-sm font-medium text-accent transition-colors hover:text-white"
              >
                <div className="rounded-full border border-accent/25 p-1 transition-colors group-hover:border-white">
                  <FiArrowLeft />
                </div>
                Volver
              </button>
              <h1 className="text-3xl font-bold text-white md:text-4xl">
                Mi Perfil
              </h1>
              <p className="mt-2 text-sm text-accent">
                Administra tu información personal, seguridad y preferencias.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
            {/* --- COLUMNA IZQUIERDA: TARJETA DE IDENTIDAD (Sticky) --- */}
            <div className="lg:sticky lg:top-6 lg:col-span-4">
              <div className="relative flex flex-col items-center overflow-hidden rounded-card border border-border-subtle bg-card p-8 text-center">
                {/* Avatar */}
                <div className="mb-4 flex h-24 w-24 items-center justify-center rounded-full bg-accent-bg text-3xl font-bold text-white ring-4 ring-white">
                  {getInitials(
                    textoDe(user, "nombre", "nombre_completo", "usuario"),
                  )}
                </div>

                <h2 className="text-xl font-bold text-fg">
                  {textoDe(user, "nombre", "nombre_completo") || "Usuario"}
                </h2>
                <p className="mt-1 text-sm font-medium text-muted">
                  @{user?.usuario}
                </p>

                {/* Badge Rol */}
                <div className="mt-3 flex items-center gap-1.5 rounded-full border border-accent/25 bg-accent/10 px-4 py-1 text-xs font-bold tracking-wide text-accent uppercase">
                  <FiUser className="h-3 w-3" />
                  {user?.rol || "Cliente"}
                </div>

                {/* Stats List */}
                <div className="mt-8 w-full space-y-4 border-t border-border-subtle pt-6">
                  <div className="flex items-center justify-between text-sm">
                    <div className="flex items-center gap-2 text-muted">
                      <FiCheckCircle
                        className={isVerified ? "text-success" : "text-muted"}
                      />
                      <span>Estado</span>
                    </div>
                    <span
                      className={`font-bold ${isVerified ? "text-success" : "text-muted"}`}
                    >
                      {isVerified ? "Verificado" : "Pendiente"}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <div className="flex items-center gap-2 text-muted">
                      <FiClock className="text-muted" />
                      <span>Miembro desde</span>
                    </div>
                    <span className="font-bold text-fg capitalize">
                      {formatDate(textoDe(user, "creadoEn", "createdAt"))}
                    </span>
                  </div>
                </div>
              </div>

              {/* Botón Sincronizar (Acción rápida) */}
              <button
                onClick={refreshProfile}
                disabled={loading}
                className="mt-4 flex w-full items-center justify-center gap-2 rounded-card border border-border-subtle bg-card p-3 text-sm font-medium text-muted transition-all hover:bg-window hover:text-accent"
              >
                <FiRefreshCw className={cn("h-4 w-4")} />
                Sincronizar datos
              </button>
            </div>

            {/* --- COLUMNA DERECHA: FORMULARIOS --- */}
            <div className="space-y-6 lg:col-span-8">
              {/* --- TARJETA 1: DATOS PERSONALES --- */}
              <div className="rounded-card border border-border-subtle bg-card p-8">
                <div className="mb-8 flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className="rounded-card bg-accent/10 p-3 text-accent">
                      <FiUser size={22} />
                    </div>
                    <div>
                      <h3 className="text-lg font-bold text-fg">
                        Datos Personales
                      </h3>
                      <p className="text-xs text-muted">
                        Información básica de tu cuenta.
                      </p>
                    </div>
                  </div>
                  {!isEditing && (
                    <button
                      onClick={() => setIsEditing(true)}
                      className="flex items-center gap-2 rounded-control bg-accent/10 px-4 py-2 text-sm font-bold text-accent transition-all hover:bg-accent/10"
                    >
                      <FiEdit3 className="h-4 w-4" />
                      <span>Editar</span>
                    </button>
                  )}
                </div>

                <form onSubmit={handleSubmit(enviar)} noValidate>
                  <div className="mb-6 grid grid-cols-1 gap-8 md:grid-cols-2">
                    {/* Input: Nombre */}
                    <div className="space-y-2">
                      <label
                        htmlFor={`${fieldId}-nombre`}
                        className="text-xs font-bold tracking-wider text-muted uppercase"
                      >
                        Nombre Completo
                      </label>
                      {isEditing ? (
                        <input
                          id={`${fieldId}-nombre`}
                          type="text"
                          {...campo("nombre")}
                          className="w-full border-b-2 border-border-subtle bg-transparent px-0 py-2 text-base font-bold text-fg placeholder-muted transition-colors outline-none focus:border-accent"
                          placeholder="Tu Nombre"
                        />
                      ) : (
                        <div className="border-b border-transparent py-2 text-base font-bold text-fg">
                          {nombreGuardado || "Sin nombre"}
                        </div>
                      )}
                    </div>

                    {/* Input: Correo */}
                    <div className="space-y-2">
                      <label
                        htmlFor={`${fieldId}-correo`}
                        className="text-xs font-bold tracking-wider text-muted uppercase"
                      >
                        Correo Electrónico
                      </label>
                      {isEditing ? (
                        <input
                          id={`${fieldId}-correo`}
                          type="email"
                          {...campo("correo")}
                          className="w-full border-b-2 border-border-subtle bg-transparent px-0 py-2 text-base font-bold text-fg placeholder-muted transition-colors outline-none focus:border-accent"
                          aria-invalid={Boolean(errors.correo)}
                          aria-describedby={
                            errors.correo
                              ? `${fieldId}-correo-error`
                              : undefined
                          }
                        />
                      ) : (
                        <div className="border-b border-transparent py-2 text-base font-bold text-fg">
                          {correoGuardado}
                        </div>
                      )}
                      {isEditing && errors.correo && (
                        <p
                          id={`${fieldId}-correo-error`}
                          className="text-sm font-medium text-destructive"
                        >
                          {errors.correo.message}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Mensajes de feedback */}
                  <AnimatePresence>
                    {message && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: "auto" }}
                        exit={{ opacity: 0, height: 0 }}
                        className={`mb-6 flex items-center gap-2 rounded-control p-3 text-sm font-medium ${
                          message.type === "success"
                            ? "bg-success/10 text-success"
                            : message.type === "error"
                              ? "bg-destructive/10 text-destructive"
                              : "bg-accent/10 text-accent"
                        }`}
                      >
                        {message.type === "success" ? (
                          <FiCheckCircle />
                        ) : (
                          <FiActivity />
                        )}
                        {message.text}
                      </motion.div>
                    )}
                  </AnimatePresence>

                  {/* Botones Accion */}
                  <AnimatePresence>
                    {isEditing && (
                      <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="flex justify-end gap-3 border-t border-border-subtle pt-4"
                      >
                        <button
                          type="button"
                          onClick={handleCancel}
                          className="rounded-control px-4 py-2 text-sm font-bold text-muted transition-colors hover:bg-window"
                        >
                          Cancelar
                        </button>
                        <button
                          type="submit"
                          disabled={isSubmitting}
                          className="flex items-center gap-2 rounded-control bg-accent-bg px-6 py-2 text-sm font-bold text-white transition-all hover:bg-accent-bg disabled:opacity-70"
                        >
                          {isSubmitting ? "Guardando..." : "Guardar Cambios"}
                        </button>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </form>
              </div>

              {/* --- TARJETA 2: SEGURIDAD (Estilo Blanco Limpio) --- */}
              <div className="flex flex-col items-start justify-between gap-6 rounded-card border border-border-subtle bg-card p-6 md:flex-row md:items-center md:p-8">
                <div className="flex items-center gap-4">
                  <div className="flex h-12 w-12 items-center justify-center rounded-card border border-border-subtle bg-window text-muted">
                    <FiLock size={24} />
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-fg">Contraseña</h3>
                    <p className="mt-1 text-xs text-muted md:text-sm">
                      Te enviaremos un enlace para restablecerla.
                    </p>
                  </div>
                </div>
                <button
                  onClick={sendPasswordReset}
                  disabled={pwdLoading}
                  className="rounded-control border border-border-subtle px-5 py-2.5 text-sm font-bold whitespace-nowrap text-fg transition-all hover:border-border-subtle hover:bg-window disabled:opacity-50"
                >
                  {pwdLoading ? "Enviando..." : "Cambiar Contraseña"}
                </button>
              </div>

              <ProfilePreferencesCard />

              {/* Alerta de Verificación (Si no está verificado) */}
              {!isVerified && (
                <div className="flex items-start gap-3 rounded-card border border-warning/25 bg-warning/10 p-4">
                  <div className="rounded-full bg-warning/10 p-2 text-warning">
                    <FiShield />
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-warning">
                      Verificación Requerida
                    </h4>
                    <p className="mt-1 text-xs text-warning">
                      Tu cuenta aún no está verificada. Algunas funciones
                      podrían estar limitadas. Revisa tu correo.
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </main>
    </MotionConfig>
  );
};

export default UserProfilePage;
