import { memo } from "react";
import type { ComponentType } from "react";
import { NavLink } from "react-router-dom";
import { cva } from "class-variance-authority";
import { cn } from "@/shared/utils/cn";

/**
 * Fila de navegación del panel. Adwaita: fondo plano en la fila activa, sin
 * degradados ni sombras, y el estado activo se marca con la superficie del
 * acento, no con un gradiente de tres colores.
 */
const navItem = cva(
  [
    "flex w-full items-center gap-3 rounded-control px-3 py-2 text-sm",
    "transition-colors focus-visible:outline-2 focus-visible:-outline-offset-2",
    "focus-visible:outline-accent",
  ],
  {
    variants: {
      active: {
        true: "bg-accent-bg font-medium text-accent-fg",
        false: "text-fg hover:bg-divider",
      },
      collapsed: { true: "justify-center px-0", false: "" },
      danger: { true: "", false: "" },
    },
    compoundVariants: [
      {
        active: false,
        danger: true,
        class: "text-destructive hover:bg-destructive/10",
      },
    ],
    defaultVariants: { active: false, collapsed: false, danger: false },
  },
);

const AdminNavItem = ({
  to,
  end,
  Icon,
  label,
  collapsed,
  onClick,
  onNavigate,
  danger,
}: {
  /** Ausente cuando la fila es un boton (`onClick`), como "Cerrar sesion". */
  to?: string;
  end?: boolean;
  Icon: ComponentType<{ className?: string; "aria-hidden"?: boolean | "true" }>;
  label: string;
  collapsed?: boolean;
  onClick?: () => void;
  onNavigate?: () => void;
  danger?: boolean;
}) => {
  const contenido = (activo: boolean) => (
    <>
      <Icon className="h-5 w-5 shrink-0" aria-hidden="true" />
      <span className={cn("truncate", collapsed && "sr-only")}>{label}</span>
      {activo && !collapsed && (
        <span className="sr-only">(sección actual)</span>
      )}
    </>
  );

  if (onClick) {
    return (
      <li>
        <button
          type="button"
          onClick={onClick}
          title={collapsed ? label : undefined}
          className={navItem({ collapsed, danger })}
        >
          {contenido(false)}
        </button>
      </li>
    );
  }

  return (
    <li>
      <NavLink
        to={to ?? ""}
        end={end}
        onClick={onNavigate}
        title={collapsed ? label : undefined}
        className={({ isActive }) => navItem({ active: isActive, collapsed })}
      >
        {({ isActive }) => contenido(isActive)}
      </NavLink>
    </li>
  );
};

export default memo(AdminNavItem);
