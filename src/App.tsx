import { Suspense, useEffect } from "react";
import { Routes, Route } from "react-router-dom";

import { AuthProvider } from "@/app/AuthContext";
import QueryProvider from "@/app/providers/QueryProvider";
import ProtectedRoute from "@/app/ProtectedRoute";
import { perezosa, precargarPublicas } from "@/app/perezosa";
import useNavegacionAnimada from "@/app/useNavegacionAnimada";
import usePrecargaAlApuntar from "@/app/usePrecargaAlApuntar";
import { ASCII_ALIASES, ROUTES, adminChildPath } from "./app/routes";
import NotFoundPage from "./app/NotFoundPage";
import SkipLink from "./app/SkipLink";

/*
  Todas las rutas van en lazy: antes solo FaqPage lo estaba y el bundle
  inicial del sitio público arrastraba el panel de administración entero.

  Cada una se registra **con su ruta** (`perezosa(ROUTES.x, ...)`) y no solo
  con su cargador, porque la navegación necesita poder preguntar "¿qué chunk
  atiende este pathname?" para esperarlo antes de cambiar de página. Eso es
  lo que quita las pantallas de carga: ver `useNavegacionAnimada`.

  El panel de admin se registra con `publica: false`: entra en la espera al
  navegar como todo lo demás, pero queda fuera de la precarga ociosa, porque
  son los chunks más grandes y solo le sirven a quien va a entrar.
*/

const HomePage = perezosa(
  ROUTES.home,
  () => import("./features/home/pages/HomePage"),
);
const DestinationsPage = perezosa(
  ROUTES.packages,
  () => import("./features/destinations/pages/DestinationsPage"),
);
const PackageViewPage = perezosa(
  ROUTES.packageDetail,
  () => import("./features/package/pages/PackageViewPage"),
);
const MyPackagesPage = perezosa(
  ROUTES.myPackages,
  () => import("./features/my-packages/pages/MyPackagesPage"),
);
const ContactPage = perezosa(
  ROUTES.contact,
  () => import("./features/contact/pages/ContactPage"),
);
const FaqPage = perezosa(
  ROUTES.faq,
  () => import("./features/help/pages/FaqPage"),
);

const PrivacyPage = perezosa(
  ROUTES.privacy,
  () => import("./features/legal/pages/PrivacyPage"),
);
const TermsPage = perezosa(
  ROUTES.terms,
  () => import("./features/legal/pages/TermsPage"),
);
const CookiesPage = perezosa(
  ROUTES.cookies,
  () => import("./features/legal/pages/CookiesPage"),
);

const LoginPage = perezosa(
  ROUTES.login,
  () => import("./features/auth/pages/LoginPage"),
);
const RegisterPage = perezosa(
  ROUTES.register,
  () => import("./features/auth/pages/RegisterPage"),
);
const VerifyEmailPage = perezosa(
  ROUTES.verifyEmail,
  () => import("./features/auth/pages/VerifyEmailPage"),
);
const ForgotPasswordPage = perezosa(
  ROUTES.forgotPassword,
  () => import("./features/auth/pages/ForgotPasswordPage"),
);
const ResetPasswordPage = perezosa(
  ROUTES.resetPassword,
  () => import("./features/auth/pages/ResetPasswordPage"),
);
const PendingApprovalPage = perezosa(
  ROUTES.pendingApproval,
  () => import("./features/auth/pages/PendingApprovalPage"),
);
const UserProfilePage = perezosa(
  ROUTES.profile,
  () => import("./features/profile/pages/UserProfilePage"),
);

const AdminLayout = perezosa(
  ROUTES.admin,
  () => import("./features/admin/pages/AdminLayout"),
  {
    publica: false,
  },
);
const AdminDashboardPage = perezosa(
  ROUTES.admin,
  () => import("./features/admin/pages/AdminDashboardPage"),
  {
    publica: false,
  },
);
const AdminPackagesPage = perezosa(
  ROUTES.adminPackages,
  () => import("./features/admin/pages/AdminPackagesPage"),
  {
    publica: false,
  },
);
const NewPackagePage = perezosa(
  ROUTES.adminPackageNew,
  () => import("./features/admin/pages/NewPackagePage"),
  {
    publica: false,
  },
);
const AdminMayoristasPage = perezosa(
  ROUTES.adminWholesalers,
  () => import("./features/admin/pages/AdminMayoristasPage"),
  {
    publica: false,
  },
);
const NewMayoristaPage = perezosa(
  ROUTES.adminWholesalerNew,
  () => import("./features/admin/pages/NewMayoristaPage"),
  {
    publica: false,
  },
);
const AdminUsersPage = perezosa(
  ROUTES.adminUsers,
  () => import("./features/admin/pages/AdminUsersPage"),
  {
    publica: false,
  },
);
const QueueMonitorPage = perezosa(
  ROUTES.adminQueue,
  () => import("./features/admin/pages/QueueMonitorPage"),
  {
    publica: false,
  },
);
const PapeleraPage = perezosa(
  ROUTES.adminTrash,
  () => import("./features/admin/pages/PapeleraPage"),
  {
    publica: false,
  },
);
const AdminProfilePage = perezosa(
  ROUTES.adminProfile,
  () => import("./features/admin/pages/AdminProfilePage"),
  {
    publica: false,
  },
);
const AdminConfigPage = perezosa(
  ROUTES.adminSettings,
  () => import("./features/admin/pages/AdminConfigPage"),
  {
    publica: false,
  },
);

const DesignSystemPage = perezosa(
  "/__design",
  () => import("./shared/components/dev/DesignSystemPage"),
  {
    publica: false,
  },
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
      precargarPublicas();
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
  /*
    La ubicación que se pinta va un paso por detrás de la del router: el hook
    espera el chunk y corre la transición de vista antes de dejarla pasar.
    Ver `useNavegacionAnimada`.
  */
  const location = useNavegacionAnimada();

  usePrecargaDeRutas();
  usePrecargaAlApuntar();

  return (
    <>
      <SkipLink />
      {/*
        El fallback es `null`, no una pantalla de carga, y eso es deliberado.
        La navegación ya espera el chunk antes de cambiar de página, así que
        cuando se llega aquí el módulo está y no hay suspensión que mostrar.
        Lo único que puede caer en este fallback es la **primera** carga, y
        ahí pintar un spinner es peor: se vería durante los milisegundos que
        tarda el primer chunk, encima del HTML que ya está en pantalla.

        Ya no hay `AnimatePresence`: el movimiento de página lo hace la
        transición de vista, que no necesita mantener el árbol viejo montado.
        Tenerlos a la vez además costaba el destello de 306 ms que está
        anotado en CLAUDE.md, porque la suspensión de `lazy` tumbaba el
        `AnimatePresence` entero.

        Y no hay `ScrollToTop`: el scroll se coloca **dentro** de la
        transición, que es lo único que evita que la página nueva se
        fotografíe con el scroll de la vieja y luego salte.
      */}
      <Suspense fallback={null}>
        <Routes location={location}>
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
          <Route path={ROUTES.resetPassword} element={<ResetPasswordPage />} />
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
