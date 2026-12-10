import { useState, useEffect, useRef } from "react";
import { cn } from "@/shared/utils/cn";
import { useSearchParams, Link } from "react-router-dom";
import { useAuth } from "@/app/AuthContext";
import PageTransition from "@/shared/components/ui/PageTransition";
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
import { ROUTES } from "@/app/routes";
import { usePageSeo } from "@/app/usePageSeo";
import { mensajeDeError, mensajeDeRespuesta } from "@/shared/api/parseResponse";

const VerifyEmailPage = () => {
  usePageSeo(ROUTES.verifyEmail);
  const [searchParams] = useSearchParams();
  const { verifyEmail } = useAuth();

  const [status, setStatus] = useState("loading"); // loading, success, error
  const [message, setMessage] = useState("");

  const token = searchParams.get("token");

  /**
   * Un token de verificación es de **un solo uso**: la segunda llamada
   * devuelve "token inválido o expirado". Y StrictMode invoca este efecto
   * dos veces en desarrollo, así que sin esta guarda un enlace **válido**
   * se ve como error — medido en la pestaña de red: dos POST a
   * `/usuarios/verify-email`.
   *
   * En producción no hay StrictMode y `verifyEmail` es un `useCallback`
   * con dependencias vacías, así que allí ya corría una sola vez. Lo que
   * esto arregla es el desarrollo, que es el **único** sitio donde este
   * flujo se puede probar: hace falta un token real de un correo real, y
   * sin la guarda no se distingue el fallo de verdad del artefacto.
   *
   * Va por `token` y no por un booleano para que un enlace distinto en la
   * misma página sí se verifique.
   */
  const tokenConsumido = useRef<string | null>(null);

  useEffect(() => {
    const handleVerification = async () => {
      if (!token) {
        setStatus("error");
        setMessage("Token de verificación no válido");
        return;
      }

      if (tokenConsumido.current === token) return;
      tokenConsumido.current = token;

      try {
        const response = await verifyEmail(token);
        setStatus("success");
        setMessage(
          mensajeDeRespuesta(
            response,
            "¡Tu email ha sido verificado correctamente!",
          ),
        );
      } catch (error) {
        setStatus("error");
        const porDefecto =
          "Error al verificar el email. El token puede haber expirado.";
        setMessage(mensajeDeError(error, porDefecto) ?? porDefecto);
      }
    };

    void handleVerification();
  }, [token, verifyEmail]);

  const getStatusConfig = () => {
    switch (status) {
      case "loading":
        return {
          icon: (
            <FiLoader
              className="h-16 w-16 animate-spin text-accent"
              aria-hidden="true"
            />
          ),
          text: "text-accent",
          title: "Verificando Email",
          banda: "bg-accent-bg text-accent-fg",
        };
      case "success":
        return {
          icon: (
            <FiCheckCircle
              className="h-16 w-16 text-success"
              aria-hidden="true"
            />
          ),
          text: "text-success",
          title: "¡Email Verificado!",
          banda: "bg-success-bg text-success-fg",
        };
      case "error":
        return {
          icon: (
            <FiAlertCircle
              className="h-16 w-16 text-destructive"
              aria-hidden="true"
            />
          ),
          text: "text-destructive",
          title: "Error de Verificación",
          banda: "bg-destructive-bg text-destructive-fg",
        };
      default:
        return {
          icon: <FiMail className="h-16 w-16 text-muted" aria-hidden="true" />,
          text: "text-muted",
          title: "Verificación de Email",
          banda: "bg-accent-bg text-accent-fg",
        };
    }
  };

  const statusConfig = getStatusConfig();

  return (
    <PageTransition>
      <main
        id="main-content"
        className="flex min-h-screen flex-col overflow-hidden bg-window md:flex-row"
      >
        {/* Panel izquierdo */}
        <div className="relative hidden min-h-screen overflow-hidden bg-accent-bg md:flex md:w-1/2">
          <div className="absolute inset-0">
            <div className="absolute top-0 right-0 h-96 w-96 rounded-full bg-accent-bg/10 blur-3xl"></div>
            <div className="absolute bottom-20 left-20 h-80 w-80 rounded-full bg-accent-bg/20 blur-3xl"></div>
            <div className="absolute top-1/3 left-1/4 h-64 w-64 rounded-full bg-white/10 blur-2xl"></div>

            <div className="absolute inset-0 opacity-20" aria-hidden="true">
              <div className="absolute top-10 left-10 h-16 w-16 rotate-45 rounded-control border-2 border-white"></div>
              <div className="absolute top-40 right-20 h-24 w-24 rotate-12 rounded-control border-2 border-white"></div>
              <div className="absolute bottom-20 left-1/3 h-20 w-20 rotate-30 rounded-control border-2 border-white"></div>
            </div>
          </div>

          <div className="relative z-10 flex h-full flex-col justify-between p-10 text-white lg:p-12">
            <div>
              <div className="mb-6">
                <div className="text-3xl font-bold">VIADCA</div>
                <div className="text-sm text-accent-fg">by Zafiro Tours</div>
              </div>

              <div className="mt-12 max-w-md lg:mt-16">
                <h2 className="mb-4 text-3xl font-bold md:text-4xl">
                  Verificación de cuenta
                </h2>
                <p className="text-accent-fg opacity-90">
                  Estamos verificando tu dirección de email para garantizar la
                  seguridad de tu cuenta y activar todas las funciones
                  disponibles.
                </p>
              </div>
            </div>

            <div className="flex flex-col gap-3">
              <div className="flex items-center gap-2 text-accent-fg">
                <FiShield className="h-5 w-5" aria-hidden="true" />
                <span>Protección de datos garantizada</span>
              </div>
              <div className="flex items-center gap-2 text-accent-fg">
                <div
                  className="h-3 w-3 animate-pulse rounded-full bg-success/10"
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
                className="group inline-flex items-center gap-2 font-medium text-accent transition-colors hover:text-accent"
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
              className={`overflow-hidden rounded-card border border-border-subtle bg-card`}
            >
              {/* Cabecera con gradiente */}
              <div className={cn(statusConfig.banda, "px-6 py-6 sm:px-8")}>
                <div className="mb-4 flex items-center justify-center">
                  <div className="rounded-full bg-white/20 p-3">
                    <FiUserCheck className="h-8 w-8" aria-hidden="true" />
                  </div>
                </div>
                <h1 className="text-center text-2xl font-bold">
                  {statusConfig.title}
                </h1>
                {/* Hereda el primer plano de la banda, que cambia con el
                    estado: cada banda declara su par fondo/texto, porque el
                    blanco solo pasa sobre el rojo y el azul, no sobre el
                    verde (2,3:1). La jerarquia la da el tamano, no un alfa:
                    atenuar este parrafo lo baja de 4,5:1 sobre el verde. */}
                <p className="mt-1 text-center">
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
                      className="inline-block w-full transform rounded-card bg-accent-bg px-6 py-3.5 text-center font-semibold text-white transition-all duration-300 hover:-translate-y-0.5"
                    >
                      Iniciar Sesión
                    </Link>
                    <div className="text-center">
                      <Link
                        to={ROUTES.home}
                        className="font-medium text-accent transition-colors hover:text-accent"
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
                        className="rounded-card bg-accent-bg px-6 py-3.5 text-center font-semibold text-white transition-all duration-300"
                      >
                        Registrarse de Nuevo
                      </Link>
                      <Link
                        to={ROUTES.login}
                        className="rounded-card border border-accent bg-card px-6 py-3.5 text-center font-semibold text-accent transition-colors hover:bg-accent/10"
                      >
                        Intentar Iniciar Sesión
                      </Link>
                    </div>
                    <div className="text-center">
                      <Link
                        to={ROUTES.home}
                        className="text-muted transition-colors hover:text-fg"
                      >
                        Volver al inicio
                      </Link>
                    </div>
                  </div>
                )}

                {status === "loading" && (
                  <div className="text-center">
                    <p className="mb-4 text-sm text-muted">
                      Por favor espera mientras verificamos tu email...
                    </p>
                    <div className="rounded-card border border-accent/25 bg-accent/10 p-4">
                      <p className="text-sm text-accent">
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
              <div className="mt-6 rounded-card border border-success/25 bg-card p-4">
                <div className="flex items-start gap-3">
                  <div className="rounded-full bg-success/10 p-2">
                    <FiCheckCircle
                      className="h-5 w-5 text-success"
                      aria-hidden="true"
                    />
                  </div>
                  <div>
                    <h3 className="mb-1 font-semibold text-success">
                      ¡Cuenta verificada!
                    </h3>
                    <p className="text-sm text-success">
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
                className="mt-6 rounded-card border border-destructive/25 bg-card p-4"
                role="note"
              >
                <div className="flex items-start gap-3">
                  <div className="rounded-full bg-destructive/10 p-2">
                    <FiHelpCircle
                      className="h-5 w-5 text-destructive"
                      aria-hidden="true"
                    />
                  </div>
                  <div>
                    <h3 className="mb-1 font-semibold text-destructive">
                      ¿Necesitas ayuda?
                    </h3>
                    <p className="text-sm text-destructive">
                      Si continúas teniendo problemas, contacta a nuestro equipo
                      de soporte en soporte@empresa.com o intenta registrarte
                      nuevamente.
                    </p>
                  </div>
                </div>
              </div>
            )}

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

export default VerifyEmailPage;
