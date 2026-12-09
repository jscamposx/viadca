import { useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "@/app/AuthContext";
import PageTransition from "@/shared/components/ui/PageTransition";
import {
  FiMail,
  FiArrowLeft,
  FiAlertCircle,
  FiCheckCircle,
  FiSend,
  FiLock,
  FiHelpCircle,
} from "react-icons/fi";
import { ROUTES } from "@/app/routes";
import { usePageSeo } from "@/app/usePageSeo";
import { cn } from "@/shared/utils/cn";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ForgotPasswordSchema } from "@/features/auth/schemas";
import { mensajeDeError, mensajeDeRespuesta } from "@/shared/api/parseResponse";
import type { ForgotPasswordInput } from "@/features/auth/schemas";

const ForgotPasswordPage = () => {
  usePageSeo(ROUTES.forgotPassword);
  const { forgotPassword } = useAuth();

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(ForgotPasswordSchema),
    defaultValues: { email: "" },
  });

  const [message, setMessage] = useState("");
  const [isSuccess, setIsSuccess] = useState(false);
  // Error que viene del servidor; los del formulario los lleva RHF.
  const [serverError, setServerError] = useState("");

  const enviar = async ({ email }: ForgotPasswordInput) => {
    setMessage("");
    setServerError("");

    try {
      const response = await forgotPassword(email);
      setIsSuccess(true);
      setMessage(
        mensajeDeRespuesta(
          response,
          "Se ha enviado un enlace de recuperación a tu email",
        ),
      );
    } catch (error) {
      const porDefecto =
        "Error al enviar el email de recuperación. Intenta de nuevo.";
      setServerError(mensajeDeError(error, porDefecto) ?? porDefecto);
    }
  };

  if (isSuccess) {
    return (
      <div className="flex min-h-screen flex-col overflow-hidden bg-success/10 md:flex-row">
        {/* Panel visual para escritorio */}
        <div className="relative hidden min-h-screen overflow-hidden bg-success-bg md:flex md:w-1/2">
          <div className="absolute inset-0">
            <div className="absolute top-0 right-0 h-96 w-96 rounded-full bg-success-bg/10 blur-3xl"></div>
            <div className="absolute bottom-20 left-20 h-80 w-80 rounded-full bg-success-bg/20 blur-3xl"></div>
            <div className="absolute top-1/3 left-1/4 h-64 w-64 rounded-full bg-white/10 blur-2xl"></div>

            {/* Patrón geométrico */}
            <div className="absolute inset-0 opacity-20">
              <div className="absolute top-10 left-10 h-16 w-16 rotate-45 rounded-control border-2 border-white"></div>
              <div className="absolute top-40 right-20 h-24 w-24 rotate-12 rounded-control border-2 border-white"></div>
              <div className="absolute bottom-20 left-1/3 h-20 w-20 rotate-30 rounded-control border-2 border-white"></div>
            </div>
          </div>

          <div className="relative z-10 flex h-full flex-col justify-between p-12 text-success-fg">
            <div>
              <div className="mb-6">
                <div className="text-3xl font-bold">VIADCA</div>
                <div className="text-sm text-success-fg">by Zafiro Tours</div>
              </div>

              <div className="mt-16 max-w-md">
                <h2 className="mb-4 text-3xl font-bold md:text-4xl">
                  Seguridad ante todo
                </h2>
                <p className="text-success-fg opacity-90">
                  Protegemos tus datos y te ayudamos a recuperar el acceso a tu
                  cuenta de forma segura.
                </p>
              </div>
            </div>

            <div>
              <div className="flex items-center gap-2 text-sm text-success-fg">
                <div className="h-3 w-3 animate-pulse rounded-full bg-card"></div>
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
                <div className="inline-flex rounded-full bg-success-bg p-3">
                  <FiCheckCircle className="h-8 w-8 text-success-fg" />
                </div>
              </div>
              <h1 className="mb-1 text-2xl font-bold text-fg">
                ¡Email Enviado!
              </h1>
              <p className="text-muted">Revisa tu bandeja de entrada</p>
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
            <div className="overflow-hidden rounded-card border border-success/25 bg-card">
              <div className="p-6 md:p-8">
                {/* Título para escritorio */}
                <div className="mb-8 hidden md:block">
                  <h1 className="mb-2 text-3xl font-bold text-fg">
                    ¡Email Enviado!
                  </h1>
                  <p className="text-muted">Revisa tu bandeja de entrada</p>
                </div>

                {/* Mensaje */}
                <div
                  className="mb-6 flex items-start gap-3 rounded-card border border-success/25 bg-success/10 p-4 text-success"
                  role="alert"
                  aria-live="polite"
                >
                  <FiCheckCircle className="mt-0.5 h-5 w-5 flex-shrink-0" />
                  <span className="text-sm font-medium">{message}</span>
                </div>

                <div className="space-y-6">
                  <Link
                    to={ROUTES.login}
                    className="inline-block w-full transform rounded-card bg-success-bg px-6 py-3.5 text-center font-semibold text-success-fg transition-all duration-300 hover:-translate-y-0.5"
                  >
                    Volver al Login
                  </Link>

                  <button
                    onClick={() => {
                      setIsSuccess(false);
                      reset();
                      setMessage("");
                    }}
                    className="w-full text-center font-medium text-success transition-colors hover:text-success"
                  >
                    Enviar otro email
                  </button>
                </div>
              </div>
            </div>

            {/* Información adicional */}
            <div className="mt-6 rounded-card border border-success/25 bg-card p-4">
              <div className="flex items-start gap-3">
                <div className="rounded-full bg-success/10 p-2">
                  <FiHelpCircle className="h-5 w-5 text-success" />
                </div>
                <div>
                  <h3 className="mb-1 font-semibold text-fg">
                    ¿No recibiste el email?
                  </h3>
                  <p className="text-sm text-muted">
                    Revisa tu carpeta de spam o solicita un nuevo enlace. El
                    enlace es válido por 1 hora.
                  </p>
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
      </div>
    );
  }

  return (
    <PageTransition>
      <main
        id="main-content"
        className="flex min-h-screen flex-col overflow-hidden bg-accent/10 md:flex-row"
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
                <div className="text-sm text-accent-fg">by Zafiro Tours</div>
              </div>

              <div className="mt-16 max-w-md">
                <h2 className="mb-4 text-3xl font-bold md:text-4xl">
                  Recupera tu acceso
                </h2>
                <p className="text-accent-fg opacity-90">
                  Te ayudaremos a restablecer tu contraseña de forma segura y
                  rápida.
                </p>
              </div>
            </div>

            <div>
              <div className="flex items-center gap-2 text-sm text-accent-fg">
                <div className="h-3 w-3 animate-pulse rounded-full bg-success/10"></div>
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
                <div className="inline-flex rounded-full bg-accent-bg p-3">
                  <FiLock className="h-8 w-8 text-white" />
                </div>
              </div>
              <h1 className="mb-1 text-2xl font-bold text-fg">
                Recuperar Contraseña
              </h1>
              <p className="text-muted">Te enviaremos un enlace seguro</p>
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
                    Recuperar Contraseña
                  </h1>
                  <p className="text-muted">
                    Ingresa tu email para recibir un enlace seguro
                  </p>
                </div>

                {/* Mensaje de error del servidor */}
                {serverError && (
                  <div
                    className="mb-6 flex items-start gap-3 rounded-card border border-destructive/25 bg-destructive/10 p-4 text-destructive"
                    role="alert"
                    aria-live="assertive"
                  >
                    <FiAlertCircle className="mt-0.5 h-5 w-5 flex-shrink-0" />
                    <span className="text-sm font-medium">{serverError}</span>
                  </div>
                )}

                <form
                  onSubmit={handleSubmit(enviar)}
                  className="space-y-6"
                  noValidate
                >
                  {/* Campo Email */}
                  <div>
                    <label
                      htmlFor="email"
                      className="mb-2 block text-sm font-medium text-fg"
                    >
                      Email
                    </label>
                    <div className="relative">
                      <div className="absolute top-1/2 left-3 -translate-y-1/2 transform text-muted">
                        <FiMail className="h-5 w-5" />
                      </div>
                      <input
                        id="email"
                        type="email"
                        {...register("email")}
                        className={cn(
                          "w-full rounded-card border py-3.5 pr-4 pl-11 transition-all duration-300 focus:border-accent focus:ring-2 focus:ring-accent/30",
                          errors.email
                            ? "border-destructive/25 bg-destructive/10"
                            : "border-border-subtle hover:border-border-subtle",
                        )}
                        placeholder="usuario@ejemplo.com"
                        disabled={isSubmitting}
                        aria-invalid={Boolean(errors.email)}
                        aria-describedby={
                          errors.email ? "email-error" : undefined
                        }
                      />
                    </div>
                    {errors.email && (
                      <p
                        id="email-error"
                        className="mt-2 flex items-center gap-2 text-sm text-destructive"
                      >
                        <FiAlertCircle className="h-4 w-4" />
                        {errors.email.message}
                      </p>
                    )}
                  </div>

                  {/* Botón de Envío */}
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    aria-busy={isSubmitting}
                    className="group w-full transform rounded-card bg-accent-bg px-6 py-3.5 font-medium text-white transition-all duration-300 hover:-translate-y-0.5 disabled:transform-none disabled:cursor-not-allowed disabled:opacity-70"
                  >
                    <div className="flex items-center justify-center gap-3">
                      {isSubmitting ? (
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
                <div className="mt-8 border-t border-border-subtle pt-5">
                  <div className="flex flex-col justify-between gap-4 text-sm sm:flex-row">
                    <Link
                      to={ROUTES.login}
                      className="inline-flex items-center gap-2 font-medium text-accent transition-colors hover:text-accent"
                    >
                      <FiArrowLeft className="h-4 w-4" />
                      <span>Volver al Login</span>
                    </Link>
                    <Link
                      to={ROUTES.register}
                      className="text-muted transition-colors hover:text-fg"
                    >
                      ¿No tienes cuenta? Regístrate
                    </Link>
                  </div>
                </div>
              </div>
            </div>

            {/* Información adicional */}
            <div className="mt-6 rounded-card border border-accent/25 bg-card p-4">
              <div className="flex items-start gap-3">
                <div className="rounded-full bg-accent/10 p-2">
                  <FiHelpCircle className="h-5 w-5 text-accent" />
                </div>
                <div>
                  <h3 className="mb-1 font-semibold text-fg">
                    ¿Cómo funciona?
                  </h3>
                  <ul className="space-y-1 text-sm text-muted">
                    <li className="flex items-start gap-2">
                      <span className="inline-flex h-5 w-5 flex-shrink-0 items-center justify-center rounded-full bg-accent/10">
                        <span className="h-1.5 w-1.5 rounded-full bg-accent-bg"></span>
                      </span>
                      <span>Recibirás un email con un enlace seguro</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="inline-flex h-5 w-5 flex-shrink-0 items-center justify-center rounded-full bg-accent/10">
                        <span className="h-1.5 w-1.5 rounded-full bg-accent-bg"></span>
                      </span>
                      <span>El enlace es válido por 1 hora</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="inline-flex h-5 w-5 flex-shrink-0 items-center justify-center rounded-full bg-accent/10">
                        <span className="h-1.5 w-1.5 rounded-full bg-accent-bg"></span>
                      </span>
                      <span>Podrás crear una nueva contraseña</span>
                    </li>
                  </ul>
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

export default ForgotPasswordPage;
