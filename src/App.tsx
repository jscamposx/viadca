import { lazy, Suspense, useEffect } from "react";
import type { ComponentType } from "react";
import { Routes, Route, useLocation } from "react-router-dom";
import { AnimatePresence } from "framer-motion";

import { AuthProvider } from "@/app/AuthContext";
import QueryProvider from "@/app/providers/QueryProvider";
import ProtectedRoute from "@/app/ProtectedRoute";
import ScrollToTop from "@/shared/components/ui/ScrollToTop";
import { ASCII_ALIASES, ROUTES, adminChildPath } from "./app/routes";
import NotFoundPage from "./app/NotFoundPage";
import RouteFallback from "./app/RouteFallback";
import SkipLink from "./app/SkipLink";

// Todas las rutas van en lazy: antes solo FaqPage lo estaba y el bundle
// inicial del sitio público arrastraba el panel de administración entero.

/**
 * Las rutas públicas se precargan **en tiempo ocioso**, después de que la
 * página esté interactiva.
 *
 * El problema medido: al pulsar un enlace, el chunk de esa página todavía no
 * está, el árbol suspende y el `Suspense` enseña su fallback a pantalla
 * completa durante **305 ms** (en local, con el servidor caliente; en una
 * conexión real, más). Es un destello en cada primera visita a cada ruta.
 *
 * Lo que **no** funcionó, por si alguien lo vuelve a intentar: diferir la
 * ubicación con `useDeferredValue` para que React mantenga la página vieja
 * mientras la nueva suspende. Es lo que la documentación describe, pero aquí
 * no cambió nada — medido, el fallback seguía 307 y 303 ms. `<BrowserRouter>`
 * navega con un `setState` normal (el `startTransition` de react-router 7.7
 * es de su router de datos, no de este), y entre medias están el `key` que
 * remonta `<Routes>` y el `AnimatePresence mode="wait"`.
 *
 * Precargar sí se puede medir y sí funciona: si el chunk ya está, no hay
 * suspensión que mostrar. No encarece la carga inicial porque ocurre
 * **después**, cuando el navegador no tiene nada mejor que hacer.
 *
 * El panel de admin queda fuera a propósito: son los chunks más grandes y
 * solo le sirven a quien va a entrar. La fase 3 los separó justo para que el
 * visitante no los arrastre.
 */
const precargasPublicas: Array<() => void> = [];

type CargadorDePagina = () => Promise<{ default: ComponentType }>;

/**
 * `lazy`, pero que **deja de suspender** en cuanto la precarga ha resuelto.
 *
 * Esto no es una optimización de más: es lo único de cuatro intentos que
 * quitó el destello, y los otros tres están anotados arriba porque cada uno
 * parecía la respuesta obvia.
 *
 * La razón es que el coste nunca fue la red. `React.lazy` **siempre** suspende
 * la primera vez que se renderiza, aunque su módulo ya esté cargado, y esa
 * suspensión tumba el `AnimatePresence` de fuera. Medido: el destello dura lo
 * mismo (≈306 ms) con el chunk precargado que sin él, aparece **una sola vez
 * por ruta** —la segunda visita da 0— y desaparece del todo si se quita
 * `AnimatePresence`.
 *
 * Así que lo que hace falta no es tener el módulo, es **no pasar por `lazy`**.
 * Cuando la precarga ha resuelto, `resuelto` tiene el componente y se renderiza
 * directo, sin suspensión y sin fallback. Mientras no lo esté —la primera
 * carga, o si la precarga falló— cae en el `lazy` de siempre, que es el
 * comportamiento correcto y el que necesita el `Suspense`.
 */
const perezosaPublica = (cargar: CargadorDePagina) => {
  let resuelto: ComponentType | null = null;

  precargasPublicas.push(() => {
    void cargar()
      .then((modulo) => {
        resuelto = modulo.default;
      })
      .catch(() => null);
  });

  const Perezoso = lazy(cargar);

  const Pagina = () => {
    const Resuelto = resuelto;
    return Resuelto ? <Resuelto /> : <Perezoso />;
  };
  return Pagina;
};

