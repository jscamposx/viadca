import { Link } from "react-router-dom";
import {
  FiChevronDown,
  FiGrid,
  FiLogOut,
  FiPackage,
  FiUser,
} from "react-icons/fi";
import { ROUTES } from "@/app/routes";
import { cn } from "@/shared/utils/cn";
import { Badge, Divider } from "@/shared/components/ui";
import { navRowVariants, userButtonVariants } from "./navVariants";
import NavAuthButtons from "./NavAuthButtons";
import type { DatosUsuarioNav, RefDeElemento } from "./navTypes";

/**
 * Área de usuario en escritorio: botón + popover, o los accesos de entrar y
 * registrarse si no hay sesión.
 *
 * El popover es una superficie plana de Adwaita (borde de 1px y
 * shadow-popover), no la tarjeta con, barra de degradado superior
 * y un color de hover distinto por fila que tenía antes.
 */
export type NavUserMenuProps = DatosUsuarioNav & {
  abierto: boolean;
  setAbierto: (abierto: boolean) => void;
  onImage?: boolean;
  botonRef: RefDeElemento<HTMLButtonElement>;
  popoverRef: RefDeElemento<HTMLDivElement>;
};

const NavUserMenu = ({
  autenticado,
  esAdmin,
  displayName,
  displayEmail,
  userInitial,
  abierto,
  setAbierto,
  onLogout,
  onImage,
  botonRef,
  popoverRef,
}: NavUserMenuProps) => {
  if (!autenticado) return <NavAuthButtons onImage={onImage} />;

  const cerrar = () => setAbierto(false);

  return (
    <div className="relative hidden shrink-0 lg:block">
      <button
        ref={botonRef}
        type="button"
        onClick={() => setAbierto(!abierto)}
        aria-haspopup="menu"
        aria-expanded={abierto}
        className={userButtonVariants({ onImage, open: abierto })}
      >
        <span
          className={cn(
            "flex h-7 w-7 items-center justify-center rounded-full text-xs font-semibold",
            onImage ? "bg-white/90 text-accent" : "bg-accent-bg text-accent-fg",
          )}
          aria-hidden="true"
        >
          {userInitial}
        </span>
        <span className="max-w-[10rem] truncate">{displayName}</span>
        <FiChevronDown
          className={cn(
            "h-4 w-4 transition-transform",
            abierto && "rotate-180",
          )}
          aria-hidden="true"
        />
      </button>

      {abierto && (
        <div
          ref={popoverRef}
          role="menu"
          className="absolute right-0 z-50 mt-2 w-72 rounded-popover border border-border-subtle bg-card p-2 shadow-popover"
        >
          <div className="flex items-center gap-3 px-2 py-2">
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

          <Divider className="my-2" />

          {esAdmin && (
            <Link
              to={ROUTES.admin}
              onClick={cerrar}
              role="menuitem"
              className={navRowVariants()}
            >
              <FiGrid className="h-4 w-4" aria-hidden="true" />
              Panel de administración
            </Link>
          )}
          <Link
            to={ROUTES.myPackages}
            onClick={cerrar}
            role="menuitem"
            className={navRowVariants()}
          >
            <FiPackage className="h-4 w-4" aria-hidden="true" />
            Mis paquetes
          </Link>
          <Link
            to={ROUTES.profile}
            onClick={cerrar}
            role="menuitem"
            className={navRowVariants()}
          >
            <FiUser className="h-4 w-4" aria-hidden="true" />
            Mi perfil
          </Link>

          <Divider className="my-2" />

          <button
            type="button"
            role="menuitem"
            onClick={() => {
              void onLogout();
              cerrar();
            }}
            className={navRowVariants({ danger: true })}
          >
            <FiLogOut className="h-4 w-4" aria-hidden="true" />
            Cerrar sesión
          </button>
        </div>
      )}
    </div>
  );
};

export default NavUserMenu;
