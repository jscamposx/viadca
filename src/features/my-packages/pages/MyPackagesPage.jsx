import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../../../contexts/AuthContext";
import api from "../../../api";
import UnifiedNav from "../../../components/layout/UnifiedNav";
import Footer from "../../../shared/components/layout/Footer";
import PageTransition from "../../../components/ui/PageTransition";
import { useContactInfo } from "../../../hooks/useContactInfo";
import OptimizedImage from "../../../components/ui/OptimizedImage";
import { formatPrecio, sanitizeMoneda } from "../../../utils/priceUtils";
import {
  FiPackage,
  FiLock,
  FiGlobe,
  FiClock,
  FiMapPin,
  FiAlertCircle,
  FiRefreshCw,
} from "react-icons/fi";
import { ROUTES } from "../../../app/routes";

const MyPackagesPage = () => {
  const { user, isAuthenticated } = useAuth();
  const { contactInfo, loading: contactLoading } = useContactInfo();

  const [paquetes, setPaquetes] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    // Solo cargar si está autenticado
    if (isAuthenticated) {
      fetchMisPaquetes();
    } else {
      setLoading(false);
    }
  }, [isAuthenticated]);

  const fetchMisPaquetes = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await api.packages.getMisPaquetes();

      // El backend YA devuelve solo paquetes privados, no necesitamos filtrar
      const paquetesData = response?.data?.data || response?.data || [];
      setPaquetes(Array.isArray(paquetesData) ? paquetesData : []);
    } catch (err) {
      console.error("Error cargando mis paquetes:", err);
      setError(
        "No se pudieron cargar los paquetes. Por favor, intenta de nuevo.",
      );
    } finally {
      setLoading(false);
    }
  };

  const isAdmin = user?.rol === "admin";

  // Si no está autenticado
  if (!isAuthenticated) {
    return (
      <PageTransition>
        <div className="flex min-h-screen flex-col bg-gradient-to-br from-slate-50 via-purple-50 to-blue-50">
          <UnifiedNav contactInfo={contactInfo} />
          <main className="flex flex-grow items-center justify-center px-4 pt-24 pb-12 md:pt-28">
            <div className="w-full max-w-lg">
              {/* Card principal */}
              <div className="relative overflow-hidden rounded-3xl border border-purple-100 bg-white p-8 shadow-2xl md:p-10">
                {/* Decoración de fondo */}
                <div className="absolute top-0 right-0 -mt-20 -mr-20 h-40 w-40 rounded-full bg-gradient-to-br from-purple-100 to-blue-100 opacity-50 blur-3xl"></div>
                <div className="absolute bottom-0 left-0 -mb-16 -ml-16 h-32 w-32 rounded-full bg-gradient-to-tr from-blue-100 to-purple-100 opacity-50 blur-3xl"></div>

                {/* Contenido */}
                <div className="relative z-10">
                  {/* Icono animado */}
                  <div className="relative mx-auto mb-6 h-24 w-24">
                    <div className="absolute inset-0 animate-pulse rounded-2xl bg-gradient-to-br from-purple-500 to-blue-600"></div>
                    <div className="absolute inset-0 flex items-center justify-center rounded-2xl bg-gradient-to-br from-purple-600 to-blue-700 shadow-xl">
                      <FiLock className="h-12 w-12 text-white" />
                    </div>
                  </div>

                  {/* Título y descripción */}
                  <h1 className="mb-3 text-center text-3xl font-bold text-slate-900 md:text-4xl">
                    🔐 Inicia Sesión
                  </h1>
                  <p className="mb-2 text-center text-base text-slate-600 md:text-lg">
                    Para acceder a tus paquetes exclusivos
                  </p>
                  <p className="mb-8 text-center text-sm text-slate-500">
                    Inicia sesión para ver los paquetes personalizados y
                    exclusivos asignados especialmente para ti.
                  </p>

                  {/* Características */}
                  <div className="mb-8 rounded-2xl border border-purple-100 bg-gradient-to-br from-purple-50 to-blue-50 p-6">
                    <h3 className="mb-4 flex items-center gap-2 font-semibold text-slate-800">
                      <span className="text-purple-600">✨</span>
                      Con tu cuenta podrás:
                    </h3>
                    <ul className="space-y-3">
                      <li className="flex items-start gap-3 text-sm text-slate-700">
                        <div className="mt-0.5 flex h-5 w-5 flex-shrink-0 items-center justify-center rounded-full bg-purple-500">
                          <svg
                            className="h-3 w-3 text-white"
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={3}
                              d="M5 13l4 4L19 7"
                            />
                          </svg>
                        </div>
                        <span>
                          <strong>Ver paquetes exclusivos</strong> diseñados
                          especialmente para ti
                        </span>
                      </li>
                      <li className="flex items-start gap-3 text-sm text-slate-700">
                        <div className="mt-0.5 flex h-5 w-5 flex-shrink-0 items-center justify-center rounded-full bg-blue-500">
                          <svg
                            className="h-3 w-3 text-white"
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={3}
                              d="M5 13l4 4L19 7"
                            />
                          </svg>
                        </div>
                        <span>
                          <strong>Acceder a ofertas privadas</strong> no
                          disponibles públicamente
                        </span>
                      </li>
                      <li className="flex items-start gap-3 text-sm text-slate-700">
                        <div className="mt-0.5 flex h-5 w-5 flex-shrink-0 items-center justify-center rounded-full bg-indigo-500">
                          <svg
                            className="h-3 w-3 text-white"
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={3}
                              d="M5 13l4 4L19 7"
                            />
                          </svg>
                        </div>
                        <span>
                          <strong>Gestionar tus reservas</strong> desde un solo
                          lugar
                        </span>
                      </li>
                    </ul>
                  </div>

                  {/* Botones de acción */}
                  <div className="space-y-3">
                    <Link
                      to={ROUTES.login}
                      className="flex w-full transform items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-purple-600 to-blue-600 px-6 py-4 font-bold text-white shadow-lg transition-all duration-300 hover:scale-[1.02] hover:from-purple-700 hover:to-blue-700 hover:shadow-xl"
                    >
                      <FiLock className="h-5 w-5" />
                      Iniciar Sesión Ahora
                    </Link>

                    <Link
                      to={ROUTES.packages}
                      className="flex w-full items-center justify-center gap-2 rounded-xl bg-slate-100 px-6 py-3 font-semibold text-slate-700 transition-all duration-300 hover:bg-slate-200"
                    >
                      <FiGlobe className="h-5 w-5" />
                      Ver Paquetes Públicos
                    </Link>

                    <Link
                      to={ROUTES.home}
                      className="mt-4 block text-center text-sm font-medium text-slate-500 transition-colors hover:text-slate-700"
                    >
                      ← Volver al Inicio
                    </Link>
                  </div>

                  {/* Nota para nuevos usuarios */}
                  <div className="mt-8 border-t border-slate-200 pt-6 text-center">
                    <p className="text-sm text-slate-600">
                      ¿No tienes una cuenta?{" "}
                      <Link
                        to={ROUTES.register}
                        className="font-semibold text-purple-600 underline hover:text-purple-700"
                      >
                        Regístrate aquí
                      </Link>
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </main>
          <Footer contactInfo={contactInfo} />
        </div>
      </PageTransition>
    );
  }

  return (
    <PageTransition>
      <div className="flex min-h-screen flex-col bg-gradient-to-b from-slate-50 via-white to-blue-50/20">
        <UnifiedNav contactInfo={contactInfo} />

        <main className="container mx-auto max-w-7xl flex-grow px-4 pt-24 pb-12 sm:px-6 md:pt-28 md:pb-16 lg:px-8">
          {/* Header Mejorado */}
          <div className="mb-10 md:mb-12">
            <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-4">
                <div className="relative">
                  <div className="absolute inset-0 rounded-2xl bg-gradient-to-br from-blue-500 to-indigo-600 opacity-30 blur-lg"></div>
                  <div className="relative flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-600 to-indigo-700 shadow-lg md:h-16 md:w-16">
                    <FiPackage className="h-7 w-7 text-white md:h-8 md:w-8" />
                  </div>
                </div>
                <div>
                  <h1 className="text-3xl font-bold text-slate-900 md:text-4xl lg:text-5xl">
                    Mis Paquetes
                  </h1>
                  <p className="mt-1 text-sm text-slate-600 md:text-base">
                    Tus ofertas exclusivas
                  </p>
                </div>
              </div>

              {!loading && !error && paquetes.length > 0 && (
                <div className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white px-4 py-2 shadow-sm">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-gradient-to-br from-blue-100 to-indigo-100">
                    <span className="text-xl font-bold text-blue-600">
                      {paquetes.length}
                    </span>
                  </div>
                  <div>
                    <p className="text-xs font-medium text-slate-500">Total</p>
                    <p className="text-sm font-bold text-slate-700">
                      {paquetes.length === 1 ? "Paquete" : "Paquetes"}
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Loading */}
          {loading && (
            <div className="flex flex-col items-center justify-center py-20 md:py-32">
              <div className="relative">
                <div className="h-20 w-20 rounded-full border-4 border-blue-200"></div>
                <div className="absolute top-0 left-0 h-20 w-20 animate-spin rounded-full border-4 border-t-blue-600 border-r-blue-600"></div>
              </div>
              <p className="mt-6 text-lg font-medium text-slate-600">
                Cargando tus paquetes...
              </p>
              <p className="mt-2 text-sm text-slate-400">
                Esto solo tomará un momento
              </p>
            </div>
          )}

          {/* Error */}
          {error && !loading && (
            <div className="mx-auto max-w-2xl">
              <div className="rounded-2xl border border-red-200/50 bg-white p-8 text-center shadow-xl md:p-10">
                <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-red-100">
                  <FiAlertCircle className="h-8 w-8 text-red-500" />
                </div>
                <h3 className="mb-2 text-2xl font-bold text-slate-900">
                  Error al cargar
                </h3>
                <p className="mx-auto mb-6 max-w-md text-slate-600">{error}</p>
                <button
                  onClick={fetchMisPaquetes}
                  className="inline-flex transform items-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 px-8 py-4 font-bold text-white shadow-lg transition-all hover:scale-[1.02] hover:from-blue-700 hover:to-indigo-700 hover:shadow-xl"
                >
                  <FiRefreshCw className="h-5 w-5" />
                  Reintentar
                </button>
              </div>
            </div>
          )}

          {/* Empty State */}
          {!loading && !error && paquetes.length === 0 && (
            <div className="mx-auto max-w-3xl">
              <div className="relative overflow-hidden rounded-3xl border border-slate-200/50 bg-white p-8 shadow-xl md:p-12">
                {/* Decoración de fondo */}
                <div className="absolute top-0 right-0 -mt-32 -mr-32 h-64 w-64 rounded-full bg-gradient-to-br from-blue-100 to-indigo-100 opacity-40 blur-3xl"></div>
                <div className="absolute bottom-0 left-0 -mb-32 -ml-32 h-64 w-64 rounded-full bg-gradient-to-tr from-purple-100 to-pink-100 opacity-40 blur-3xl"></div>

                <div className="relative text-center">
                  {/* Icono */}
                  <div className="relative mb-6 inline-block">
                    <div className="absolute inset-0 rounded-3xl bg-gradient-to-br from-blue-500 to-indigo-600 opacity-30 blur-2xl"></div>
                    <div className="relative flex h-24 w-24 items-center justify-center rounded-3xl bg-gradient-to-br from-blue-600 to-indigo-700 shadow-xl">
                      <FiPackage className="h-12 w-12 text-white" />
                    </div>
                  </div>

                  <h3 className="mb-4 text-3xl font-bold text-slate-900 md:text-4xl">
                    No hay paquetes aún
                  </h3>

                  <p className="mx-auto mb-8 max-w-lg text-lg leading-relaxed text-slate-600">
                    Aún no tienes acceso a paquetes exclusivos. Contáctanos para
                    obtener ofertas personalizadas diseñadas especialmente para
                    ti.
                  </p>

                  {/* Features */}
                  <div className="mx-auto mb-8 max-w-xl rounded-2xl bg-gradient-to-br from-slate-50 to-blue-50 p-6 text-left md:p-8">
                    <h4 className="mb-5 flex items-center gap-2 text-lg font-bold text-slate-900">
                      <span className="text-2xl">✨</span>
                      ¿Qué son los paquetes exclusivos?
                    </h4>
                    <ul className="space-y-4">
                      <li className="flex items-start gap-3 text-slate-700">
                        <div className="mt-0.5 flex h-6 w-6 flex-shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 shadow-md">
                          <svg
                            className="h-3.5 w-3.5 text-white"
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={3}
                              d="M5 13l4 4L19 7"
                            />
                          </svg>
                        </div>
                        <div>
                          <p className="font-semibold text-slate-900">
                            Ofertas personalizadas
                          </p>
                          <p className="mt-0.5 text-sm text-slate-600">
                            Paquetes diseñados según tus preferencias y
                            necesidades
                          </p>
                        </div>
                      </li>
                      <li className="flex items-start gap-3 text-slate-700">
                        <div className="mt-0.5 flex h-6 w-6 flex-shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-purple-500 to-pink-600 shadow-md">
                          <svg
                            className="h-3.5 w-3.5 text-white"
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={3}
                              d="M5 13l4 4L19 7"
                            />
                          </svg>
                        </div>
                        <div>
                          <p className="font-semibold text-slate-900">
                            Precios especiales
                          </p>
                          <p className="mt-0.5 text-sm text-slate-600">
                            Tarifas exclusivas no disponibles al público general
                          </p>
                        </div>
                      </li>
                      <li className="flex items-start gap-3 text-slate-700">
                        <div className="mt-0.5 flex h-6 w-6 flex-shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-indigo-500 to-blue-600 shadow-md">
                          <svg
                            className="h-3.5 w-3.5 text-white"
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={3}
                              d="M5 13l4 4L19 7"
                            />
                          </svg>
                        </div>
                        <div>
                          <p className="font-semibold text-slate-900">
                            Atención prioritaria
                          </p>
                          <p className="mt-0.5 text-sm text-slate-600">
                            Asesoría personalizada y soporte dedicado
                          </p>
                        </div>
                      </li>
                    </ul>
                  </div>

                  {/* Action Button */}
                  <Link
                    to={ROUTES.packages}
                    className="inline-flex transform items-center justify-center gap-3 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 px-8 py-4 font-bold text-white shadow-lg transition-all hover:scale-[1.02] hover:from-blue-700 hover:to-indigo-700 hover:shadow-xl"
                  >
                    <FiGlobe className="h-5 w-5" />
                    Explorar Paquetes Públicos
                  </Link>
                </div>
              </div>
            </div>
          )}

          {/* Packages Grid */}
          {!loading && !error && paquetes.length > 0 && (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 md:gap-8 lg:grid-cols-3">
              {paquetes.map((paquete) => (
                <PackageCard
                  key={paquete.id || paquete.codigoUrl}
                  paquete={paquete}
                  isAdmin={isAdmin}
                />
              ))}
            </div>
          )}
        </main>

        <Footer contactInfo={contactInfo} />
      </div>
    </PageTransition>
  );
};