const HomePage = perezosaPublica(
  () => import("./features/home/pages/HomePage"),
);
const DestinationsPage = perezosaPublica(
  () => import("./features/destinations/pages/DestinationsPage"),
);
const PackageViewPage = perezosaPublica(
  () => import("./features/package/pages/PackageViewPage"),
);
const MyPackagesPage = perezosaPublica(
  () => import("./features/my-packages/pages/MyPackagesPage"),
);
const ContactPage = perezosaPublica(
  () => import("./features/contact/pages/ContactPage"),
);
const FaqPage = perezosaPublica(() => import("./features/help/pages/FaqPage"));

const PrivacyPage = perezosaPublica(
  () => import("./features/legal/pages/PrivacyPage"),
);
const TermsPage = perezosaPublica(
  () => import("./features/legal/pages/TermsPage"),
);
const CookiesPage = perezosaPublica(
  () => import("./features/legal/pages/CookiesPage"),
);

const LoginPage = perezosaPublica(
  () => import("./features/auth/pages/LoginPage"),
);
const RegisterPage = perezosaPublica(
  () => import("./features/auth/pages/RegisterPage"),
);
const VerifyEmailPage = lazy(
  () => import("./features/auth/pages/VerifyEmailPage"),
);
const ForgotPasswordPage = lazy(
  () => import("./features/auth/pages/ForgotPasswordPage"),
);
const ResetPasswordPage = lazy(
  () => import("./features/auth/pages/ResetPasswordPage"),
);
const PendingApprovalPage = lazy(
  () => import("./features/auth/pages/PendingApprovalPage"),
);
const UserProfilePage = lazy(
  () => import("./features/profile/pages/UserProfilePage"),
);

const AdminLayout = lazy(() => import("./features/admin/pages/AdminLayout"));
const AdminDashboardPage = lazy(
  () => import("./features/admin/pages/AdminDashboardPage"),
);
const AdminPackagesPage = lazy(
  () => import("./features/admin/pages/AdminPackagesPage"),
);
const NewPackagePage = lazy(
  () => import("./features/admin/pages/NewPackagePage"),
);
const AdminMayoristasPage = lazy(
  () => import("./features/admin/pages/AdminMayoristasPage"),
);
const NewMayoristaPage = lazy(
  () => import("./features/admin/pages/NewMayoristaPage"),
);
const AdminUsersPage = lazy(
  () => import("./features/admin/pages/AdminUsersPage"),
);
const QueueMonitorPage = lazy(
  () => import("./features/admin/pages/QueueMonitorPage"),
);
const PapeleraPage = lazy(() => import("./features/admin/pages/PapeleraPage"));
const AdminProfilePage = lazy(
  () => import("./features/admin/pages/AdminProfilePage"),
);
const AdminConfigPage = lazy(
  () => import("./features/admin/pages/AdminConfigPage"),
);

const DesignSystemPage = lazy(
  () => import("./shared/components/dev/DesignSystemPage"),
);

/**
 * Pide los chunks públicos cuando el navegador esté ocioso.
 *
 * `requestIdleCallback` no está en Safari, así que hay respaldo con
 * `setTimeout`: un segundo después de montar, que es tarde de sobra para no
 * competir con la carga inicial. Los fallos se tragan a propósito — una
 * precarga que no llega no es un error, solo significa que esa navegación
 * volverá a esperar el chunk como antes.
 */
const usePrecargaDeRutas = () => {
  useEffect(() => {
    let cancelar: () => void;
    const precargar = () => {
      precargasPublicas.forEach((iniciar) => {
        iniciar();
      });
    };

    if (typeof window.requestIdleCallback === "function") {
      const id = window.requestIdleCallback(precargar, { timeout: 3000 });
      cancelar = () => {
        window.cancelIdleCallback(id);
      };
    } else {
      const id = window.setTimeout(precargar, 1000);
      cancelar = () => {
        window.clearTimeout(id);
      };
    }

    return () => {
      cancelar();
    };
  }, []);
};

