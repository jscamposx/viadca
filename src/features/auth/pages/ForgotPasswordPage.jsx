import { useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../../../contexts/AuthContext";
import PageTransition from "../../../components/ui/PageTransition";
import {
  FiMail,
  FiArrowLeft,
  FiAlertCircle,
  FiCheckCircle,
  FiSend,
  FiLock,
  FiHelpCircle,
} from "react-icons/fi";
import { ROUTES } from "../../../app/routes";

const ForgotPasswordPage = () => {
  const { forgotPassword } = useAuth();

  const [email, setEmail] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [isSuccess, setIsSuccess] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!email.trim()) {
      setError("El email es requerido");
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError("El email no es válido");
      return;
    }

    setIsLoading(true);
    setMessage("");
    setError("");

    try {
      const response = await forgotPassword(email);
      setIsSuccess(true);
      setMessage(
        response.message ||
          "Se ha enviado un enlace de recuperación a tu email",
      );
    } catch (error) {
      if (error.response?.data?.message) {
        setError(error.response.data.message);
      } else {
        setError("Error al enviar el email de recuperación. Intenta de nuevo.");
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleEmailChange = (e) => {
    setEmail(e.target.value);
    if (error) {
      setError("");
    }
  };

  if (isSuccess) {
    return (
      <div className="flex min-h-screen flex-col overflow-hidden bg-gradient-to-br from-green-50 via-emerald-50 to-teal-50 md:flex-row">
        {/* Panel visual para escritorio */}
        <div className="relative hidden min-h-screen overflow-hidden bg-gradient-to-br from-green-600 to-emerald-700 md:flex md:w-1/2">
          <div className="absolute inset-0">
            <div className="absolute top-0 right-0 h-96 w-96 rounded-full bg-emerald-500/10 blur-3xl"></div>
            <div className="absolute bottom-20 left-20 h-80 w-80 rounded-full bg-green-500/20 blur-3xl"></div>
            <div className="absolute top-1/3 left-1/4 h-64 w-64 rounded-full bg-white/10 blur-2xl"></div>

            {/* Patrón geométrico */}
            <div className="absolute inset-0 opacity-20">
              <div className="absolute top-10 left-10 h-16 w-16 rotate-45 rounded-lg border-2 border-white"></div>
              <div className="absolute top-40 right-20 h-24 w-24 rotate-12 rounded-lg border-2 border-white"></div>
              <div className="absolute bottom-20 left-1/3 h-20 w-20 rotate-30 rounded-lg border-2 border-white"></div>
            </div>
          </div>

          <div className="relative z-10 flex h-full flex-col justify-between p-12 text-white">
            <div>
              <div className="mb-6">
                <div className="text-3xl font-bold">VIADCA</div>
                <div className="text-sm text-green-200">by Zafiro Tours</div>
              </div>

              <div className="mt-16 max-w-md">
                <h2 className="mb-4 text-3xl font-bold md:text-4xl">
                  Seguridad ante todo
                </h2>
                <p className="text-green-100 opacity-90">
                  Protegemos tus datos y te ayudamos a recuperar el acceso a tu
                  cuenta de forma segura.
                </p>
              </div>
            </div>

            <div>
              <div className="flex items-center gap-2 text-sm text-green-200">
                <div className="h-3 w-3 animate-pulse rounded-full bg-white"></div>
                <span>+50,000 viajeros protegidos</span>
              </div>
            </div>
          </div>
        </div>

        {/* Contenido principal */}
        <div className="flex min-h-[calc(100vh-80px)] flex-1 items-center justify-center md:min-h-0">
          <div className="w-full max-w-md p-4 sm:max-w-lg md:max-w-xl md:p-6 lg:p-8">
            {/* Cabecera para móvil */}
            <div className="mb-6 text-center md:hidden">
              <div className="mb-4 flex justify-center">
                <div className="inline-flex rounded-full bg-gradient-to-r from-green-600 to-emerald-600 p-3">
                  <FiCheckCircle className="h-8 w-8 text-white" />
                </div>
              </div>
              <h1 className="mb-1 text-2xl font-bold text-gray-800">
                ¡Email Enviado!
              </h1>
              <p className="text-gray-600">Revisa tu bandeja de entrada</p>
            </div>

            {/* Volver al inicio */}
            <div className="mb-6">
              <Link
                to={ROUTES.home}
                className="group inline-flex items-center gap-2 font-medium text-gray-600 transition-colors hover:text-gray-900"
              >
                <FiArrowLeft className="h-5 w-5 transition-transform group-hover:-translate-x-1" />
                <span>Volver al inicio</span>
              </Link>
            </div>

            {/* Contenedor del formulario con altura adaptable */}
            <div className="overflow-hidden rounded-2xl border border-green-200 bg-white shadow-xl">
              <div className="p-6 md:p-8">
                {/* Título para escritorio */}
                <div className="mb-8 hidden md:block">
                  <h1 className="mb-2 text-3xl font-bold text-gray-800">
                    ¡Email Enviado!
                  </h1>
                  <p className="text-gray-500">Revisa tu bandeja de entrada</p>
                </div>

                {/* Mensaje */}
                <div
                  className="mb-6 flex items-start gap-3 rounded-xl border border-green-200 bg-green-50 p-4 text-green-700"
                  role="alert"
                  aria-live="polite"
                >
                  <FiCheckCircle className="mt-0.5 h-5 w-5 flex-shrink-0" />
                  <span className="text-sm font-medium">{message}</span>
                </div>

                <div className="space-y-6">
                  <Link
                    to={ROUTES.login}
                    className="inline-block w-full transform rounded-xl bg-gradient-to-r from-green-600 to-emerald-600 px-6 py-3.5 text-center font-semibold text-white shadow-md transition-all duration-300 hover:-translate-y-0.5 hover:from-green-700 hover:to-emerald-700 hover:shadow-lg"
                  >
                    Volver al Login
                  </Link>

                  <button
                    onClick={() => {
                      setIsSuccess(false);
                      setEmail("");
                      setMessage("");
                    }}
                    className="w-full text-center font-medium text-green-600 transition-colors hover:text-green-700"
                  >
                    Enviar otro email
                  </button>
                </div>
              </div>
            </div>

            {/* Información adicional */}
            <div className="mt-6 rounded-xl border border-green-200 bg-white p-4 shadow-sm">
              <div className="flex items-start gap-3">
                <div className="rounded-full bg-green-100 p-2">
                  <FiHelpCircle className="h-5 w-5 text-green-600" />
                </div>
                <div>
                  <h3 className="mb-1 font-semibold text-gray-800">
                    ¿No recibiste el email?
                  </h3>
                  <p className="text-sm text-gray-600">
                    Revisa tu carpeta de spam o solicita un nuevo enlace. El
                    enlace es válido por 1 hora.
                  </p>
                </div>
              </div>
            </div>

            {/* Pie de página móvil */}
            <div className="mt-4 text-center text-sm text-gray-500 md:hidden">
              © {new Date().getFullYear()} VIADCA by Zafiro Tours
            </div>
          </div>
        </div>

        {/* Pie de página desktop */}
        <div className="absolute right-0 bottom-0 hidden p-6 text-sm text-gray-500 md:block">
          © {new Date().getFullYear()} VIADCA by Zafiro Tours. Todos los
          derechos reservados.
        </div>
      </div>
    );
  }

  return (
    <PageTransition>
      <div className="flex min-h-screen flex-col overflow-hidden bg-gradient-to-br from-indigo-50 via-blue-50 to-purple-50 md:flex-row">
        {/* Panel visual para escritorio */}
        <div className="relative hidden min-h-screen overflow-hidden bg-gradient-to-br from-indigo-600 to-purple-700 md:flex md:w-1/2">
          <div className="absolute inset-0">
            <div className="absolute top-0 right-0 h-96 w-96 rounded-full bg-purple-500/10 blur-3xl"></div>
            <div className="absolute bottom-20 left-20 h-80 w-80 rounded-full bg-indigo-500/20 blur-3xl"></div>
            <div className="absolute top-1/3 left-1/4 h-64 w-64 rounded-full bg-white/10 blur-2xl"></div>

            {/* Patrón geométrico */}
            <div className="absolute inset-0 opacity-20">
              <div className="absolute top-10 left-10 h-16 w-16 rotate-45 rounded-lg border-2 border-white"></div>
              <div className="absolute top-40 right-20 h-24 w-24 rotate-12 rounded-lg border-2 border-white"></div>
              <div className="absolute bottom-20 left-1/3 h-20 w-20 rotate-30 rounded-lg border-2 border-white"></div>
            </div>
          </div>

          <div className="relative z-10 flex h-full flex-col justify-between p-12 text-white">
            <div>
              <div className="mb-6">
                <div className="text-3xl font-bold">VIADCA</div>
                <div className="text-sm text-indigo-200">by Zafiro Tours</div>
              </div>

              <div className="mt-16 max-w-md">
                <h2 className="mb-4 text-3xl font-bold md:text-4xl">
                  Recupera tu acceso
                </h2>
                <p className="text-indigo-100 opacity-90">
                  Te ayudaremos a restablecer tu contraseña de forma segura y
                  rápida.
                </p>
              </div>
            </div>

            <div>
              <div className="flex items-center gap-2 text-sm text-indigo-200">
                <div className="h-3 w-3 animate-pulse rounded-full bg-green-400"></div>
                <span>Sistema de seguridad certificado</span>
              </div>
            </div>
          </div>
        </div>

        {/* Contenido principal */}
        <div className="flex min-h-[calc(100vh-80px)] flex-1 items-center justify-center md:min-h-0">
          <div className="w-full max-w-md p-4 sm:max-w-lg md:max-w-xl md:p-6 lg:p-8">
            {/* Cabecera para móvil */}
            <div className="mb-6 text-center md:hidden">
              <div className="mb-4 flex justify-center">
                <div className="inline-flex rounded-full bg-gradient-to-r from-indigo-600 to-purple-600 p-3">
                  <FiLock className="h-8 w-8 text-white" />
                </div>
              </div>
              <h1 className="mb-1 text-2xl font-bold text-gray-800">
                Recuperar Contraseña
              </h1>
              <p className="text-gray-600">Te enviaremos un enlace seguro</p>
            </div>

            {/* Volver al inicio */}
            <div className="mb-6">
              <Link
                to={ROUTES.home}
                className="group inline-flex items-center gap-2 font-medium text-gray-600 transition-colors hover:text-gray-900"
              >
                <FiArrowLeft className="h-5 w-5 transition-transform group-hover:-translate-x-1" />
                <span>Volver al inicio</span>
              </Link>
            </div>

            {/* Contenedor del formulario con altura adaptable */}
            <div className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-xl">
              <div className="p-6 md:p-8">
                {/* Título para escritorio */}
                <div className="mb-8 hidden md:block">
                  <h1 className="mb-2 text-3xl font-bold text-gray-800">
                    Recuperar Contraseña
                  </h1>
                  <p className="text-gray-500">
                    Ingresa tu email para recibir un enlace seguro
                  </p>
                </div>

                {/* Mensaje de error */}
                {error && (
                  <div
                    className="mb-6 flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-red-700"
                    role="alert"
                    aria-live="assertive"
                  >
                    <FiAlertCircle className="mt-0.5 h-5 w-5 flex-shrink-0" />
                    <span className="text-sm font-medium">{error}</span>
                  </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-6">
                  {/* Campo Email */}
                  <div>
                    <label
                      htmlFor="email"
                      className="mb-2 block text-sm font-medium text-gray-700"
                    >
                      Email
                    </label>
                    <div className="relative">
                      <div className="absolute top-1/2 left-3 -translate-y-1/2 transform text-gray-400">
                        <FiMail className="h-5 w-5" />
                      </div>
                      <input
                        id="email"
                        type="email"
                        value={email}
                        onChange={handleEmailChange}
                        className={`w-full rounded-xl border py-3.5 pr-4 pl-11 transition-all duration-300 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-300 ${
                          error
                            ? "border-red-300 bg-red-50"
                            : "border-gray-300 hover:border-gray-400"
                        }`}
                        placeholder="usuario@ejemplo.com"
                        disabled={isLoading}
                        required
                        aria-invalid={Boolean(error)}
                        aria-describedby={error ? "email-error" : undefined}
                      />
                    </div>
                    {error && (
                      <p
                        id="email-error"
                        className="mt-2 flex items-center gap-2 text-sm text-red-600"
                      >
                        <FiAlertCircle className="h-4 w-4" />
                        {error}
                      </p>
                    )}
                  </div>

                  {/* Botón de Envío */}
                  <button
                    type="submit"
                    disabled={isLoading}
                    aria-busy={isLoading}
                    className="group w-full transform rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 px-6 py-3.5 font-medium text-white shadow-md transition-all duration-300 hover:-translate-y-0.5 hover:from-indigo-700 hover:to-purple-700 hover:shadow-lg disabled:transform-none disabled:cursor-not-allowed disabled:opacity-70"
                  >
                    <div className="flex items-center justify-center gap-3">
                      {isLoading ? (
                        <>
                          <div
                            className="h-5 w-5 animate-spin rounded-full border-2 border-white border-t-transparent"
                            aria-hidden="true"
                          ></div>
                          <span>Enviando...</span>
                        </>
                      ) : (
                        <>
                          <span>Enviar Enlace</span>
                          <FiSend className="h-5 w-5 transition-transform group-hover:translate-x-1" />
                        </>
                      )}
                    </div>
                  </button>
                </form>

                {/* Enlaces adicionales */}
                <div className="mt-8 border-t border-gray-200 pt-5">
                  <div className="flex flex-col justify-between gap-4 text-sm sm:flex-row">
                    <Link
                      to={ROUTES.login}
                      className="inline-flex items-center gap-2 font-medium text-indigo-600 transition-colors hover:text-indigo-800"
                    >
                      <FiArrowLeft className="h-4 w-4" />
                      <span>Volver al Login</span>
                    </Link>
                    <Link
                      to={ROUTES.register}
                      className="text-gray-600 transition-colors hover:text-gray-800"
                    >
                      ¿No tienes cuenta? Regístrate
                    </Link>
                  </div>
                </div>
              </div>
            </div>

            {/* Información adicional */}
            <div className="mt-6 rounded-xl border border-indigo-200 bg-white p-4 shadow-sm">
              <div className="flex items-start gap-3">
                <div className="rounded-full bg-indigo-100 p-2">
                  <FiHelpCircle className="h-5 w-5 text-indigo-600" />
                </div>
                <div>
                  <h3 className="mb-1 font-semibold text-gray-800">
                    ¿Cómo funciona?
                  </h3>
                  <ul className="space-y-1 text-sm text-gray-600">
                    <li className="flex items-start gap-2">
                      <span className="inline-flex h-5 w-5 flex-shrink-0 items-center justify-center rounded-full bg-indigo-100">
                        <span className="h-1.5 w-1.5 rounded-full bg-indigo-600"></span>
                      </span>
                      <span>Recibirás un email con un enlace seguro</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="inline-flex h-5 w-5 flex-shrink-0 items-center justify-center rounded-full bg-indigo-100">
                        <span className="h-1.5 w-1.5 rounded-full bg-indigo-600"></span>
                      </span>
                      <span>El enlace es válido por 1 hora</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="inline-flex h-5 w-5 flex-shrink-0 items-center justify-center rounded-full bg-indigo-100">
                        <span className="h-1.5 w-1.5 rounded-full bg-indigo-600"></span>
                      </span>
                      <span>Podrás crear una nueva contraseña</span>
                    </li>
                  </ul>
                </div>
              </div>
            </div>

            {/* Pie de página móvil */}
            <div className="mt-4 text-center text-sm text-gray-500 md:hidden">
              © {new Date().getFullYear()} VIADCA by Zafiro Tours
            </div>
          </div>
        </div>

        {/* Pie de página desktop */}
        <div className="absolute right-0 bottom-0 hidden p-6 text-sm text-gray-500 md:block">
          © {new Date().getFullYear()} VIADCA by Zafiro Tours. Todos los
          derechos reservados.
        </div>
      </div>
    </PageTransition>
  );
};

export default ForgotPasswordPage;
