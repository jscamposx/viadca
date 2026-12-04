import { useState, useEffect } from "react";
import { NavLink, useLocation, useNavigate } from "react-router-dom";
import React from "react";
import {
  FiChevronLeft,
  FiChevronRight,
  FiPackage,
  FiHome,
  FiMenu,
  FiX,
  FiCompass,
  FiUser,
  FiSettings,
  FiLogOut,
  FiUsers,
  FiTrash2,
  FiActivity,
} from "react-icons/fi";
import UserAvatar from "./UserAvatar";
import { useAuth } from "../../../contexts/AuthContext";
import { ROUTES } from "../../../app/routes";

const NavItem = ({
  to,
  onClick,
  icon,
  label,
  isOpen,
  isMobile = false,
  isButton = false,
}) => {
  const activeLinkStyle = {
    background:
      "linear-gradient(135deg, #3b82f6 0%, #6366f1 50%, #8b5cf6 100%)",
    color: "#fff",
    boxShadow:
      "0 8px 25px -5px rgba(59, 130, 246, 0.4), 0 0 0 1px rgba(255,255,255,0.1)",
  };

  const commonClasses =
    "flex items-center p-3 rounded-xl relative overflow-hidden hover:bg-gradient-to-r hover:from-gray-50 hover:to-blue-50 transition-all duration-300 group border border-transparent hover:border-blue-100 hover:shadow-sm";
  const desktopClasses = `${isOpen ? "pl-4" : "justify-center"}`;

  const content = (
    <>
      <div
        className={`transition-all duration-300 ${isOpen || isMobile ? "mr-3" : ""} relative flex items-center justify-center`}
      >
        {React.cloneElement(icon, {
          className: "transition-all duration-300",
          size: 20,
        })}
      </div>
      <span
        className={`overflow-hidden text-sm font-medium transition-all duration-300 ${
          !(isOpen || isMobile) ? "w-0 opacity-0" : "w-full opacity-100"
        }`}
      >
        {label}
      </span>
      {!isOpen && !isMobile && (
        <div className="absolute top-1/2 left-full z-50 ml-4 -translate-y-1/2 scale-95 transform rounded-lg bg-gray-800 px-3 py-2 text-sm font-medium whitespace-nowrap text-white opacity-0 shadow-xl transition-all duration-300 group-hover:scale-100 group-hover:opacity-100">
          {label}
          <div className="absolute top-1/2 right-full -translate-y-1/2 transform border-4 border-transparent border-r-gray-800"></div>
        </div>
      )}
    </>
  );

  return (
    <li>
      {isButton ? (
        <button
          onClick={onClick}
          className={`${commonClasses} ${isMobile ? "" : desktopClasses} w-full text-left text-gray-700 hover:text-red-600`}
          title={!isOpen && !isMobile ? label : undefined}
        >
          {content}
        </button>
      ) : (
        <NavLink
          to={to}
          end={to === "/admin"}
          style={({ isActive }) => (isActive ? activeLinkStyle : undefined)}
          className={({ isActive }) =>
            `${commonClasses} ${isMobile ? "" : desktopClasses} ${
              isActive
                ? "font-semibold text-white shadow-lg"
                : "text-gray-700 hover:text-blue-600"
            }`
          }
          title={!isOpen && !isMobile ? label : undefined}
        >
          {content}
        </NavLink>
      )}
    </li>
  );
};