function AppRoutes() {
  const location = useLocation();

  usePrecargaDeRutas();

  return (
    <>
      <SkipLink />
      <ScrollToTop />
      {/*
        El Suspense va FUERA de AnimatePresence a propósito. Dentro, el
        fallback desmonta el hijo saliente a mitad de la animación de salida
        de `mode="wait"`, y la transición parpadea o se queda colgada.
      */}
      <Suspense fallback={<RouteFallback />}>
        <AnimatePresence mode="wait" initial={false}>
          <Routes location={location} key={location.pathname}>
            <Route path={ROUTES.home} element={<HomePage />} />
            <Route path={ROUTES.packages} element={<DestinationsPage />} />
            <Route path={ROUTES.packageDetail} element={<PackageViewPage />} />
            <Route path={ROUTES.myPackages} element={<MyPackagesPage />} />
            <Route path={ROUTES.contact} element={<ContactPage />} />
            <Route path={ROUTES.faq} element={<FaqPage />} />

            <Route path={ROUTES.privacy} element={<PrivacyPage />} />
            <Route path={ROUTES.terms} element={<TermsPage />} />
            <Route path={ROUTES.cookies} element={<CookiesPage />} />

            <Route path={ROUTES.login} element={<LoginPage />} />
            <Route path={ROUTES.register} element={<RegisterPage />} />
            <Route path={ROUTES.verifyEmail} element={<VerifyEmailPage />} />
            <Route
              path={ROUTES.forgotPassword}
              element={<ForgotPasswordPage />}
            />
            <Route
              path={ROUTES.resetPassword}
              element={<ResetPasswordPage />}
            />
            <Route
              path={ROUTES.pendingApproval}
              element={<PendingApprovalPage />}
            />
            <Route path={ROUTES.profile} element={<UserProfilePage />} />

            {/* Alias ASCII de las rutas con tilde: los clientes de correo
                codifican la ñ de forma inconsistente. */}
            {Object.entries(ASCII_ALIASES).map(([alias, destino]) => (
              <Route
                key={alias}
                path={alias}
                element={
                  destino === ROUTES.forgotPassword ? (
                    <ForgotPasswordPage />
                  ) : (
                    <ResetPasswordPage />
                  )
                }
              />
            ))}

            <Route
              path={ROUTES.admin}
              element={
                <ProtectedRoute requiredRole="admin">
                  <AdminLayout />
                </ProtectedRoute>
              }
            >
              <Route index element={<AdminDashboardPage />} />
              <Route
                path={adminChildPath(ROUTES.adminPackages)}
                element={<AdminPackagesPage />}
              />
              <Route
                path={adminChildPath(ROUTES.adminPackageNew)}
                element={<NewPackagePage />}
              />
              <Route
                path={adminChildPath(ROUTES.adminPackageEdit)}
                element={<NewPackagePage />}
              />
              <Route
                path={adminChildPath(ROUTES.adminWholesalers)}
                element={<AdminMayoristasPage />}
              />
              <Route
                path={adminChildPath(ROUTES.adminWholesalerNew)}
                element={<NewMayoristaPage />}
              />
              <Route
                path={adminChildPath(ROUTES.adminWholesalerEdit)}
                element={<NewMayoristaPage />}
              />
              <Route
                path={adminChildPath(ROUTES.adminUsers)}
                element={<AdminUsersPage />}
              />
              <Route
                path={adminChildPath(ROUTES.adminQueue)}
                element={<QueueMonitorPage />}
              />
              <Route
                path={adminChildPath(ROUTES.adminTrash)}
                element={<PapeleraPage />}
              />
              <Route
                path={adminChildPath(ROUTES.adminProfile)}
                element={<AdminProfilePage />}
              />
              <Route
                path={adminChildPath(ROUTES.adminSettings)}
                element={<AdminConfigPage />}
              />
            </Route>

            {import.meta.env.DEV && (
              <Route path="/__design" element={<DesignSystemPage />} />
            )}

            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </AnimatePresence>
      </Suspense>
    </>
  );
}

function App() {
  return (
    <QueryProvider>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </QueryProvider>
  );
}

export default App;
