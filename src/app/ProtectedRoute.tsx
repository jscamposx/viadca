import { Navigate, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "@/app/AuthContext";
import { useEffect, useRef, useState } from "react";
import type { ReactElement } from "react";
import { ROUTES } from "@/app/routes";

export type ProtectedRouteProps = {
  children: ReactElement;
  requiredRole?: string | null;
};

/**
 * Cuanto se aguanta sin ensenar nada antes de admitir que esto va para largo.
 *
 * Por debajo de este umbral, un indicador aparece y desaparece tan rapido que
 * se lee como un parpadeo: molesta mas que el propio tiempo de espera. Por
 * encima, el usuario necesita saber que algo esta pasando.
 */
const UMBRAL_DE_ESPERA_MS = 400;

const useEsperaLarga = (esperando: boolean) => {
  const [esLarga, setEsLarga] = useState(false);

  useEffect(() => {
    if (!esperando) {
      setEsLarga(false);
      return;
    }
    const id = window.setTimeout(() => {
      setEsLarga(true);
    }, UMBRAL_DE_ESPERA_MS);
    return () => {
      window.clearTimeout(id);
    };
  }, [esperando]);

  return esLarga;
};

const ProtectedRoute = ({
  children,
  requiredRole = null,
}: ProtectedRouteProps) => {
  const { user, loading, isAuthenticated, updateProfile } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  // Verificación perezosa: si no hay usuario pero podría haber cookie válida, probar una vez
  const triedOnceRef = useRef(false);
  const [checking, setChecking] = useState(false);
  const esperaLarga = useEsperaLarga(loading || checking);

  useEffect(() => {
    if (loading) return;
    if (isAuthenticated()) return;
    if (triedOnceRef.current) return;
    triedOnceRef.current = true;

    let mounted = true;
    void (async () => {
      try {
        setChecking(true);
        await updateProfile();
      } catch {
        // Ignorar errores (401 esperado si no hay sesión)
      } finally {
        if (mounted) setChecking(false);
      }
    })();

    return () => {
      mounted = false;
    };
  }, [loading, updateProfile, isAuthenticated]);

  if (loading || checking) {
    // Aqui no vale un esqueleto: esta puerta no sabe que pagina viene detras,
    // asi que dibujar la forma de una seria inventarsela. Lo que si se puede
    // es no ensenar nada mientras la comprobacion es rapida — ver
    // `useEsperaLarga`. Una comprobacion de 80 ms que pinta un spinner a
    // pantalla completa es peor que una que no pinta nada.
    if (!esperaLarga) return null;

    return (
      <div
        role="status"
        aria-live="polite"
        className="flex min-h-screen items-center justify-center bg-window"
      >
        <div className="text-center">
          <div
            aria-hidden="true"
            className="mx-auto mb-4 h-16 w-16 animate-spin rounded-full border-4 border-accent border-t-transparent"
          />
          <p className="text-lg font-medium text-muted">
            Verificando acceso...
          </p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated()) {
    // Redirigir al login guardando la ubicación actual
    return <Navigate to={ROUTES.login} state={{ from: location }} replace />;
  }

  // Verificar si el usuario está pre-autorizado - redirigir a página de espera
  if (
    user?.rol === "pre-autorizado" &&
    location.pathname !== "/aprobacion-pendiente"
  ) {
    return <Navigate to={ROUTES.pendingApproval} replace />;
  }

  // Verificar rol si es requerido
  if (requiredRole && user?.rol !== requiredRole) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-window p-4">
        <div className="max-w-md text-center">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-destructive/10 p-4">
            <svg
              className="h-8 w-8 text-destructive"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.082 16.5c-.77.833.192 2.5 1.732 2.5z"
              />
            </svg>
          </div>
          <h1 className="mb-2 text-2xl font-bold text-fg">Acceso Denegado</h1>
          <p className="mb-6 text-muted">
            No tienes permisos para acceder a esta página.
          </p>
          <button
            onClick={() => navigate(ROUTES.home)}
            className="rounded-control bg-accent-bg px-4 py-2 font-semibold text-white transition-colors hover:bg-accent-bg"
          >
            Volver a Homepage
          </button>
        </div>
      </div>
    );
  }

  return children;
};

export default ProtectedRoute;
