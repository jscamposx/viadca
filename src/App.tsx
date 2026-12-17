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
import HomePage from "./features/home/pages/HomePage";

/*
  La portada (`HomePage`) se importa estática para evitar la cascada secuencial
  al arrancar (`index.js` -> `HomePage.js`) que retrasaba el LCP. El resto de
  rutas va en lazy: antes solo FaqPage lo estaba y el bundle inicial arrastraba
  el panel de administración entero.

  Cada ruta perezosa se registra **con su ruta** (`perezosa(ROUTES.x, ...)`) y
  no solo con su cargador, porque la navegación necesita poder preguntar "¿qué
  chunk atiende este pathname?" para esperarlo antes de cambiar de página. Eso
  es lo que quita las pantallas de carga: ver `useNavegacionAnimada`.

  Las rutas públicas secundarias (paquetes, contacto, ayuda) quedan en la
  precarga ociosa tras el `load`; las rutas de autenticación, detalle pesado de
  paquete (que carga Leaflet y carrusel, además se precarga al apuntar),
  legales y el panel de admin llevan `publica: false`.
*/

const DestinationsPage = perezosa(
  ROUTES.packages,
  () => import("./features/destinations/pages/DestinationsPage"),
);
const PackageViewPage = perezosa(
  ROUTES.packageDetail,
  () => import("./features/package/pages/PackageViewPage"),
  {
    publica: false,
  },
);
const MyPackagesPage = perezosa(
  ROUTES.myPackages,
  () => import("./features/my-packages/pages/MyPackagesPage"),
  {
    publica: false,
  },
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
  {
    publica: false,
  },
);
const TermsPage = perezosa(
  ROUTES.terms,
  () => import("./features/legal/pages/TermsPage"),
  {
    publica: false,
  },
);
const CookiesPage = perezosa(
  ROUTES.cookies,
  () => import("./features/legal/pages/CookiesPage"),
  {
    publica: false,
  },
);

const LoginPage = perezosa(
  ROUTES.login,
  () => import("./features/auth/pages/LoginPage"),
  {
    publica: false,
  },
);
const RegisterPage = perezosa(
  ROUTES.register,
  () => import("./features/auth/pages/RegisterPage"),
  {
    publica: false,
  },
);
const VerifyEmailPage = perezosa(
  ROUTES.verifyEmail,
  () => import("./features/auth/pages/VerifyEmailPage"),
  {
    publica: false,
  },
);
const ForgotPasswordPage = perezosa(
  ROUTES.forgotPassword,
  () => import("./features/auth/pages/ForgotPasswordPage"),
  {
    publica: false,
  },
);
const ResetPasswordPage = perezosa(
  ROUTES.resetPassword,
  () => import("./features/auth/pages/ResetPasswordPage"),
  {
    publica: false,
  },
);
const PendingApprovalPage = perezosa(
  ROUTES.pendingApproval,
  () => import("./features/auth/pages/PendingApprovalPage"),
  {
    publica: false,
  },
);
const UserProfilePage = perezosa(
  ROUTES.profile,
  () => import("./features/profile/pages/UserProfilePage"),
  {
    publica: false,
  },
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

type NetworkInformationLike = {
  saveData?: boolean;
  effectiveType?: string;
};

/**
 * Pide los chunks públicos después del `load` y en tiempo ocioso para no
 * competir con el pintado inicial ni gastar datos en conexiones lentas.
 */
const usePrecargaDeRutas = () => {
  useEffect(() => {
    const conexion = (
      navigator as Navigator & { connection?: NetworkInformationLike }
    ).connection;
    if (
      conexion?.saveData === true ||
      conexion?.effectiveType === "slow-2g" ||
      conexion?.effectiveType === "2g" ||
      conexion?.effectiveType === "3g"
    ) {
      return;
    }

    let timeoutId: number | null = null;
    let idleId: number | null = null;
    let cargoDocumento = document.readyState === "complete";
    let huboInteraccion = false;
    let programado = false;

    const eventos: Array<keyof WindowEventMap> = [
      "pointerdown",
      "keydown",
      "scroll",
    ];

    const quitarEventosInteraccion = () => {
      for (const ev of eventos) {
        window.removeEventListener(ev, alInteractuar);
      }
    };

    const intentarProgramar = () => {
      if (programado || !cargoDocumento || !huboInteraccion) return;
      programado = true;
      timeoutId = window.setTimeout(() => {
        timeoutId = null;
        if (typeof window.requestIdleCallback === "function") {
          idleId = window.requestIdleCallback(
            () => {
              idleId = null;
              precargarPublicas();
            },
            { timeout: 3000 },
          );
        } else {
          precargarPublicas();
        }
      }, 4000);
    };

    const alInteractuar = () => {
      huboInteraccion = true;
      quitarEventosInteraccion();
      intentarProgramar();
    };

    const alCargar = () => {
      cargoDocumento = true;
      intentarProgramar();
    };

    for (const ev of eventos) {
      window.addEventListener(ev, alInteractuar, { passive: true, once: true });
    }
    if (!cargoDocumento) {
      window.addEventListener("load", alCargar, { once: true });
    }

    return () => {
      window.removeEventListener("load", alCargar);
      quitarEventosInteraccion();
      if (timeoutId !== null) window.clearTimeout(timeoutId);
      if (idleId !== null && typeof window.cancelIdleCallback === "function") {
        window.cancelIdleCallback(idleId);
      }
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
