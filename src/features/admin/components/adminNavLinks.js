import {
  FiActivity,
  FiHome,
  FiLogOut,
  FiPackage,
  FiSettings,
  FiTrash2,
  FiUser,
  FiUsers,
} from "react-icons/fi";
import { ROUTES } from "../../../app/routes";

/** Secciones del panel. Las rutas salen de ROUTES (regla 5.2). */
export const ADMIN_NAV_LINKS = [
  { to: ROUTES.admin, Icon: FiHome, label: "Dashboard", end: true },
  { to: ROUTES.adminPackages, Icon: FiPackage, label: "Paquetes" },
  { to: ROUTES.adminWholesalers, Icon: FiUsers, label: "Mayoristas" },
  { to: ROUTES.adminUsers, Icon: FiUser, label: "Usuarios" },
  { to: ROUTES.adminTrash, Icon: FiTrash2, label: "Papelera" },
  { to: ROUTES.adminQueue, Icon: FiActivity, label: "Monitor" },
];

export const ADMIN_USER_LINKS = [
  { to: ROUTES.adminProfile, Icon: FiUser, label: "Perfil" },
  { to: ROUTES.adminSettings, Icon: FiSettings, label: "Configuración" },
];

export const LOGOUT_ICON = FiLogOut;
