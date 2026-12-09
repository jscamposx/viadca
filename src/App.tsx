import { lazy, Suspense } from "react";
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
const HomePage = lazy(() => import("./features/home/pages/HomePage"));
const DestinationsPage = lazy(
  () => import("./features/destinations/pages/DestinationsPage"),
);
const PackageViewPage = lazy(
  () => import("./features/package/pages/PackageViewPage"),
);
const MyPackagesPage = lazy(
  () => import("./features/my-packages/pages/MyPackagesPage"),
);
const ContactPage = lazy(() => import("./features/contact/pages/ContactPage"));
const FaqPage = lazy(() => import("./features/help/pages/FaqPage"));

const PrivacyPage = lazy(() => import("./features/legal/pages/PrivacyPage"));
const TermsPage = lazy(() => import("./features/legal/pages/TermsPage"));
const CookiesPage = lazy(() => import("./features/legal/pages/CookiesPage"));

const LoginPage = lazy(() => import("./features/auth/pages/LoginPage"));
const RegisterPage = lazy(() => import("./features/auth/pages/RegisterPage"));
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

function AppRoutes() {
  const location = useLocation();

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
