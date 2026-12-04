import { useState, useEffect } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../../../contexts/AuthContext";
import PageTransition from "../../../components/ui/PageTransition";
import {
  FiUser,
  FiMail,
  FiLock,
  FiEye,
  FiEyeOff,
  FiUserPlus,
  FiAlertCircle,
  FiCheckCircle,
  FiArrowLeft,
  FiShield,
} from "react-icons/fi";
import { ROUTES } from "../../../app/routes";

const RegisterPage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { register, login } = useAuth();

  const [formData, setFormData] = useState({
    usuario: "",
    correo: "",
    nombre: "",
    contrasena: "",
    confirmarContrasena: "",
  });

  const [errors, setErrors] = useState({});
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [message, setMessage] = useState("");
  const [passwordStrength, setPasswordStrength] = useState(0);
  const [acceptedTerms, setAcceptedTerms] = useState(false);

  useEffect(() => {
    if (!formData.contrasena) {
      setPasswordStrength(0);
      return;
    }

    let strength = 0;
    if (formData.contrasena.length >= 6) strength += 25;
    if (/[A-Z]/.test(formData.contrasena)) strength += 25;
    if (/[0-9]/.test(formData.contrasena)) strength += 25;
    if (/[^A-Za-z0-9]/.test(formData.contrasena)) strength += 25;

    setPasswordStrength(strength);
  }, [formData.contrasena]);

  // Si se llega desde una página legal con state { fromRegister: true }, ir arriba y enfocar el título
  useEffect(() => {
    if (location.state?.fromRegisterBack) {
      window.scrollTo({ top: 0, left: 0, behavior: "auto" });
    }
  }, [location.state]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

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
    } else if (formData.usuario.length < 3) {
      newErrors.usuario = "El usuario debe tener al menos 3 caracteres";
    } else if (!/^[a-zA-Z0-9_]+$/.test(formData.usuario)) {
      newErrors.usuario =
        "El usuario solo puede contener letras, números y guiones bajos";
    }

    if (!formData.correo.trim()) {
      newErrors.correo = "El email es requerido";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.correo)) {
      newErrors.correo = "El email no es válido";
    }

    if (!formData.contrasena) {
      newErrors.contrasena = "La contraseña es requerida";
    } else if (formData.contrasena.length < 6) {
      newErrors.contrasena = "La contraseña debe tener al menos 6 caracteres";
    } else if (passwordStrength < 75) {
      newErrors.contrasena = "La contraseña es demasiado débil";
    }

    if (!formData.confirmarContrasena) {
      newErrors.confirmarContrasena = "Confirma tu contraseña";
    } else if (formData.contrasena !== formData.confirmarContrasena) {
      newErrors.confirmarContrasena = "Las contraseñas no coinciden";
    }

    if (!acceptedTerms) {
      newErrors.terms = "Debes aceptar los términos y condiciones";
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
      const { confirmarContrasena, nombre, usuario, correo, contrasena } =
        formData;
      const dataToSend = { usuario, correo, contrasena };
      if (nombre && String(nombre).trim() !== "") {
        dataToSend.nombre = String(nombre).trim();
      }

      await register(dataToSend);

      setMessage("Registro exitoso. Intentando iniciar sesión...");

      try {
        const resp = await login({
          usuario: formData.usuario,
          contrasena: formData.contrasena,
        });
        const rol = resp?.usuario?.rol;
        if (rol === "admin") {
          navigate(ROUTES.admin, { replace: true });
        } else {
          navigate(ROUTES.home, {
            replace: true,
            state: { message: "¡Bienvenido! Tu cuenta fue creada." },
          });
        }
      } catch (loginErr) {
        navigate(ROUTES.home, {
          replace: true,
          state: {
            message:
              "Cuenta creada. Verifica tu email antes de iniciar sesión.",
          },
        });
      }
    } catch (error) {
      if (error.response?.data?.message) {
        setMessage(error.response.data.message);
      } else if (error.response?.status === 409) {
        setMessage("El usuario o email ya están registrados");
      } else {
        setMessage("Error al crear la cuenta. Intenta de nuevo.");
      }
    } finally {
      setIsLoading(false);
    }
  };

  const isSuccessMessage =
    message.includes("exitoso") ||
    message.includes("Verifica") ||
    message.includes("Bienvenido");

  const getPasswordStrengthColor = () => {
    if (passwordStrength >= 75) return "bg-green-500";
    if (passwordStrength >= 50) return "bg-yellow-500";
    if (passwordStrength >= 25) return "bg-orange-500";
    return "bg-red-500";
  };

  const getPasswordStrengthText = () => {
    if (!formData.contrasena) return "";
    if (passwordStrength >= 75) return "Fuerte";
    if (passwordStrength >= 50) return "Moderada";
    if (passwordStrength >= 25) return "Débil";
    return "Muy débil";
  };

  return (
    <PageTransition animationType="zoom">
      <div className="flex min-h-screen flex-col overflow-hidden bg-gradient-to-br from-gray-50 to-gray-100 md:flex-row">
        {/* Panel izquierdo */}
        <div className="relative hidden min-h-screen overflow-hidden bg-gradient-to-br from-indigo-600 to-purple-700 md:flex md:w-1/2">
          <div className="absolute inset-0">
            <div className="absolute top-0 right-0 h-96 w-96 rounded-full bg-purple-500/10 blur-3xl"></div>
            <div className="absolute bottom-20 left-20 h-80 w-80 rounded-full bg-indigo-500/20 blur-3xl"></div>
            <div className="absolute top-1/3 left-1/4 h-64 w-64 rounded-full bg-white/10 blur-2xl"></div>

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
                  Únete a nuestra comunidad
                </h2>
                <p className="text-indigo-100 opacity-90">
                  Regístrate para acceder a descuentos exclusivos, gestionar tus
                  reservas y descubrir nuevas experiencias de viaje.
                </p>
              </div>
            </div>

            <div className="flex flex-col gap-3">
              <div className="flex items-center gap-2 text-indigo-200">
                <FiShield className="h-5 w-5" />
                <span>Protección de datos garantizada</span>
              </div>
              <div className="flex items-center gap-2 text-indigo-200">
                <div className="h-3 w-3 animate-pulse rounded-full bg-green-400"></div>
                <span>+50,000 viajeros satisfechos</span>
              </div>
            </div>
          </div>
        </div>

        {/* Contenido principal - Optimizado para desktop */}
        <div className="flex min-h-[calc(100vh-80px)] flex-1 items-center justify-center md:min-h-0">
          <div className="w-full max-w-3xl p-4 sm:max-w-2xl md:max-w-3xl md:p-6 lg:max-w-4xl lg:p-8">
            {/* Cabecera para móvil */}
            <div className="mb-6 text-center md:hidden">
              <div className="mb-4 flex justify-center">
                <div className="inline-flex rounded-full bg-gradient-to-r from-indigo-600 to-purple-600 p-3">
                  <FiUserPlus className="h-8 w-8 text-white" />
                </div>
              </div>
              <h1 className="mb-1 text-2xl font-bold text-gray-800">
                Crear Cuenta
              </h1>
              <p className="text-gray-600">Únete a nuestra comunidad</p>
            </div>

            {/* Volver al inicio */}
            <div className="mb-6 flex flex-wrap items-center gap-4">
              <Link
                to={ROUTES.home}
                className="group inline-flex items-center gap-2 font-medium text-gray-600 transition-colors hover:text-gray-900"
              >
                <FiArrowLeft className="h-5 w-5 transition-transform group-hover:-translate-x-1" />
                <span>Volver al inicio</span>
              </Link>
            </div>

            {/* Contenedor del formulario con diseño optimizado */}
            <div className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-xl">
              <div className="p-6 md:p-8">
                {/* Título para escritorio */}
                <div className="mb-6 hidden md:block">
                  <h1 className="mb-2 text-3xl font-bold text-gray-800">
                    Crear Cuenta
                  </h1>
                  <p className="text-gray-500">
                    Completa el formulario para registrarte
                  </p>
                </div>

                {/* Mensaje de estado */}
                {message && (
                  <div
                    role="alert"
                    aria-live="polite"
                    className={`animate-fade-in mb-6 flex items-start gap-3 rounded-xl p-4 ${
                      isSuccessMessage
                        ? "border border-green-200 bg-green-50 text-green-700"
                        : "border border-red-200 bg-red-50 text-red-700"
                    }`}
                  >
                    {isSuccessMessage ? (
                      <FiCheckCircle className="mt-0.5 h-5 w-5 flex-shrink-0" />
                    ) : (
                      <FiAlertCircle className="mt-0.5 h-5 w-5 flex-shrink-0" />
                    )}
                    <span className="text-sm font-medium">{message}</span>
                  </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-5">
                  {/* Campos en grid de 2 columnas para desktop */}
                  <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                    {/* Columna izquierda */}
                    <div className="space-y-5">
                      {/* Campo Usuario */}
                      <div>
                        <label
                          htmlFor="usuario"
                          className="mb-2 block text-sm font-medium text-gray-700"
                        >
                          <div className="flex items-center gap-2">
                            <FiUser className="h-4 w-4 text-indigo-600" />
                            <span>Usuario</span>
                          </div>
                        </label>
                        <input
                          id="usuario"
                          type="text"
                          name="usuario"
                          value={formData.usuario}
                          onChange={handleInputChange}
                          className={`w-full rounded-xl border px-4 py-3 transition-all duration-300 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-300 ${
                            errors.usuario
                              ? "border-red-300 bg-red-50"
                              : "border-gray-300 hover:border-gray-400"
                          }`}
                          placeholder="Ej: juan_perez"
                          disabled={isLoading}
                          aria-invalid={Boolean(errors.usuario)}
                          aria-describedby={
                            errors.usuario ? "usuario-error" : undefined
                          }
                        />
                        {errors.usuario && (
                          <p
                            id="usuario-error"
                            className="mt-2 flex items-center gap-2 text-sm text-red-600"
                          >
                            <FiAlertCircle className="h-4 w-4" />
                            {errors.usuario}
                          </p>
                        )}
                      </div>

                      {/* Campo Email */}
                      <div>
                        <label
                          htmlFor="correo"
                          className="mb-2 block text-sm font-medium text-gray-700"
                        >
                          <div className="flex items-center gap-2">
                            <FiMail className="h-4 w-4 text-indigo-600" />
                            <span>Email</span>
                          </div>
                        </label>
                        <input
                          id="correo"
                          type="email"
                          name="correo"
                          value={formData.correo}
                          onChange={handleInputChange}
                          className={`w-full rounded-xl border px-4 py-3 transition-all duration-300 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-300 ${
                            errors.correo
                              ? "border-red-300 bg-red-50"
                              : "border-gray-300 hover:border-gray-400"
                          }`}
                          placeholder="tu@email.com"
                          disabled={isLoading}
                          aria-invalid={Boolean(errors.correo)}
                          aria-describedby={
                            errors.correo ? "correo-error" : undefined
                          }
                        />
                        {errors.correo && (
                          <p
                            id="correo-error"
                            className="mt-2 flex items-center gap-2 text-sm text-red-600"
                          >
                            <FiAlertCircle className="h-4 w-4" />
                            {errors.correo}
                          </p>
                        )}
                      </div>
                    </div>

                    {/* Columna derecha */}
                    <div className="space-y-5">
                      {/* Campo Contraseña */}
                      <div>
                        <label
                          htmlFor="contrasena"
                          className="mb-2 block text-sm font-medium text-gray-700"
                        >
                          <div className="flex items-center gap-2">
                            <FiLock className="h-4 w-4 text-indigo-600" />
                            <span>Contraseña</span>
                          </div>
                        </label>
                        <div className="relative">
                          <input
                            id="contrasena"
                            type={showPassword ? "text" : "password"}
                            name="contrasena"
                            value={formData.contrasena}
                            onChange={handleInputChange}
                            className={`w-full rounded-xl border px-4 py-3 pr-12 transition-all duration-300 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-300 ${
                              errors.contrasena
                                ? "border-red-300 bg-red-50"
                                : "border-gray-300 hover:border-gray-400"
                            }`}
                            placeholder="Mínimo 6 caracteres"
                            disabled={isLoading}
                            aria-invalid={Boolean(errors.contrasena)}
                            aria-describedby={
                              errors.contrasena ? "contrasena-error" : undefined
                            }
                          />
                          <button
                            type="button"
                            onClick={() => setShowPassword(!showPassword)}
                            className="absolute top-1/2 right-3 -translate-y-1/2 transform text-gray-400 transition-colors hover:text-gray-600"
                            disabled={isLoading}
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

                        {/* Indicador de fuerza de contraseña */}
                        {formData.contrasena && (
                          <div className="mt-2" aria-live="polite">
                            <div
                              className="mb-1 h-1.5 w-full rounded-full bg-gray-200"
                              aria-hidden="true"
                            >
                              <div
                                className={`h-1.5 rounded-full ${getPasswordStrengthColor()}`}
                                style={{ width: `${passwordStrength}%` }}
                              ></div>
                            </div>
                            <div className="flex justify-between text-xs text-gray-500">
                              <span>Seguridad</span>
                              <span className="font-medium text-gray-700">
                                {getPasswordStrengthText()}
                              </span>
                            </div>
                          </div>
                        )}

                        {errors.contrasena && (
                          <p
                            id="contrasena-error"
                            className="mt-2 flex items-center gap-2 text-sm text-red-600"
                          >
                            <FiAlertCircle className="h-4 w-4" />
                            {errors.contrasena}
                          </p>
                        )}
                      </div>

                      {/* Campo Confirmar Contraseña */}
                      <div>
                        <label
                          htmlFor="confirmarContrasena"
                          className="mb-2 block text-sm font-medium text-gray-700"
                        >
                          <div className="flex items-center gap-2">
                            <FiLock className="h-4 w-4 text-indigo-600" />
                            <span>Confirmar Contraseña</span>
                          </div>
                        </label>
                        <div className="relative">
                          <input
                            id="confirmarContrasena"
                            type={showConfirmPassword ? "text" : "password"}
                            name="confirmarContrasena"
                            value={formData.confirmarContrasena}
                            onChange={handleInputChange}
                            className={`w-full rounded-xl border px-4 py-3 pr-12 transition-all duration-300 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-300 ${
                              errors.confirmarContrasena
                                ? "border-red-300 bg-red-50"
                                : "border-gray-300 hover:border-gray-400"
                            }`}
                            placeholder="Confirma tu contraseña"
                            disabled={isLoading}
                            aria-invalid={Boolean(errors.confirmarContrasena)}
                            aria-describedby={
                              errors.confirmarContrasena
                                ? "confirmar-error"
                                : undefined
                            }
                          />
                          <button
                            type="button"
                            onClick={() =>
                              setShowConfirmPassword(!showConfirmPassword)
                            }
                            className="absolute top-1/2 right-3 -translate-y-1/2 transform text-gray-400 transition-colors hover:text-gray-600"
                            disabled={isLoading}
                            aria-label={
                              showConfirmPassword
                                ? "Ocultar contraseña"
                                : "Mostrar contraseña"
                            }
                          >
                            {showConfirmPassword ? (
                              <FiEyeOff className="h-5 w-5" />
                            ) : (
                              <FiEye className="h-5 w-5" />
                            )}
                          </button>
                        </div>
                        {errors.confirmarContrasena && (
                          <p
                            id="confirmar-error"
                            className="mt-2 flex items-center gap-2 text-sm text-red-600"
                          >
                            <FiAlertCircle className="h-4 w-4" />
                            {errors.confirmarContrasena}
                          </p>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Campo Nombre completo - Ancho completo */}
                  <div>
                    <label
                      htmlFor="nombre"
                      className="mb-2 block text-sm font-medium text-gray-700"
                    >
                      <div className="flex items-center gap-2">
                        <FiUser className="h-4 w-4 text-indigo-600" />
                        <span>Nombre completo (opcional)</span>
                      </div>
                    </label>
                    <input
                      id="nombre"
                      type="text"
                      name="nombre"
                      value={formData.nombre}
                      onChange={handleInputChange}
                      className="w-full rounded-xl border border-gray-300 px-4 py-3 transition-all duration-300 hover:border-gray-400 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-300"
                      placeholder="Ej: Juan Pérez"
                      disabled={isLoading}
                    />
                  </div>

                  {/* Términos y Condiciones */}
                  <div className="flex items-start">
                    <div className="flex h-5 items-center">
                      <input
                        id="terms"
                        name="terms"
                        type="checkbox"
                        checked={acceptedTerms}
                        onChange={(e) => setAcceptedTerms(e.target.checked)}
                        className="h-4 w-4 rounded border-gray-300 text-indigo-600 focus:ring-indigo-500"
                        aria-invalid={Boolean(errors.terms)}
                        aria-describedby={
                          errors.terms ? "terms-error" : undefined
                        }
                      />
                    </div>
                    <div className="ml-3 text-sm">
                      <label htmlFor="terms" className="text-gray-600">
                        Acepto los{" "}
                        <Link
                          to={{ pathname: ROUTES.terms }}
                          state={{ from: ROUTES.register }}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="font-medium text-indigo-600 hover:text-indigo-800"
                        >
                          Términos y Condiciones
                        </Link>{" "}
                        y la{" "}
                        <Link
                          to={{ pathname: ROUTES.privacy }}
                          state={{ from: ROUTES.register }}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="font-medium text-indigo-600 hover:text-indigo-800"
                        >
                          Política de Privacidad
                        </Link>
                      </label>
                      {errors.terms && (
                        <p
                          id="terms-error"
                          className="mt-1 flex items-center gap-2 text-sm text-red-600"
                        >
                          <FiAlertCircle className="h-4 w-4" />
                          {errors.terms}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Botón Submit */}
                  <button
                    type="submit"
                    disabled={isLoading}
                    aria-busy={isLoading}
                    className="group w-full transform rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 px-6 py-3.5 font-medium text-white shadow-md transition-all duration-300 hover:-translate-y-0.5 hover:from-indigo-700 hover:to-purple-700 hover:shadow-lg disabled:transform-none disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {isLoading ? (
                      <div className="flex items-center justify-center gap-2">
                        <div
                          className="h-5 w-5 animate-spin rounded-full border-2 border-white border-t-transparent"
                          aria-hidden="true"
                        ></div>
                        <span>Creando cuenta...</span>
                      </div>
                    ) : (
                      <div className="flex items-center justify-center gap-2">
                        <FiUserPlus className="h-5 w-5" />
                        <span>Crear Cuenta</span>
                      </div>
                    )}
                  </button>
                </form>

                {/* Separador */}
                <div className="relative my-6">
                  <div className="absolute inset-0 flex items-center">
                    <div className="w-full border-t border-gray-200"></div>
                  </div>
                  <div className="relative flex justify-center text-sm">
                    <span className="bg-white px-3 text-gray-500">
                      ¿Ya tienes cuenta?
                    </span>
                  </div>
                </div>

                {/* Iniciar sesión */}
                <div>
                  <Link
                    to={ROUTES.login}
                    className="group block w-full rounded-xl border border-gray-300 bg-white px-6 py-3.5 text-center font-medium text-gray-700 shadow-sm transition-all duration-300 hover:border-gray-400 hover:bg-gray-50"
                  >
                    <div className="flex items-center justify-center gap-2">
                      <span>Iniciar sesión</span>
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

export default RegisterPage;
