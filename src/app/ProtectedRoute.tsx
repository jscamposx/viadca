import { Navigate, useLocation } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/app/AuthContext";
import type { ReactElement } from "react";
import BackLink from "@/app/layout/BackLink";
import { ROUTES } from "@/app/routes";
import { buttonVariants } from "@/shared/components/ui/variants";
import { queryKeys } from "@/shared/api/queryKeys";

export type ProtectedRouteProps = {
  children: ReactElement;
  requiredRole?: string | null;
};

const ProtectedRoute = ({
  children,
  requiredRole = null,
}: ProtectedRouteProps) => {
  const { user, loading, isAuthenticated, updateProfile } = useAuth();
  const location = useLocation();

  // Verificación perezosa: si no hay usuario pero podría haber cookie válida, probar una vez
  const debeVerificar = !loading && !isAuthenticated();
  const verificacion = useQuery({
    queryKey: [...queryKeys.usuarios.perfil, "verificacion"],
    queryFn: async () => {
      try {
        return await updateProfile();
      } catch {
        return null;
      }
    },
    enabled: debeVerificar,
    retry: false,
    staleTime: 0,
    refetchOnMount: true,
  });
  const checking = debeVerificar && verificacion.isPending;

  if (loading || checking) {
    return null;
  }

  if (!isAuthenticated()) {
    // Sin `state`: un objeto nuevo en cada render hace que `Navigate` vuelva a
    // navegar, y cada navegación pinta otra vez esta página. Era un bucle.
    return <Navigate to={ROUTES.login} replace />;
  }

  // Verificar si el usuario está pre-autorizado - redirigir a página de espera
  if (
    user?.rol === "pre-autorizado" &&
    location.pathname !== ROUTES.pendingApproval
  ) {
    return <Navigate to={ROUTES.pendingApproval} replace />;
  }

  // Verificar rol si es requerido
  if (requiredRole && user?.rol !== requiredRole) {
    return (
      <div className="flex min-h-dvh items-center justify-center bg-window p-4">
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
          <BackLink
            respaldo={ROUTES.home}
            className={buttonVariants({ variant: "suggested" })}
          />
        </div>
      </div>
    );
  }

  return children;
};

export default ProtectedRoute;
