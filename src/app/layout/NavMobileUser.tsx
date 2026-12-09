import { Link } from "react-router-dom";
import {
  FiGrid,
  FiLogIn,
  FiLogOut,
  FiPackage,
  FiUser,
  FiUserPlus,
} from "react-icons/fi";
import { ROUTES } from "@/app/routes";
import { Badge } from "@/shared/components/ui";
import { navRowVariants } from "./navVariants";
import type { DatosUsuarioNav } from "./navTypes";

/** Zona de cuenta dentro del panel móvil. */
export type NavMobileUserProps = DatosUsuarioNav & {
  onNavigate?: () => void;
};

const NavMobileUser = ({
  autenticado,
  esAdmin,
  displayName,
  displayEmail,
  userInitial,
  onNavigate,
  onLogout,
}: NavMobileUserProps) => {
  if (!autenticado) {
    return (
      <ul className="space-y-1">
        <li>
          <Link
            to={ROUTES.login}
            onClick={onNavigate}
            className={navRowVariants()}
          >
            <FiLogIn className="h-4 w-4" aria-hidden="true" />
            Iniciar sesión
          </Link>
        </li>
        <li>
          <Link
            to={ROUTES.register}
            onClick={onNavigate}
            className={navRowVariants()}
          >
            <FiUserPlus className="h-4 w-4" aria-hidden="true" />
            Registrarse
          </Link>
        </li>
      </ul>
    );
  }

  return (
    <>
      <div className="flex items-center gap-3 px-3 py-2">
        <span
          className="flex h-10 w-10 items-center justify-center rounded-full bg-accent-bg font-semibold text-accent-fg"
          aria-hidden="true"
        >
          {userInitial}
        </span>
        <div className="min-w-0 flex-1">
          <p className="truncate font-medium text-fg">{displayName}</p>
          <p className="truncate text-sm text-muted">
            {displayEmail || "Sin correo"}
          </p>
        </div>
        {esAdmin && <Badge tone="accent">Admin</Badge>}
      </div>
      <ul className="mt-1 space-y-1">
        {esAdmin && (
          <li>
            <Link
              to={ROUTES.admin}
              onClick={onNavigate}
              className={navRowVariants()}
            >
              <FiGrid className="h-4 w-4" aria-hidden="true" />
              Panel de administración
            </Link>
          </li>
        )}
        <li>
          <Link
            to={ROUTES.myPackages}
            onClick={onNavigate}
            className={navRowVariants()}
          >
            <FiPackage className="h-4 w-4" aria-hidden="true" />
            Mis paquetes
          </Link>
        </li>
        <li>
          <Link
            to={ROUTES.profile}
            onClick={onNavigate}
            className={navRowVariants()}
          >
            <FiUser className="h-4 w-4" aria-hidden="true" />
            Mi perfil
          </Link>
        </li>
        <li>
          <button
            type="button"
            onClick={() => {
              void onLogout();
              onNavigate?.();
            }}
            className={navRowVariants({ danger: true })}
          >
            <FiLogOut className="h-4 w-4" aria-hidden="true" />
            Cerrar sesión
          </button>
        </li>
      </ul>
    </>
  );
};

export default NavMobileUser;
