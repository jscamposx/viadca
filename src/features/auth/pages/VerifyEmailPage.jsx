import { useState, useEffect } from "react";
import { useSearchParams, Link } from "react-router-dom";
import { useAuth } from "../../../contexts/AuthContext";
import PageTransition from "../../../components/ui/PageTransition";
import {
  FiMail,
  FiCheckCircle,
  FiAlertCircle,
  FiLoader,
  FiArrowLeft,
  FiUserCheck,
  FiHelpCircle,
  FiShield,
} from "react-icons/fi";
import { ROUTES } from "../../../app/routes";

const VerifyEmailPage = () => {
  const [searchParams] = useSearchParams();
  const { verifyEmail } = useAuth();

  const [status, setStatus] = useState("loading"); // loading, success, error
  const [message, setMessage] = useState("");

  const token = searchParams.get("token");

  useEffect(() => {
    const handleVerification = async () => {
      if (!token) {
        setStatus("error");
        setMessage("Token de verificación no válido");
        return;
      }

      try {
        const response = await verifyEmail(token);
        setStatus("success");
        setMessage(
          response.message || "¡Tu email ha sido verificado correctamente!",
        );
      } catch (error) {
        setStatus("error");
        setMessage(
          error.response?.data?.message ||
            "Error al verificar el email. El token puede haber expirado.",
        );
      }
    };

    handleVerification();
  }, [token, verifyEmail]);

  const getStatusConfig = () => {
    switch (status) {
      case "loading":
        return {
          icon: (
            <FiLoader
              className="h-16 w-16 animate-spin text-indigo-600"
              aria-hidden="true"
            />
          ),
          bg: "from-indigo-50 to-blue-50",
          card: "border-indigo-200 bg-white",
          text: "text-indigo-700",
          title: "Verificando Email",
          button:
            "from-indigo-600 to-blue-600 hover:from-indigo-700 hover:to-blue-700",
          gradient: "from-indigo-600 to-blue-600",
        };
      case "success":
        return {
          icon: (
            <FiCheckCircle
              className="h-16 w-16 text-green-600"
              aria-hidden="true"
            />
          ),
          bg: "from-green-50 to-emerald-50",
          card: "border-green-200 bg-white",
          text: "text-green-700",
          title: "¡Email Verificado!",
          button:
            "from-green-600 to-emerald-700 hover:from-green-700 hover:to-emerald-800",
          gradient: "from-green-600 to-emerald-600",
        };
      case "error":
        return {
          icon: (
            <FiAlertCircle
              className="h-16 w-16 text-red-600"
              aria-hidden="true"
            />
          ),
          bg: "from-red-50 to-rose-50",
          card: "border-red-200 bg-white",
          text: "text-red-700",
          title: "Error de Verificación",
          button:
            "from-red-600 to-rose-700 hover:from-red-700 hover:to-rose-800",
          gradient: "from-red-600 to-rose-600",
        };
      default:
        return {
          icon: (
            <FiMail className="h-16 w-16 text-gray-600" aria-hidden="true" />
          ),
          bg: "from-gray-50 to-slate-50",
          card: "border-gray-200 bg-white",
          text: "text-gray-600",
          title: "Verificación de Email",
          button:
            "from-gray-600 to-slate-700 hover:from-gray-700 hover:to-slate-800",
          gradient: "from-gray-600 to-slate-600",
        };
    }
  };

  const statusConfig = getStatusConfig();

  return (
    <PageTransition>
      <div className="flex min-h-screen flex-col overflow-hidden bg-gradient-to-br from-gray-50 to-gray-100 md:flex-row">
        {/* Panel izquierdo */}
        <div className="relative hidden min-h-screen overflow-hidden bg-gradient-to-br from-indigo-600 to-blue-600 md:flex md:w-1/2">
          <div className="absolute inset-0">
            <div className="absolute top-0 right-0 h-96 w-96 rounded-full bg-blue-500/10 blur-3xl"></div>
            <div className="absolute bottom-20 left-20 h-80 w-80 rounded-full bg-indigo-500/20 blur-3xl"></div>
            <div className="absolute top-1/3 left-1/4 h-64 w-64 rounded-full bg-white/10 blur-2xl"></div>

            <div className="absolute inset-0 opacity-20" aria-hidden="true">
              <div className="absolute top-10 left-10 h-16 w-16 rotate-45 rounded-lg border-2 border-white"></div>
              <div className="absolute top-40 right-20 h-24 w-24 rotate-12 rounded-lg border-2 border-white"></div>
              <div className="absolute bottom-20 left-1/3 h-20 w-20 rotate-30 rounded-lg border-2 border-white"></div>
            </div>
          </div>

          <div className="relative z-10 flex h-full flex-col justify-between p-10 text-white lg:p-12">
            <div>
              <div className="mb-6">
                <div className="text-3xl font-bold">VIADCA</div>
                <div className="text-sm text-blue-200">by Zafiro Tours</div>
              </div>

              <div className="mt-12 max-w-md lg:mt-16">
                <h2 className="mb-4 text-3xl font-bold md:text-4xl">
                  Verificación de cuenta
                </h2>
                <p className="text-blue-100 opacity-90">
                  Estamos verificando tu dirección de email para garantizar la
                  seguridad de tu cuenta y activar todas las funciones
                  disponibles.
                </p>
              </div>
            </div>

            <div className="flex flex-col gap-3">
              <div className="flex items-center gap-2 text-blue-200">
                <FiShield className="h-5 w-5" aria-hidden="true" />
                <span>Protección de datos garantizada</span>
              </div>
              <div className="flex items-center gap-2 text-blue-200">
                <div
                  className="h-3 w-3 animate-pulse rounded-full bg-green-400"
                  aria-hidden="true"
                ></div>
                <span>+50,000 viajeros satisfechos</span>
              </div>
            </div>
          </div>
        </div>

        {/* Contenido principal */}
        <div className="flex min-h-[calc(100vh-80px)] flex-1 items-center justify-center md:min-h-0">
          <div className="w-full max-w-[28rem] p-4 sm:max-w-md md:max-w-lg md:p-6">
            {/* Volver al inicio - Mobile */}
            <div className="mb-6 md:hidden">
              <Link
                to={ROUTES.home}
                className="group inline-flex items-center gap-2 font-medium text-indigo-600 transition-colors hover:text-indigo-800"
              >
                <FiArrowLeft
                  className="h-5 w-5 transition-transform group-hover:-translate-x-1"
                  aria-hidden="true"
                />
                <span>Volver al inicio</span>
              </Link>
            </div>

            {/* Tarjeta principal */}
            <div
              className={`overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-xl`}
            >
              {/* Cabecera con gradiente */}
              <div
                className={`bg-gradient-to-r ${statusConfig.gradient} px-6 py-6 sm:px-8`}
              >
                <div className="mb-4 flex items-center justify-center">
                  <div className="rounded-full bg-white/20 p-3">
                    <FiUserCheck
                      className="h-8 w-8 text-white"
                      aria-hidden="true"
                    />
                  </div>
                </div>
                <h1 className="text-center text-2xl font-bold text-white">
                  {statusConfig.title}
                </h1>
                <p className="mt-1 text-center text-blue-100">
                  {status === "loading"
                    ? "Estamos procesando tu verificación"
                    : status === "success"
                      ? "Tu cuenta ha sido verificada"
                      : "Hubo un problema con la verificación"}
                </p>
              </div>

              {/* Contenido */}
              <div className="p-6 md:p-8">
                {/* Icono de estado */}
                <div className="mb-6 flex justify-center">
                  {statusConfig.icon}
                </div>

                {/* Mensaje */}
                <p
                  className={`mb-8 text-center text-base md:text-lg ${statusConfig.text}`}
                  role={status === "error" ? "alert" : "status"}
                  aria-live={status === "error" ? "assertive" : "polite"}
                >
                  {message}
                </p>

                {/* Botones de acción */}
                {status === "success" && (
                  <div className="space-y-4">
                    <Link
                      to={ROUTES.login}
                      className={`inline-block w-full bg-gradient-to-r ${statusConfig.button} transform rounded-xl px-6 py-3.5 text-center font-semibold text-white shadow-md transition-all duration-300 hover:-translate-y-0.5 hover:shadow-lg`}
                    >
                      Iniciar Sesión
                    </Link>
                    <div className="text-center">
                      <Link
                        to={ROUTES.home}
                        className="font-medium text-indigo-600 transition-colors hover:text-indigo-800"
                      >
                        Volver al inicio
                      </Link>
                    </div>
                  </div>
                )}

                {status === "error" && (
                  <div className="space-y-4">
                    <div className="flex flex-col gap-4">
                      <Link
                        to={ROUTES.register}
                        className={`bg-gradient-to-r text-center ${statusConfig.button} rounded-xl px-6 py-3.5 font-semibold text-white shadow-md transition-all duration-300 hover:shadow-lg`}
                      >
                        Registrarse de Nuevo
                      </Link>
                      <Link
                        to={ROUTES.login}
                        className="rounded-xl border border-indigo-600 bg-white px-6 py-3.5 text-center font-semibold text-indigo-600 shadow-sm transition-colors hover:bg-indigo-50"
                      >
                        Intentar Iniciar Sesión
                      </Link>
                    </div>
                    <div className="text-center">
                      <Link
                        to={ROUTES.home}
                        className="text-gray-600 transition-colors hover:text-gray-800"
                      >
                        Volver al inicio
                      </Link>
                    </div>
                  </div>
                )}

                {status === "loading" && (
                  <div className="text-center">
                    <p className="mb-4 text-sm text-gray-600">
                      Por favor espera mientras verificamos tu email...
                    </p>
                    <div className="rounded-xl border border-indigo-200 bg-indigo-50 p-4">
                      <p className="text-sm text-indigo-700">
                        Este proceso puede tomar unos segundos. No cierres esta
                        página.
                      </p>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Información adicional */}
            {status === "success" && (
              <div className="mt-6 rounded-xl border border-green-200 bg-white p-4 shadow-sm">
                <div className="flex items-start gap-3">
                  <div className="rounded-full bg-green-100 p-2">
                    <FiCheckCircle
                      className="h-5 w-5 text-green-600"
                      aria-hidden="true"
                    />
                  </div>
                  <div>
                    <h3 className="mb-1 font-semibold text-green-800">
                      ¡Cuenta verificada!
                    </h3>
                    <p className="text-sm text-green-700">
                      Ahora puedes acceder a todas las funciones del sistema. Te
                      recomendamos completar tu perfil para una mejor
                      experiencia.
                    </p>
                  </div>
                </div>
              </div>
            )}

            {status === "error" && (
              <div
                className="mt-6 rounded-xl border border-red-200 bg-white p-4 shadow-sm"
                role="note"
              >
                <div className="flex items-start gap-3">
                  <div className="rounded-full bg-red-100 p-2">
                    <FiHelpCircle
                      className="h-5 w-5 text-red-600"
                      aria-hidden="true"
                    />
                  </div>
                  <div>
                    <h3 className="mb-1 font-semibold text-red-800">
                      ¿Necesitas ayuda?
                    </h3>
                    <p className="text-sm text-red-700">
                      Si continúas teniendo problemas, contacta a nuestro equipo
                      de soporte en soporte@empresa.com o intenta registrarte
                      nuevamente.
                    </p>
                  </div>
                </div>
              </div>
            )}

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

export default VerifyEmailPage;