// Package Card Component - Rediseñado
const PackageCard = ({ paquete, isAdmin }) => {
  const img =
    paquete?.primera_imagen ||
    "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=800&q=80&auto=format&fit=crop";
  const moneda = sanitizeMoneda(paquete?.moneda);
  const precio = formatPrecio(paquete?.precio_total, moneda);
  const url = `/paquetes/${paquete?.codigoUrl}`;

  const isPrivate = paquete.esPublico === false;
  const showExclusiveBadge = isPrivate && !isAdmin;
  const showAdminBadge = isPrivate && isAdmin;

  // Construir destino principal
  const firstDest =
    Array.isArray(paquete?.destinos) && paquete.destinos.length > 0
      ? paquete.destinos[0]
      : null;

  const destinoPrincipal = firstDest
    ? `${firstDest.ciudad || firstDest.destino || ""}, ${firstDest.pais || ""}`
        .trim()
        .replace(/^,\s*|,\s*$/g, "")
    : paquete?.destino || "Destino";

  const duracion = paquete?.duracion_dias
    ? `${paquete.duracion_dias} días`
    : paquete?.duracion_noches
      ? `${paquete.duracion_noches} noches`
      : "";

  return (
    <article className="group overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-md transition-all duration-500 hover:-translate-y-2 hover:shadow-2xl">
      {/* Image */}
      <div className="relative h-56 overflow-hidden md:h-64">
        <OptimizedImage
          src={img}
          alt={paquete?.titulo || destinoPrincipal}
          className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-110"
          width={400}
          height={300}
          responsive
          lazy={true}
          placeholder={true}
        />

        {/* Gradient Overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/30 to-transparent opacity-60 transition-opacity duration-500 group-hover:opacity-80" />

        {/* Badges */}
        <div className="absolute top-4 right-4 z-10 flex flex-col gap-2">
          {showExclusiveBadge && (
            <div className="flex items-center gap-1.5 rounded-full bg-gradient-to-r from-purple-600 to-pink-600 px-3 py-1.5 text-xs font-bold text-white shadow-xl backdrop-blur-sm">
              <svg
                className="h-3.5 w-3.5"
                fill="currentColor"
                viewBox="0 0 20 20"
              >
                <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
              </svg>
              Exclusivo
            </div>
          )}
          {showAdminBadge && (
            <div className="flex items-center gap-1.5 rounded-full bg-gray-900/90 px-3 py-1.5 text-xs font-bold text-white shadow-xl backdrop-blur-sm">
              <FiLock className="h-3.5 w-3.5" />
              Privado
            </div>
          )}
          {paquete.descuento > 0 && (
            <div className="rounded-full bg-red-500 px-3 py-1.5 text-xs font-bold text-white shadow-xl">
              {paquete.descuento}% OFF
            </div>
          )}
        </div>

        {/* Bottom Info Overlay */}
        <div className="absolute right-0 bottom-0 left-0 z-10 p-4">
          <h3 className="line-clamp-2 text-xl font-bold text-white drop-shadow-lg md:text-2xl">
            {paquete?.titulo}
          </h3>
        </div>
      </div>

      {/* Content */}
      <div className="p-5 md:p-6">
        {/* Destination & Duration */}
        <div className="mb-5 space-y-2.5">
          <div className="flex items-center gap-2.5 text-slate-600">
            <FiMapPin className="h-5 w-5 flex-shrink-0 text-blue-600" />
            <span className="line-clamp-1 text-sm font-medium">
              {destinoPrincipal}
            </span>
          </div>
          {duracion && (
            <div className="flex items-center gap-2.5 text-slate-600">
              <FiClock className="h-5 w-5 flex-shrink-0 text-indigo-600" />
              <span className="text-sm font-medium">{duracion}</span>
            </div>
          )}
        </div>

        {/* Price */}
        <div className="mb-5 border-b border-slate-100 pb-5">
          <div className="flex items-baseline justify-between">
            <div>
              <p className="mb-1 text-xs font-medium text-slate-500">
                Precio total
              </p>
              <span className="bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-2xl font-bold text-transparent md:text-3xl">
                {precio}
              </span>
            </div>
            {paquete.personas && (
              <div className="text-right">
                <p className="mb-1 text-xs font-medium text-slate-500">
                  Personas
                </p>
                <span className="text-sm font-bold text-slate-700">
                  {paquete.personas} {paquete.personas === 1 ? "pax" : "pax"}
                </span>
              </div>
            )}
          </div>
        </div>

        {/* CTA Button */}
        <Link
          to={url}
          className="block w-full transform rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 px-4 py-3.5 text-center font-bold text-white shadow-md transition-all duration-300 hover:scale-[1.02] hover:from-blue-700 hover:to-indigo-700 hover:shadow-xl"
        >
          Ver Detalles
        </Link>
      </div>
    </article>
  );
};
export default MyPackagesPage;
