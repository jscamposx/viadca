import { useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../../../contexts/AuthContext";
import PageTransition from "../../../components/ui/PageTransition";
import {
  FiClock,
  FiMail,
  FiShield,
  FiRefreshCw,
  FiHome,
  FiLogOut,
  FiUser,
  FiCheckCircle,
  FiArrowLeft,
  FiHelpCircle,
  FiAlertTriangle,
  FiChevronRight,
} from "react-icons/fi";
import { ROUTES } from "../../../app/routes";

const PendingApprovalPage = () => {
  const { user, logout, updateProfile } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (user && user.rol === "admin") {
      navigate(ROUTES.admin, { replace: true });
    }
  }, [user, navigate]);

  const handleRefresh = async () => {
    try {
      await updateProfile();
    } catch (error) {
      console.error("Error al actualizar perfil:", error);
    }
  };

  const handleLogout = () => {
    logout();
  };

  return (
    <PageTransition>
      <div className="flex min-h-screen flex-col overflow-hidden bg-gradient-to-br from-gray-50 to-gray-100 md:flex-row">
        {/* Panel izquierdo */}
        <div className="relative hidden min-h-screen overflow-hidden bg-gradient-to-br from-amber-500 to-orange-600 md:flex md:w-1/2">
          <div className="absolute inset-0">
            <div className="absolute top-0 right-0 h-96 w-96 rounded-full bg-orange-500/20 blur-3xl"></div>
            <div className="absolute bottom-20 left-20 h-80 w-80 rounded-full bg-amber-500/20 blur-3xl"></div>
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
                <div className="text-sm text-amber-200">by Zafiro Tours</div>
              </div>

              <div className="mt-12 max-w-md lg:mt-16">
                <h2 className="mb-4 text-3xl font-bold md:text-4xl">
                  Aprobación Pendiente
                </h2>
                <p className="text-amber-100 opacity-90">
                  Estamos revisando tu solicitud para garantizar que cumples con
                  todos los requisitos necesarios para acceder al panel
                  administrativo.
                </p>
              </div>
            </div>

            <div className="flex flex-col gap-3">
              <div className="flex items-center gap-2 text-amber-200">
                <FiShield className="h-5 w-5" aria-hidden="true" />
                <span>Proceso de verificación seguro</span>
              </div>
              <div className="flex items-center gap-2 text-amber-200">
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
                className="group inline-flex items-center gap-2 font-medium text-amber-600 transition-colors hover:text-amber-800"
              >
                <FiArrowLeft
                  className="h-5 w-5 transition-transform group-hover:-translate-x-1"
                  aria-hidden="true"
                />
                <span>Volver al inicio</span>
              </Link>
            </div>

            {/* Tarjeta principal */}
            <div className="overflow-hidden rounded-2xl border border-amber-200 bg-white shadow-xl">
              {/* Cabecera con gradiente */}
              <div className="bg-gradient-to-r from-amber-500 to-orange-600 px-6 py-6 text-center sm:px-8">
                <div className="mb-4 flex items-center justify-center">
                  <div className="rounded-full bg-white/20 p-3">
                    <FiClock
                      className="h-8 w-8 text-white"
                      aria-hidden="true"
                    />
                  </div>
                </div>
                <h1 className="mb-2 text-2xl font-bold text-white">
                  Cuenta Pendiente de Aprobación
                </h1>
                <p className="text-center text-amber-100">
                  Tu registro está siendo revisado por nuestro equipo
                </p>
              </div>

              {/* Contenido */}
              <div className="p-6 md:p-8">
                {/* Información del usuario */}
                <div className="mb-6 rounded-xl border border-amber-200 bg-gradient-to-r from-amber-50 to-orange-50 p-5">
                  <div className="mb-4 flex items-center gap-3">
                    <div className="rounded-lg bg-amber-500 p-2">
                      <FiUser
                        className="h-5 w-5 text-white"
                        aria-hidden="true"
                      />
                    </div>
                    <div>
                      <h3 className="font-semibold text-amber-800">
                        Información de tu cuenta
                      </h3>
                      <p className="text-sm text-amber-600">
                        Estado actual del registro
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-3">
                    <div className="rounded-lg border border-amber-200 bg-white p-3">
                      <div className="mb-1 flex items-center gap-2">
                        <FiUser
                          className="h-4 w-4 text-amber-600"
                          aria-hidden="true"
                        />
                        <span className="font-medium text-gray-600">
                          Usuario:
                        </span>
                      </div>
                      <p className="truncate font-medium text-gray-800">
                        {user?.usuario}
                      </p>
                    </div>

                    <div className="rounded-lg border border-amber-200 bg-white p-3">
                      <div className="mb-1 flex items-center gap-2">
                        <FiMail
                          className="h-4 w-4 text-amber-600"
                          aria-hidden="true"
                        />
                        <span className="font-medium text-gray-600">
                          Email:
                        </span>
                      </div>
                      <p className="truncate font-medium text-gray-800">
                        {user?.correo}
                      </p>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div className="rounded-lg border border-amber-200 bg-white p-3">
                        <div className="mb-1 flex items-center gap-2">
                          <FiAlertTriangle
                            className="h-4 w-4 text-amber-600"
                            aria-hidden="true"
                          />
                          <span className="font-medium text-gray-600">
                            Estado:
                          </span>
                        </div>
                        <p className="font-medium text-amber-600">
                          Pre-autorizado
                        </p>
                      </div>

                      <div className="rounded-lg border border-amber-200 bg-white p-3">
                        <div className="mb-1 flex items-center gap-2">
                          <FiCheckCircle
                            className="h-4 w-4 text-green-600"
                            aria-hidden="true"
                          />
                          <span className="font-medium text-gray-600">
                            Email:
                          </span>
                        </div>
                        <p className="font-medium text-green-600">Verificado</p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Mensaje principal */}
                <div className="mb-6 rounded-xl border border-blue-200 bg-gradient-to-r from-blue-50 to-indigo-50 p-6">
                  <div className="flex flex-col items-center text-center">
                    <div className="mb-4 rounded-full bg-blue-100 p-3">
                      <FiShield
                        className="h-8 w-8 text-blue-600"
                        aria-hidden="true"
                      />
                    </div>
                    <h2 className="mb-3 text-xl font-bold text-gray-800">
                      ¡Gracias por registrarte!
                    </h2>
                    <p className="mb-4 text-gray-600">
                      Tu cuenta ha sido creada exitosamente y tu email ha sido
                      verificado. Ahora estamos revisando tu solicitud para
                      darte acceso completo al panel de administración.
                    </p>
                  </div>

                  <div className="mt-4 rounded-lg border border-blue-200 bg-white p-4">
                    <h3 className="mb-3 flex items-center gap-2 font-semibold text-blue-800">
                      <FiHelpCircle className="h-5 w-5" aria-hidden="true" />
                      ¿Qué sigue?
                    </h3>
                    <ul className="space-y-2 text-sm text-blue-700">
                      <li className="flex items-start gap-2">
                        <div
                          className="mt-0.5 rounded-full bg-blue-100 p-1"
                          aria-hidden="true"
                        >
                          <FiChevronRight className="h-3 w-3 text-blue-600" />
                        </div>
                        <span>Un administrador revisará tu solicitud</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <div
                          className="mt-0.5 rounded-full bg-blue-100 p-1"
                          aria-hidden="true"
                        >
                          <FiChevronRight className="h-3 w-3 text-blue-600" />
                        </div>
                        <span>
                          Recibirás un email cuando tu cuenta sea aprobada
                        </span>
                      </li>
                      <li className="flex items-start gap-2">
                        <div
                          className="mt-0.5 rounded-full bg-blue-100 p-1"
                          aria-hidden="true"
                        >
                          <FiChevronRight className="h-3 w-3 text-blue-600" />
                        </div>
                        <span>
                          Podrás acceder al panel administrativo completo
                        </span>
                      </li>
                    </ul>
                  </div>
                </div>

                {/* Estado de progreso */}
                <div
                  className="mb-6"
                  aria-label="Estado del proceso de aprobación"
                >
                  <h3 className="mb-4 text-center font-semibold text-gray-800">
                    Estado del Proceso
                  </h3>

                  <div className="relative mb-1">
                    <div
                      className="absolute top-1/2 h-1.5 w-full -translate-y-1/2 transform rounded-full bg-gray-200"
                      aria-hidden="true"
                    ></div>
                    <div
                      className="absolute top-1/2 h-1.5 -translate-y-1/2 transform rounded-full bg-gradient-to-r from-green-500 via-blue-500 to-amber-500"
                      style={{ width: "66%" }}
                    ></div>
                    <div className="relative flex justify-between">
                      <div className="z-10">
                        <div className="flex h-8 w-8 items-center justify-center rounded-full bg-green-500">
                          <FiCheckCircle
                            className="h-4 w-4 text-white"
                            aria-hidden="true"
                          />
                        </div>
                      </div>
                      <div className="z-10">
                        <div className="flex h-8 w-8 items-center justify-center rounded-full bg-green-500">
                          <FiCheckCircle
                            className="h-4 w-4 text-white"
                            aria-hidden="true"
                          />
                        </div>
                      </div>
                      <div className="z-10">
                        <div
                          className="flex h-8 w-8 animate-pulse items-center justify-center rounded-full bg-amber-500"
                          aria-live="polite"
                        >
                          <FiClock
                            className="h-4 w-4 text-white"
                            aria-hidden="true"
                          />
                        </div>
                      </div>
                      <div className="z-10">
                        <div className="flex h-8 w-8 items-center justify-center rounded-full bg-gray-300">
                          <FiClock
                            className="h-4 w-4 text-white"
                            aria-hidden="true"
                          />
                        </div>
                      </div>
                    </div>
                  </div>

                  <div
                    className="mt-4 flex justify-between text-center"
                    aria-hidden="true"
                  >
                    <div className="flex flex-col items-center">
                      <span className="text-xs font-medium text-green-600">
                        Registro
                      </span>
                      <span className="text-xs font-medium text-green-600">
                        Completado
                      </span>
                    </div>
                    <div className="flex flex-col items-center">
                      <span className="text-xs font-medium text-green-600">
                        Verificación
                      </span>
                      <span className="text-xs font-medium text-green-600">
                        Completado
                      </span>
                    </div>
                    <div className="flex flex-col items-center">
                      <span className="text-xs font-medium text-amber-600">
                        Aprobación
                      </span>
                      <span className="text-xs font-medium text-amber-600">
                        En proceso
                      </span>
                    </div>
                    <div className="flex flex-col items-center">
                      <span className="text-xs font-medium text-gray-500">
                        Acceso
                      </span>
                      <span className="text-xs font-medium text-gray-500">
                        Pendiente
                      </span>
                    </div>
                  </div>
                </div>

                {/* Tiempo estimado */}
                <div className="mb-6 flex items-start gap-4 rounded-xl border border-gray-200 bg-gradient-to-r from-gray-50 to-blue-50 p-4">
                  <div className="rounded-lg bg-blue-100 p-2">
                    <FiClock
                      className="h-6 w-6 text-blue-600"
                      aria-hidden="true"
                    />
                  </div>
                  <div>
                    <h4 className="mb-1 font-semibold text-gray-800">
                      Tiempo estimado de aprobación
                    </h4>
                    <p className="text-sm text-gray-600">
                      Normalmente procesamos las solicitudes en{" "}
                      <span className="font-medium text-blue-600">
                        24-48 horas
                      </span>
                    </p>
                  </div>
                </div>

                {/* Botones de acción */}
                <div className="grid grid-cols-1 gap-4">
                  <button
                    onClick={handleRefresh}
                    className="flex items-center justify-center gap-3 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-700 px-6 py-3.5 font-semibold text-white shadow-md transition-all duration-300 hover:from-blue-700 hover:to-indigo-800 hover:shadow-lg"
                    aria-label="Verificar estado"
                  >
                    <FiRefreshCw className="h-5 w-5" aria-hidden="true" />
                    <span>Verificar Estado</span>
                  </button>

                  <div className="grid grid-cols-2 gap-4">
                    <Link
                      to={ROUTES.home}
                      className="flex items-center justify-center gap-3 rounded-xl bg-gradient-to-r from-gray-600 to-gray-700 px-6 py-3.5 font-semibold text-white shadow-md transition-all duration-300 hover:from-gray-700 hover:to-gray-800 hover:shadow-lg"
                    >
                      <FiHome className="h-5 w-5" aria-hidden="true" />
                      <span>Ir al Inicio</span>
                    </Link>

                    <button
                      onClick={handleLogout}
                      className="flex items-center justify-center gap-3 rounded-xl bg-gradient-to-r from-red-600 to-rose-700 px-6 py-3.5 font-semibold text-white shadow-md transition-all duration-300 hover:from-red-700 hover:to-rose-800 hover:shadow-lg"
                      aria-label="Cerrar sesión"
                    >
                      <FiLogOut className="h-5 w-5" aria-hidden="true" />
                      <span>Cerrar Sesión</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* Información de contacto */}
            <div className="mt-6 rounded-xl border border-amber-200 bg-white p-4 shadow-sm">
              <div className="flex items-start gap-3">
                <div className="rounded-full bg-amber-100 p-2">
                  <FiMail
                    className="h-5 w-5 text-amber-600"
                    aria-hidden="true"
                  />
                </div>
                <div>
                  <h3 className="mb-1 font-semibold text-gray-800">
                    ¿Necesitas ayuda?
                  </h3>
                  <p className="text-sm text-gray-600">
                    Si tienes alguna pregunta sobre tu solicitud, puedes
                    contactarnos en{" "}
                    <a
                      href="mailto:admin@viajes.com"
                      className="font-medium text-amber-600 hover:text-amber-700"
                    >
                      admin@viajes.com
                    </a>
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
    </PageTransition>
  );
};

export default PendingApprovalPage;
