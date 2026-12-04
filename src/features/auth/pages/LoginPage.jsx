import { useState, useEffect } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../../../contexts/AuthContext";
import PageTransition from "../../../components/ui/PageTransition";
import {
  FiUser,
  FiLock,
  FiEye,
  FiEyeOff,
  FiLogIn,
  FiArrowLeft,
  FiAlertCircle,
  FiCheckCircle,
} from "react-icons/fi";
import { ROUTES } from "../../../app/routes";
import { usePageSeo } from "../../../app/usePageSeo";

const LoginPage = () => {
  usePageSeo(ROUTES.login);
  const navigate = useNavigate();
  const location = useLocation();
  const { login, user } = useAuth();

  const [formData, setFormData] = useState({
    usuario: "",
    contrasena: "",
  });

  const [errors, setErrors] = useState({});
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [message, setMessage] = useState("");
  const [loginSuccess, setLoginSuccess] = useState(false);
  const [cooldown, setCooldown] = useState(0);

  // Contador de cooldown
  useEffect(() => {
    if (cooldown <= 0) return;
    const id = setInterval(() => setCooldown((s) => (s > 0 ? s - 1 : 0)), 1000);
    return () => clearInterval(id);
  }, [cooldown]);

  // Verificar si hay mensaje de éxito
  useEffect(() => {
    if (location.state?.message) {
      setMessage(location.state.message);
    }
  }, [location.state]);

  // Manejar redirección después del login exitoso
  useEffect(() => {
    if (loginSuccess && user) {
      if (user.rol === "admin") {
        navigate(ROUTES.admin, { replace: true });
      } else {
        navigate(ROUTES.home, {
          replace: true,
          state: { message: "¡Bienvenido!" },
        });
      }
    }
  }, [user, loginSuccess, navigate]);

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

    if (!formData.usuario.trim()) {
      newErrors.usuario = "El usuario es requerido";
    }

    if (!formData.contrasena) {
      newErrors.contrasena = "La contraseña es requerida";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    setIsLoading(true);
    setMessage("");

    try {
      const response = await login(formData);
      setLoginSuccess(true);
    } catch (error) {
      const status = error?.response?.status;
      const rawMsg = String(error?.response?.data?.message || "");
      const isTooMany =
        status === 429 || /too many requests|throttlerexception/i.test(rawMsg);

      if (isTooMany) {
        const retryHeader = error?.response?.headers?.["retry-after"];
        let retryAfter = parseInt(retryHeader, 10);
        if (Number.isNaN(retryAfter) || retryAfter <= 0) retryAfter = 30;
        setCooldown(retryAfter);
        setMessage(
          `Has realizado demasiados intentos. Por tu seguridad, espera ${retryAfter}s e inténtalo más tarde.`,
        );
      } else if (status === 401) {
        // Mensaje genérico exigido
        setMessage("Credenciales inválidas");
      } else if (status === 403) {
        setMessage("Debes verificar tu email antes de iniciar sesión");
      } else if (error.response?.data?.message) {
        setMessage(error.response.data.message);
      } else {
        setMessage("Error al iniciar sesión. Intenta de nuevo.");
      }
    } finally {
      setIsLoading(false);
    }
  };

  const displayMessage =
    cooldown > 0
      ? `Has realizado demasiados intentos. Por tu seguridad, espera ${cooldown}s e inténtalo más tarde.`
      : message;

  const isSuccessMessage =
    displayMessage.includes("verificación") ||
    displayMessage.includes("éxito") ||
    displayMessage.includes("Bienvenido");
  const isDisabled = isLoading || cooldown > 0;

  return (
    <PageTransition>
      <main
        id="main-content"
        className="flex min-h-screen flex-col overflow-hidden bg-window md:flex-row"
      >
        {/* Panel visual para escritorio */}
        <div className="relative hidden min-h-screen overflow-hidden bg-accent-bg md:flex md:w-1/2">
          <div className="absolute inset-0">
            <div className="absolute top-0 right-0 h-96 w-96 rounded-full bg-accent-bg/10 blur-3xl"></div>
            <div className="absolute bottom-20 left-20 h-80 w-80 rounded-full bg-accent-bg/20 blur-3xl"></div>
            <div className="absolute top-1/3 left-1/4 h-64 w-64 rounded-full bg-white/10 blur-2xl"></div>

            {/* Patrón geométrico */}
            <div className="absolute inset-0 opacity-20">
              <div className="absolute top-10 left-10 h-16 w-16 rotate-45 rounded-control border-2 border-white"></div>
              <div className="absolute top-40 right-20 h-24 w-24 rotate-12 rounded-control border-2 border-white"></div>
              <div className="absolute bottom-20 left-1/3 h-20 w-20 rotate-30 rounded-control border-2 border-white"></div>
            </div>
          </div>

          <div className="relative z-10 flex h-full flex-col justify-between p-12 text-white">
            <div>
              <div className="mb-6">
                <div className="text-3xl font-bold">VIADCA</div>
                <div className="text-sm text-accent">by Zafiro Tours</div>
              </div>

              <div className="mt-16 max-w-md">
                <h2 className="mb-4 text-3xl font-bold md:text-4xl">
                  Descubre el mundo con nosotros
                </h2>
                <p className="text-accent opacity-90">
                  Accede a tu cuenta para gestionar tus reservas, ver tus viajes
                  próximos y descubrir nuevas experiencias.
                </p>
              </div>
            </div>

            <div>
              <div className="flex items-center gap-2 text-sm text-accent">
                <div className="h-3 w-3 animate-pulse rounded-full bg-success/10"></div>
                <span>+50,000 viajeros satisfechos</span>
              </div>
            </div>
          </div>
        </div>

        {/* Contenido principal - Adaptable a cualquier altura */}
        <div className="flex min-h-[calc(100vh-80px)] flex-1 items-center justify-center md:min-h-0">
          <div className="w-full max-w-md p-4 sm:max-w-lg sm:p-6 md:max-w-xl lg:p-8">
            {/* Cabecera para móvil */}
            <div className="mb-6 text-center md:hidden">
              <div className="mb-4 flex justify-center">
                <div className="inline-flex rounded-full bg-accent-bg p-3">
                  <FiLogIn className="h-8 w-8 text-white" />
                </div>
              </div>
              <h1 className="mb-1 text-2xl font-bold text-fg">
                Iniciar Sesión
              </h1>
              <p className="text-muted">Accede a tu cuenta</p>
            </div>

            {/* Volver al inicio */}
            <div className="mb-6">
              <Link
                to={ROUTES.home}
                className="group inline-flex items-center gap-2 font-medium text-muted transition-colors hover:text-fg"
              >
                <FiArrowLeft className="h-5 w-5 transition-transform group-hover:-translate-x-1" />
                <span>Volver al inicio</span>
              </Link>
            </div>

            {/* Contenedor del formulario con altura adaptable */}
            <div className="overflow-hidden rounded-card border border-border-subtle bg-card">
              <div className="p-6 md:p-8">
                {/* Título para escritorio */}
                <div className="mb-8 hidden md:block">
                  <h1 className="mb-2 text-3xl font-bold text-fg">
                    Iniciar Sesión
                  </h1>
                  <p className="text-muted">
                    Ingresa tus credenciales para acceder
                  </p>
                </div>

                {/* Mensaje de estado */}
                {displayMessage && (
                  <div
                    role="alert"
                    aria-live="polite"
                    className={`animate-fade-in mb-6 flex items-start gap-3 rounded-card p-4 ${
                      isSuccessMessage
                        ? "border border-success/25 bg-success/10 text-success"
                        : "border border-destructive/25 bg-destructive/10 text-destructive"
                    }`}
                  >
                    {isSuccessMessage ? (
                      <FiCheckCircle className="mt-0.5 h-5 w-5 flex-shrink-0" />
                    ) : (
                      <FiAlertCircle className="mt-0.5 h-5 w-5 flex-shrink-0" />
                    )}
                    <span className="text-sm font-medium">
                      {displayMessage}
                    </span>
                  </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-6">
                  {/* Campo Usuario */}
                  <div>
                    <label
                      htmlFor="usuario"
                      className="mb-2 block text-sm font-medium text-fg"
                    >
                      Usuario o correo electrónico
                    </label>
                    <div className="relative">
                      <div className="absolute top-1/2 left-3 -translate-y-1/2 transform text-muted">
                        <FiUser className="h-5 w-5" />
                      </div>
                      <input
                        id="usuario"
                        type="text"
                        name="usuario"
                        value={formData.usuario}
                        onChange={handleInputChange}
                        className={`w-full rounded-card border py-3.5 pr-4 pl-11 transition-all duration-300 focus:border-accent focus:ring-2 focus:ring-accent/30 ${
                          errors.usuario
                            ? "border-destructive/25 bg-destructive/10"
                            : "border-border-subtle hover:border-border-subtle"
                        }`}
                        placeholder="Usuario o correo"
                        disabled={isDisabled}
                        aria-invalid={Boolean(errors.usuario)}
                        aria-describedby={
                          errors.usuario ? "usuario-error" : undefined
                        }
                      />
                    </div>
                    {errors.usuario && (
                      <p
                        id="usuario-error"
                        className="mt-2 flex items-center gap-2 text-sm text-destructive"
                      >
                        <FiAlertCircle className="h-4 w-4" />
                        {errors.usuario}
                      </p>
                    )}
                  </div>

                  {/* Campo Contraseña */}
                  <div>
                    <label
                      htmlFor="contrasena"
                      className="mb-2 block text-sm font-medium text-fg"
                    >
                      Contraseña
                    </label>
                    <div className="relative">
                      <div className="absolute top-1/2 left-3 -translate-y-1/2 transform text-muted">
                        <FiLock className="h-5 w-5" />
                      </div>
                      <input
                        id="contrasena"
                        type={showPassword ? "text" : "password"}
                        name="contrasena"
                        value={formData.contrasena}
                        onChange={handleInputChange}
                        className={`w-full rounded-card border py-3.5 pr-11 pl-11 transition-all duration-300 focus:border-accent focus:ring-2 focus:ring-accent/30 ${
                          errors.contrasena
                            ? "border-destructive/25 bg-destructive/10"
                            : "border-border-subtle hover:border-border-subtle"
                        }`}
                        placeholder="••••••••"
                        disabled={isDisabled}
                        aria-invalid={Boolean(errors.contrasena)}
                        aria-describedby={
                          errors.contrasena ? "contrasena-error" : undefined
                        }
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute top-1/2 right-3 -translate-y-1/2 transform text-muted transition-colors hover:text-muted"
                        disabled={isDisabled}
                        aria-label={
                          showPassword
                            ? "Ocultar contraseña"
                            : "Mostrar contraseña"
                        }
                      >
                        {showPassword ? (
                          <FiEyeOff className="h-5 w-5" />
                        ) : (
                          <FiEye className="h-5 w-5" />
                        )}
                      </button>
                    </div>
                    {errors.contrasena && (
                      <p
                        id="contrasena-error"
                        className="mt-2 flex items-center gap-2 text-sm text-destructive"
                      >
                        <FiAlertCircle className="h-4 w-4" />
                        {errors.contrasena}
                      </p>
                    )}
                  </div>

                  {/* Opciones adicionales */}
                  <div className="flex items-center justify-between">
                    <div className="flex items-center">
                      <input
                        id="remember-me"
                        name="remember-me"
                        type="checkbox"
                        className="h-4 w-4 rounded-control border-border-subtle text-accent focus:ring-accent/30"
                      />
                      <label
                        htmlFor="remember-me"
                        className="ml-2 block text-sm text-fg"
                      >
                        Recordar sesión
                      </label>
                    </div>
                    <Link
                      to={ROUTES.forgotPassword}
                      className="text-sm font-medium text-accent transition-colors hover:text-accent"
                    >
                      ¿Olvidaste contraseña?
                    </Link>
                  </div>

                  {/* Botón de Inicio de Sesión */}
                  <button
                    type="submit"
                    disabled={isDisabled}
                    aria-busy={isLoading}
                    className="group w-full transform rounded-card bg-accent-bg px-6 py-3.5 font-medium text-white transition-all duration-300 hover:-translate-y-0.5 hover:from-indigo-700 hover:to-purple-700 disabled:transform-none disabled:cursor-not-allowed disabled:opacity-70"
                  >
                    <div className="flex items-center justify-center gap-3">
                      {isLoading ? (
                        <>
                          <div
                            className="h-5 w-5 animate-spin rounded-full border-2 border-white border-t-transparent"
                            aria-hidden="true"
                          ></div>
                          <span>Iniciando sesión...</span>
                        </>
                      ) : cooldown > 0 ? (
                        <>
                          <FiAlertCircle className="h-5 w-5" />
                          <span>Espera {cooldown}s</span>
                        </>
                      ) : (
                        <>
                          <span>Iniciar Sesión</span>
                          <FiLogIn className="h-5 w-5 transition-transform group-hover:translate-x-1" />
                        </>
                      )}
                    </div>
                  </button>
                </form>

                {/* Separador */}
                <div className="relative my-6">
                  <div className="absolute inset-0 flex items-center">
                    <div className="w-full border-t border-border-subtle"></div>
                  </div>
                  <div className="relative flex justify-center text-sm">
                    <span className="bg-card px-3 text-muted">
                      ¿Eres nuevo?
                    </span>
                  </div>
                </div>

                {/* Crear cuenta */}
                <div>
                  <Link
                    to={ROUTES.register}
                    className="group block w-full rounded-card border border-border-subtle bg-card px-6 py-3.5 text-center font-medium text-fg transition-all duration-300 hover:border-border-subtle hover:bg-window"
                  >
                    <div className="flex items-center justify-center gap-2">
                      <span>Crear nueva cuenta</span>
                      <svg
                        className="h-4 w-4 transition-transform group-hover:translate-x-1"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M14 5l7 7m0 0l-7 7m7-7H3"
                        />
                      </svg>
                    </div>
                  </Link>
                </div>
              </div>
            </div>

            {/* Pie de página móvil */}
            <div className="mt-4 text-center text-sm text-muted md:hidden">
              © {new Date().getFullYear()} VIADCA by Zafiro Tours
            </div>
          </div>
        </div>

        {/* Pie de página desktop */}
        <div className="absolute right-0 bottom-0 hidden p-6 text-sm text-muted md:block">
          © {new Date().getFullYear()} VIADCA by Zafiro Tours. Todos los
          derechos reservados.
        </div>
      </main>
    </PageTransition>
  );
};

export default LoginPage;
