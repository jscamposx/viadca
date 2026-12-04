import { useState, useEffect } from "react";
import { useSearchParams, Link, useNavigate } from "react-router-dom";
import { useAuth } from "../../../contexts/AuthContext";
import PageTransition from "../../../components/ui/PageTransition";
import {
  FiLock,
  FiEye,
  FiEyeOff,
  FiCheckCircle,
  FiAlertCircle,
  FiSave,
  FiShield,
  FiArrowLeft,
} from "react-icons/fi";
import { ROUTES } from "../../../app/routes";
import { usePageSeo } from "../../../app/usePageSeo";

const ResetPasswordPage = () => {
  usePageSeo(ROUTES.resetPassword);
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { resetPassword } = useAuth();

  const [formData, setFormData] = useState({
    password: "",
    confirmPassword: "",
  });

  const [errors, setErrors] = useState({});
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [message, setMessage] = useState("");
  const [isSuccess, setIsSuccess] = useState(false);

  const token = searchParams.get("token");

  useEffect(() => {
    if (!token) {
      setMessage("Token de recuperación no válido o expirado");
    }
  }, [token]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    // Limpiar error del campo
    if (errors[name]) {
      setErrors((prev) => ({
        ...prev,
        [name]: "",
      }));
    }
  };

  const validateForm = () => {
    const newErrors = {};

    // Validar contraseña
    if (!formData.password) {
      newErrors.password = "La contraseña es requerida";
    } else if (formData.password.length < 6) {
      newErrors.password = "La contraseña debe tener al menos 6 caracteres";
    }

    // Validar confirmación de contraseña
    if (!formData.confirmPassword) {
      newErrors.confirmPassword = "Confirma tu contraseña";
    } else if (formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = "Las contraseñas no coinciden";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!token) {
      setMessage("Token de recuperación no válido");
      return;
    }

    if (!validateForm()) {
      return;
    }

    setIsLoading(true);
    setMessage("");

    try {
      const response = await resetPassword(token, formData.password);
      setIsSuccess(true);
      setMessage(response.message || "Contraseña restablecida correctamente");

      // Redirigir después de un momento
      setTimeout(() => {
        navigate(ROUTES.login, {
          state: {
            message:
              "Contraseña restablecida. Puedes iniciar sesión con tu nueva contraseña.",
          },
        });
      }, 3000);
    } catch (error) {
      if (error.response?.data?.message) {
        setMessage(error.response.data.message);
      } else if (error.response?.status === 400) {
        setMessage("Token inválido o expirado");
      } else {
        setMessage("Error al restablecer la contraseña. Intenta de nuevo.");
      }
    } finally {
      setIsLoading(false);
    }
  };

  // Vista para token inválido
  if (!token) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-destructive/10 p-4">
        <div className="w-full max-w-[28rem] sm:max-w-md md:max-w-lg">
          {/* Volver al inicio - Mobile */}
          <div className="mb-6 sm:hidden">
            <Link
              to={ROUTES.home}
              className="inline-flex items-center gap-2 text-accent transition-colors hover:text-accent"
            >
              <FiArrowLeft className="h-5 w-5" aria-hidden="true" />
              <span className="font-medium">Volver al inicio</span>
            </Link>
          </div>

          {/* Tarjeta de error */}
          <div className="overflow-hidden rounded-card border border-border-subtle bg-card">
            {/* Cabecera con gradiente */}
            <div className="bg-destructive-bg px-6 py-6 sm:px-8">
              <div className="mb-4 flex items-center justify-center">
                <div className="rounded-full bg-white/20 p-3">
                  <FiAlertCircle
                    className="h-8 w-8 text-white"
                    aria-hidden="true"
                  />
                </div>
              </div>
              <h1 className="text-center text-2xl font-bold text-white">
                Enlace No Válido
              </h1>
              <p className="mt-1 text-center text-destructive">
                El enlace de recuperación no es válido o ha expirado
              </p>
            </div>

            {/* Contenido */}
            <div className="p-6 sm:p-8">
              <div className="text-center">
                <p
                  className="mb-8 leading-relaxed text-fg"
                  role="alert"
                  aria-live="assertive"
                >
                  Por favor, solicita un nuevo enlace de recuperación para
                  restablecer tu contraseña.
                </p>

                <div className="space-y-4">
                  <Link
                    to={ROUTES.forgotPassword}
                    className="inline-block w-full transform rounded-control bg-destructive-bg px-6 py-3 font-semibold text-white transition-all duration-300 hover:-translate-y-0.5 hover:from-red-700 hover:to-rose-800"
                  >
                    Solicitar Nuevo Enlace
                  </Link>

                  <Link
                    to={ROUTES.login}
                    className="inline-block font-medium text-accent transition-colors hover:text-accent"
                  >
                    Volver al inicio de sesión
                  </Link>
                </div>
              </div>
            </div>
          </div>

          {/* Link al home - Desktop */}
          <div className="mt-6 hidden text-center sm:block">
            <Link
              to={ROUTES.home}
              className="inline-flex items-center gap-1 font-medium text-muted transition-colors hover:text-fg"
            >
              <FiArrowLeft className="h-4 w-4" aria-hidden="true" />
              <span>Volver al inicio</span>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // Vista para restablecimiento exitoso
  if (isSuccess) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-success/10 p-4">
        <div className="w-full max-w-[28rem] sm:max-w-md md:max-w-lg">
          {/* Volver al inicio - Mobile */}
          <div className="mb-6 sm:hidden">
            <Link
              to={ROUTES.home}
              className="inline-flex items-center gap-2 text-accent transition-colors hover:text-accent"
            >
              <FiArrowLeft className="h-5 w-5" aria-hidden="true" />
              <span className="font-medium">Volver al inicio</span>
            </Link>
          </div>

          {/* Tarjeta de éxito */}
          <div className="overflow-hidden rounded-card border border-border-subtle bg-card">
            {/* Cabecera con gradiente */}
            <div className="bg-success-bg px-6 py-6 sm:px-8">
              <div className="mb-4 flex items-center justify-center">
                <div className="rounded-full bg-white/20 p-3">
                  <FiCheckCircle
                    className="h-8 w-8 text-white"
                    aria-hidden="true"
                  />
                </div>
              </div>
              <h1 className="text-center text-2xl font-bold text-white">
                ¡Contraseña Restablecida!
              </h1>
              <p className="mt-1 text-center text-success">
                Tu nueva contraseña ha sido guardada
              </p>
            </div>

            {/* Contenido */}
            <div className="p-6 sm:p-8">
              <div className="text-center">
                <p
                  className="mb-8 leading-relaxed text-fg"
                  role="status"
                  aria-live="polite"
                >
                  {message}
                </p>

                <Link
                  to={ROUTES.login}
                  className="inline-block w-full transform rounded-control bg-success-bg px-6 py-3 font-semibold text-white transition-all duration-300 hover:-translate-y-0.5 hover:from-green-700 hover:to-emerald-800"
                >
                  Iniciar Sesión
                </Link>
              </div>
            </div>
          </div>

          {/* Link al home - Desktop */}
          <div className="mt-6 hidden text-center sm:block">
            <Link
              to={ROUTES.home}
              className="inline-flex items-center gap-1 font-medium text-muted transition-colors hover:text-fg"
            >
              <FiArrowLeft className="h-4 w-4" aria-hidden="true" />
              <span>Volver al inicio</span>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // Vista del formulario
  return (
    <PageTransition>
      <main
        id="main-content"
        className="flex min-h-screen items-center justify-center bg-accent/10 p-4"
      >
        <div className="w-full max-w-[28rem] sm:max-w-md md:max-w-lg">
          {/* Volver al inicio - Mobile */}
          <div className="mb-6 sm:hidden">
            <Link
              to={ROUTES.home}
              className="inline-flex items-center gap-2 text-accent transition-colors hover:text-accent"
            >
              <FiArrowLeft className="h-5 w-5" aria-hidden="true" />
              <span className="font-medium">Volver al inicio</span>
            </Link>
          </div>

          {/* Tarjeta principal */}
          <div className="overflow-hidden rounded-card border border-border-subtle bg-card">
            {/* Cabecera con gradiente */}
            <div className="bg-accent-bg px-6 py-6 sm:px-8">
              <div className="mb-4 flex items-center justify-center">
                <div className="rounded-full bg-white/20 p-3">
                  <FiShield className="h-8 w-8 text-white" aria-hidden="true" />
                </div>
              </div>
              <h1 className="text-center text-2xl font-bold text-white">
                Restablecer Contraseña
              </h1>
              <p className="mt-1 text-center text-accent">
                Crea una nueva contraseña segura
              </p>
            </div>

            {/* Contenido del formulario */}
            <div className="p-6 sm:p-8">
              {/* Mensaje de estado */}
              {message && (
                <div
                  className="mb-6 flex items-start gap-3 rounded-card border border-destructive/25 bg-destructive/10 p-4 text-destructive"
                  role="alert"
                  aria-live="assertive"
                >
                  <FiAlertCircle
                    className="mt-0.5 h-5 w-5 flex-shrink-0"
                    aria-hidden="true"
                  />
                  <span className="text-sm font-medium">{message}</span>
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-5">
                {/* Campo Nueva Contraseña */}
                <div>
                  <label
                    htmlFor="password"
                    className="mb-2 block text-sm font-medium text-fg"
                  >
                    <div className="flex items-center gap-2">
                      <FiLock
                        className="h-4 w-4 text-accent"
                        aria-hidden="true"
                      />
                      <span>Nueva Contraseña</span>
                    </div>
                  </label>
                  <div className="relative">
                    <input
                      type={showPassword ? "text" : "password"}
                      id="password"
                      name="password"
                      value={formData.password}
                      onChange={handleInputChange}
                      className={`focus:ring-accent/30/20 w-full rounded-control border px-4 py-3 pr-12 transition-all duration-300 focus:border-accent focus:ring-4 ${
                        errors.password
                          ? "focus:ring-destructive/30/20 border-destructive/25 bg-destructive/10 focus:border-destructive"
                          : "border-border-subtle bg-window hover:bg-card"
                      }`}
                      placeholder="Mínimo 6 caracteres"
                      disabled={isLoading}
                      autoComplete="new-password"
                      required
                      aria-invalid={Boolean(errors.password)}
                      aria-describedby={
                        errors.password ? "password-error" : undefined
                      }
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute top-1/2 right-3 -translate-y-1/2 transform text-muted transition-colors hover:text-muted"
                      disabled={isLoading}
                      aria-label={
                        showPassword
                          ? "Ocultar contraseña"
                          : "Mostrar contraseña"
                      }
                      aria-pressed={showPassword}
                    >
                      {showPassword ? (
                        <FiEyeOff className="h-5 w-5" aria-hidden="true" />
                      ) : (
                        <FiEye className="h-5 w-5" aria-hidden="true" />
                      )}
                    </button>
                  </div>
                  {errors.password && (
                    <p
                      id="password-error"
                      className="mt-2 flex items-center gap-2 text-sm text-destructive"
                      role="alert"
                    >
                      <FiAlertCircle className="h-4 w-4" aria-hidden="true" />
                      {errors.password}
                    </p>
                  )}
                </div>

                {/* Campo Confirmar Contraseña */}
                <div>
                  <label
                    htmlFor="confirmPassword"
                    className="mb-2 block text-sm font-medium text-fg"
                  >
                    <div className="flex items-center gap-2">
                      <FiLock
                        className="h-4 w-4 text-accent"
                        aria-hidden="true"
                      />
                      <span>Confirmar Contraseña</span>
                    </div>
                  </label>
                  <div className="relative">
                    <input
                      type={showConfirmPassword ? "text" : "password"}
                      id="confirmPassword"
                      name="confirmPassword"
                      value={formData.confirmPassword}
                      onChange={handleInputChange}
                      className={`focus:ring-accent/30/20 w-full rounded-control border px-4 py-3 pr-12 transition-all duration-300 focus:border-accent focus:ring-4 ${
                        errors.confirmPassword
                          ? "focus:ring-destructive/30/20 border-destructive/25 bg-destructive/10 focus:border-destructive"
                          : "border-border-subtle bg-window hover:bg-card"
                      }`}
                      placeholder="Confirma tu nueva contraseña"
                      disabled={isLoading}
                      autoComplete="new-password"
                      required
                      aria-invalid={Boolean(errors.confirmPassword)}
                      aria-describedby={
                        errors.confirmPassword
                          ? "confirmPassword-error"
                          : undefined
                      }
                    />
                    <button
                      type="button"
                      onClick={() =>
                        setShowConfirmPassword(!showConfirmPassword)
                      }
                      className="absolute top-1/2 right-3 -translate-y-1/2 transform text-muted transition-colors hover:text-muted"
                      disabled={isLoading}
                      aria-label={
                        showConfirmPassword
                          ? "Ocultar confirmación"
                          : "Mostrar confirmación"
                      }
                      aria-pressed={showConfirmPassword}
                    >
                      {showConfirmPassword ? (
                        <FiEyeOff className="h-5 w-5" aria-hidden="true" />
                      ) : (
                        <FiEye className="h-5 w-5" aria-hidden="true" />
                      )}
                    </button>
                  </div>
                  {errors.confirmPassword && (
                    <p
                      id="confirmPassword-error"
                      className="mt-2 flex items-center gap-2 text-sm text-destructive"
                      role="alert"
                    >
                      <FiAlertCircle className="h-4 w-4" aria-hidden="true" />
                      {errors.confirmPassword}
                    </p>
                  )}
                </div>

                {/* Consejos de seguridad */}
                <div className="rounded-control border border-accent/25 bg-accent/10 p-4">
                  <h3 className="mb-2 flex items-center gap-2 font-semibold text-accent">
                    <FiShield className="h-4 w-4" aria-hidden="true" />
                    Consejos de Seguridad
                  </h3>
                  <ul className="space-y-1 text-sm text-accent">
                    <li className="flex items-start gap-2">
                      <span className="mt-0.5">•</span>
                      <span>Usa al menos 6 caracteres</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="mt-0.5">•</span>
                      <span>Combina letras, números y símbolos</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="mt-0.5">•</span>
                      <span>Evita información personal o patrones simples</span>
                    </li>
                  </ul>
                </div>

                {/* Botón Submit */}
                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full transform rounded-control bg-accent-bg px-6 py-3 font-semibold text-white transition-all duration-300 hover:-translate-y-0.5 hover:from-indigo-700 hover:to-blue-700 disabled:transform-none disabled:cursor-not-allowed disabled:opacity-50"
                  aria-busy={isLoading}
                >
                  {isLoading ? (
                    <div className="flex items-center justify-center gap-2">
                      <div
                        className="h-5 w-5 animate-spin rounded-full border-2 border-white border-t-transparent"
                        aria-hidden="true"
                      ></div>
                      <span>Restableciendo...</span>
                    </div>
                  ) : (
                    <div className="flex items-center justify-center gap-2">
                      <FiSave className="h-5 w-5" aria-hidden="true" />
                      <span>Restablecer Contraseña</span>
                    </div>
                  )}
                </button>
              </form>

              {/* Enlace para volver al login */}
              <div className="mt-6 text-center">
                <Link
                  to={ROUTES.login}
                  className="font-medium text-accent transition-colors hover:text-accent"
                >
                  Volver al inicio de sesión
                </Link>
              </div>
            </div>
          </div>

          {/* Link al home - Desktop */}
          <div className="mt-6 hidden text-center sm:block">
            <Link
              to={ROUTES.home}
              className="inline-flex items-center gap-1 font-medium text-muted transition-colors hover:text-fg"
            >
              <FiArrowLeft className="h-4 w-4" aria-hidden="true" />
              <span>Volver al inicio</span>
            </Link>
          </div>
        </div>
      </main>
    </PageTransition>
  );
};

export default ResetPasswordPage;