const AdminNav = ({ isOpen, setIsOpen }) => {
  const [isMobile, setIsMobile] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const { logout, user } = useAuth();

  const navLinks = [
    { to: "/admin", icon: <FiHome size={20} />, label: "Dashboard" },
    { to: "/admin/paquetes", icon: <FiPackage size={20} />, label: "Paquetes" },
    {
      to: "/admin/mayoristas",
      icon: <FiUsers size={20} />,
      label: "Mayoristas",
    },
    {
      to: "/admin/usuarios",
      icon: <FiUser size={20} />,
      label: "Usuarios",
    },
    {
      to: "/admin/papelera",
      icon: <FiTrash2 size={20} />,
      label: "Papelera",
    },
    {
      to: "/admin/cola",
      icon: <FiActivity size={18} />,
      label: "Monitor",
    },
  ];

  const handleLogout = () => {
    logout();
    navigate(ROUTES.login);
  };

  const userLinks = [
    { to: "/admin/perfil", icon: <FiUser size={20} />, label: "Perfil" },
    {
      to: "/admin/configuracion",
      icon: <FiSettings size={20} />,
      label: "Configuración",
    },
    {
      onClick: handleLogout,
      icon: <FiLogOut size={20} />,
      label: "Cerrar sesión",
      isButton: true,
    },
  ];

  useEffect(() => {
    const handleResize = () => {
      const mobile = window.innerWidth < 768;
      setIsMobile(mobile);
      if (!mobile) {
        setIsMobileMenuOpen(false);
      }
    };

    handleResize();
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  useEffect(() => {
    if (isMobile) {
      setIsMobileMenuOpen(false);
    }
  }, [location.pathname, isMobile]);

  if (isMobile) {
    return (
      <>
        <header className="fixed top-0 z-50 w-full border-b border-white/10 bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-700 text-white shadow-2xl">
          <div className="flex h-16 items-center justify-between p-4">
            <div className="flex items-center">
              <div
                className="flex items-center justify-center rounded-xl border border-white/20 bg-white/10 p-2 shadow-lg backdrop-blur-sm"
                role="img"
                aria-label="VIADCA Panel"
              >
                <FiCompass className="h-6 w-6 text-white drop-shadow-md" />
              </div>
              <h1 className="ml-3 text-lg font-bold">
                <span className="font-extrabold">VIADCA</span> Admin
              </h1>
            </div>

            <div className="flex items-center">
              <button
                onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                aria-label="Toggle menu"
                className="group transform rounded-xl border border-white/20 bg-white/10 p-3 backdrop-blur-sm transition-all duration-300 hover:scale-110 hover:bg-white/20 active:scale-95"
              >
                <div className="relative">
                  {isMobileMenuOpen ? (
                    <FiX
                      size={24}
                      className="transition-transform duration-300 group-hover:rotate-90"
                    />
                  ) : (
                    <FiMenu
                      size={24}
                      className="transition-transform duration-300 group-hover:scale-110"
                    />
                  )}
                </div>
              </button>
            </div>
          </div>
        </header>

        {/* Overlay oscuro cuando el menú está abierto */}
        {isMobileMenuOpen && (
          <div
            className="fixed inset-0 z-40 bg-black/50 backdrop-blur-sm"
            onClick={() => setIsMobileMenuOpen(false)}
            aria-hidden="true"
          />
        )}

        {/* Menú móvil deslizable */}
        <nav
          className={`fixed top-16 right-0 bottom-0 left-0 z-40 transform overflow-y-auto bg-white text-gray-700 shadow-2xl transition-transform duration-300 ease-in-out ${
            isMobileMenuOpen ? "translate-x-0" : "-translate-x-full"
          }`}
        >
          <div className="border-b border-gray-100 bg-gradient-to-r from-gray-50 to-blue-50 p-4">
            <UserAvatar size="md" showInfo={true} />
          </div>

          <ul className="flex flex-col gap-1 p-4">
            {navLinks.map((link) => (
              <NavItem key={link.to} {...link} isMobile={true} />
            ))}
          </ul>

          <div className="border-t border-gray-100 bg-gray-50 p-4">
            <h3 className="mb-3 text-xs font-semibold tracking-wide text-gray-500 uppercase">
              Cuenta
            </h3>
            <ul className="flex flex-col gap-1">
              {userLinks.map((link, index) => (
                <NavItem key={link.to || index} {...link} isMobile={true} />
              ))}
            </ul>
          </div>
        </nav>
      </>
    );
  }

  return (
    <aside
      className={`nav-backdrop nav-smooth-expand floating-shadow nav-gradient-border fixed top-0 left-0 z-40 flex h-screen flex-col border-r border-gray-200/80 p-4 text-gray-700 ${isOpen ? "w-64" : "w-20"} group`}
    >
      <div
        className={`group/logo nav-hover-lift mt-4 mb-8 flex cursor-pointer items-center rounded-xl border border-transparent px-2 py-3 transition-all duration-300 hover:border-blue-100 hover:bg-gradient-to-r hover:from-blue-50 hover:to-indigo-50 hover:shadow-sm ${!isOpen ? "justify-center" : ""}`}
        onClick={() => !isOpen && setIsOpen(true)}
        title={!isOpen ? "Clic para expandir" : ""}
      >
        <div className="nav-float rounded-xl bg-gradient-to-br from-blue-600 via-indigo-600 to-purple-700 p-2.5 shadow-lg transition-all duration-300 group-hover/logo:scale-110 group-hover/logo:rotate-3 group-hover/logo:shadow-xl">
          <FiCompass className="text-2xl text-white" />
        </div>
        <div
          className={`overflow-hidden transition-all duration-300 ${
            !isOpen ? "h-0 w-0 opacity-0" : "ml-3 opacity-100"
          }`}
        >
          <h1 className="text-2xl font-bold text-gray-800">
            <span className="bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text font-extrabold text-transparent">
              VIADCA
            </span>
          </h1>
          <p className="mt-1 text-sm text-gray-500">Panel de administración</p>
        </div>

        {!isOpen && (
          <div className="pointer-events-none absolute top-1/2 left-full z-50 ml-4 -translate-y-1/2 scale-95 transform rounded-lg bg-gradient-to-r from-gray-800 to-gray-700 px-3 py-2 text-sm font-medium whitespace-nowrap text-white opacity-0 shadow-xl transition-all duration-300 group-hover/logo:scale-100 group-hover/logo:opacity-100">
            Clic para expandir
            <div className="absolute top-1/2 right-full -translate-y-1/2 transform border-4 border-transparent border-r-gray-800"></div>
          </div>
        )}
      </div>

      <ul className="flex flex-col gap-1">
        {navLinks.map((link) => (
          <NavItem key={link.to} {...link} isOpen={isOpen} />
        ))}
      </ul>

      <div className="relative w-full">
        <button
          onClick={() => setIsOpen(!isOpen)}
          className="group/btn nav-hover-lift absolute top-4 -right-8 z-20 flex translate-x-2 transform items-center justify-center rounded-full border-2 border-white bg-gradient-to-br from-blue-600 via-indigo-600 to-purple-700 p-3 text-white opacity-0 shadow-lg transition-all duration-300 group-hover:translate-x-0 group-hover:opacity-100 hover:scale-110 hover:from-blue-700 hover:via-indigo-700 hover:to-purple-800 hover:shadow-xl"
          aria-label={isOpen ? "Contraer menú" : "Expandir menú"}
        >
          <div className="relative">
            {isOpen ? (
              <FiChevronLeft
                size={16}
                className="transition-transform duration-300 group-hover/btn:scale-110"
              />
            ) : (
              <FiChevronRight
                size={16}
                className="transition-transform duration-300 group-hover/btn:scale-110"
              />
            )}
          </div>
        </button>
      </div>

      <div className="mt-auto border-t border-gray-200 pt-4">
        <div
          className={`nav-hover-lift mb-4 flex items-center rounded-xl border border-gray-100 bg-gradient-to-r from-gray-50 to-blue-50 p-3 shadow-sm ${!isOpen ? "justify-center" : ""}`}
        >
          {isOpen ? (
            <UserAvatar size="md" showInfo={true} />
          ) : (
            <UserAvatar size="md" showInfo={false} />
          )}
        </div>

        <ul className="flex flex-col gap-1">
          {userLinks.map((link, index) => (
            <NavItem key={link.to || index} {...link} isOpen={isOpen} />
          ))}
        </ul>
      </div>
    </aside>
  );
};

export default AdminNav;
