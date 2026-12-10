import { Link } from "react-router-dom";
import { useAllPackages } from "@/features/package";
import { useMayoristas } from "@/features/admin/hooks/useMayoristas";
import { useAdminDashboardStats } from "@/features/admin/hooks/useAdminStats";
import { useEffect, useState, useMemo, useRef } from "react";
import {
  FiRefreshCw,
  FiPackage,
  FiUsers,
  FiPlus,
  FiArrowRight,
  FiHome,
  FiUserPlus,
  FiDownload,
  FiLayers,
  FiClipboard,
} from "react-icons/fi";
import PackageLookupPanel from "@/features/admin/components/PackageLookupPanel";
import { ROUTES } from "@/app/routes";
import type { ComponentType } from "react";
import { parsearJson } from "@/shared/utils/jsonSeguro";

const AnimatedNumber = ({
  value,
  duration = 600,
}: {
  value: number;
  duration?: number;
}) => {
  const [display, setDisplay] = useState(value);
  const startRef = useRef<number | null>(null);
  const fromRef = useRef(value);
  const valueRef = useRef(value);
  /**
   * De donde arranca la cuenta, por ref.
   *
   * `display` no puede entrar en las dependencias del efecto: cada
   * `setDisplay` de la animacion lo cambia, el efecto se reejecutaria, el
   * guard de `valueRef` lo cortaria antes de pedir otro frame — pero la
   * limpieza del anterior ya habria llamado a `cancelAnimationFrame`, asi
   * que la cuenta se congelaria tras el primer frame.
   */
  const displayRef = useRef(display);
  useEffect(() => {
    displayRef.current = display;
  });
  useEffect(() => {
    if (valueRef.current === value) return; // no cambio
    const from = displayRef.current;
    const to = value;
    fromRef.current = from;
    valueRef.current = to;
    startRef.current = null;
    let frame = 0;
    const step = (ts: number) => {
      startRef.current ??= ts;
      const progress = Math.min(1, (ts - startRef.current) / duration);
      const eased = 1 - Math.pow(1 - progress, 3); // easeOutCubic
      const current = Math.round(from + (to - from) * eased);
      setDisplay(current);
      if (progress < 1) frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [value, duration]);
  return <>{display}</>;
};

const StatCard = ({
  icon: Icon,
  label,
  value,
  accent,
  refreshing,
  animate = true,
}: {
  icon: ComponentType<{ className?: string }>;
  label: string;
  value: number;
  accent?: string;
  refreshing?: boolean;
  animate?: boolean;
}) => (
  <div
    className={`group inner-glow stat-refresh-shimmer relative flex items-center gap-4 rounded-card border border-border-subtle bg-card p-4 transition-all duration-500 hover:-translate-y-0.5 ${refreshing ? "stat-refreshing" : ""}`}
  >
    <div
      className={`rounded-control p-2.5 ${accent || "bg-accent/10 text-accent"} transition-transform duration-300 group-hover:scale-110`}
    >
      <Icon className="h-5 w-5" />
    </div>
    <div className="min-w-0 flex-1">
      <p className="line-clamp-1 text-[10px] font-semibold tracking-[0.15em] text-muted/80 uppercase">
        {label}
      </p>
      <p className="mt-0.5 text-xl font-bold text-fg/90 tabular-nums">
        {animate ? <AnimatedNumber value={value} /> : value}
      </p>
    </div>
    <div className="pointer-events-none absolute inset-0 rounded-card bg-gradient-to-r from-transparent via-white/25 to-transparent opacity-0 mix-blend-overlay transition-opacity duration-500 group-hover:opacity-100" />
  </div>
);

const QuickLink = ({
  to,
  icon: Icon,
  title,
  desc,
  color,
}: {
  to: string;
  icon: ComponentType<{ className?: string }>;
  title: string;
  desc: string;
  /** Par fondo/texto, p. ej. `bg-success-bg text-success-fg`. */
  color?: string;
}) => (
  <Link
    to={to}
    className="group focus-ring-custom relative flex items-center gap-3 rounded-card border border-border-subtle bg-card px-4 py-3 transition-all hover:bg-card focus:outline-none"
  >
    <div
      className={`rounded-control p-2 shadow ${color || "bg-accent-bg text-accent-fg"} transition-transform duration-300 group-hover:scale-110`}
    >
      <Icon className="h-4 w-4" />
    </div>
    <div className="min-w-0 flex-1">
      <p className="line-clamp-1 text-sm font-semibold tracking-tight text-fg group-hover:text-fg">
        {title}
      </p>
      <p className="line-clamp-1 text-[11px] text-muted/90">{desc}</p>
    </div>
    <FiArrowRight className="h-4 w-4 flex-shrink-0 text-muted transition-transform group-hover:translate-x-0.5 group-hover:text-muted" />
    <span className="pointer-events-none absolute inset-0 rounded-card bg-gradient-to-r from-transparent via-white/30 to-transparent opacity-0 transition-opacity duration-500 group-hover:opacity-100" />
  </Link>
);

const AdminDashboard = () => {
  const { paquetes, loading: paquetesLoading } = useAllPackages();
  const { mayoristas, loading: mayoristasLoading } = useMayoristas();
  // Loading base de los hooks
  const baseLoading = paquetesLoading || mayoristasLoading;
  // Timeout para cortar animación si la carga se prolonga (evita spinner infinito)
  const [loadingTimedOut, setLoadingTimedOut] = useState(false);
  useEffect(() => {
    if (baseLoading) {
      setLoadingTimedOut(false);
      const t = setTimeout(() => setLoadingTimedOut(true), 5000);
      return () => clearTimeout(t);
    } else {
      setLoadingTimedOut(false);
    }
  }, [baseLoading]);
  // Spinner solo mientras: está cargando, no timeout, y aún no hay datos
  const effectiveLoading =
    baseLoading &&
    !loadingTimedOut &&
    paquetes.length === 0 &&
    mayoristas.length === 0;

  const { pkgStats, mayStats, hasFetched } = useAdminDashboardStats({
    paquetes,
    mayoristas,
  });
  const [refreshingVisual, setRefreshingVisual] = useState(false);

  const manualRefresh = () => {
    // fuerza recarga de la página (como antes) pero disparando animación local
    setRefreshingVisual(true);
    window.location.reload();
  };

  // Skeleton component inline
  const SkeletonCard = () => (
    <div className="flex animate-pulse items-center gap-4 rounded-card border border-border-subtle bg-card p-4">
      <div className="h-10 w-10 rounded-control bg-divider" />
      <div className="flex-1 space-y-2">
        <div className="h-2 w-20 rounded-control bg-divider" />
        <div className="h-4 w-12 rounded-control bg-divider" />
      </div>
    </div>
  );

  const cotizacionesSesion = useMemo(() => {
    if (typeof window === "undefined") return 0;
    try {
      const raw = window.localStorage.getItem("cotizador_paquetes");
      if (!raw) return 0;
      const arr = parsearJson(raw);
      return Array.isArray(arr) ? arr.length : 0;
    } catch {
      return 0;
    }
  }, []);

  return (
    <div className="relative min-h-screen bg-card p-3 sm:p-4 lg:p-6">
      <div className="relative mx-auto max-w-7xl space-y-6">
        {/* Header */}
        <div className="rounded-card border border-border-subtle bg-card p-4 sm:p-6">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
            <div className="min-w-0 flex-1 space-y-2">
              <h1 className="text-2xl leading-tight font-extrabold tracking-tight text-accent sm:text-3xl lg:text-4xl">
                Panel Administrativo
              </h1>
              <p className="max-w-2xl text-sm text-muted/90 sm:text-base">
                Gestión central, métricas clave y herramientas de cotización en
                un solo lugar.
              </p>
            </div>
            <div className="flex w-full flex-col items-stretch gap-3 sm:w-auto sm:flex-row sm:items-center">
              <button
                type="button"
                onClick={manualRefresh}
                disabled={effectiveLoading}
                aria-label="Actualizar"
                title="Actualizar"
                className="group focus-ring-custom relative flex items-center justify-center gap-2 rounded-card border border-border-subtle bg-card px-5 py-3 text-sm font-semibold whitespace-nowrap text-fg transition-all hover:bg-card hover:shadow disabled:opacity-50 sm:text-base"
              >
                <FiRefreshCw
                  className={`h-5 w-5 ${effectiveLoading ? "animate-spin" : "transition-transform duration-700 group-hover:rotate-180"}`}
                />
                <span>Actualizar</span>
                <span className="pointer-events-none absolute inset-0 rounded-card bg-gradient-to-r from-transparent via-white/40 to-transparent opacity-0 transition-opacity duration-500 group-hover:opacity-100" />
              </button>
              <Link
                to={ROUTES.adminPackageNew}
                className="group focus-ring-custom relative flex transform items-center justify-center gap-2 rounded-card bg-accent-bg px-6 py-3 text-sm font-semibold whitespace-nowrap text-white transition-all duration-400 ease-out hover:-translate-y-0.5 sm:text-base"
              >
                <FiPlus className="h-5 w-5" />
                <span>Nuevo Paquete</span>
                <span className="absolute inset-0 rounded-card bg-gradient-to-r from-transparent via-white/20 to-transparent opacity-0 transition-opacity duration-500 group-hover:opacity-100" />
              </Link>
            </div>
          </div>
        </div>

        {/* Stat cards */}
        <div
          className={`grid grid-cols-2 gap-4 md:grid-cols-5 ${refreshingVisual ? "stat-refreshing" : ""}`}
        >
          {!hasFetched ? (
            <>
              <SkeletonCard />
              <SkeletonCard />
              <SkeletonCard />
              <SkeletonCard />
              <SkeletonCard />
            </>
          ) : (
            <>
              <StatCard
                icon={FiPackage}
                label="Paquetes"
                value={pkgStats.paquetes ?? 0}
                refreshing={refreshingVisual}
              />
              <StatCard
                icon={FiDownload}
                label="Activos"
                value={pkgStats.activos ?? 0}
                accent="bg-success/10 text-success"
                refreshing={refreshingVisual}
              />
              <StatCard
                icon={FiClipboard}
                label="Inactivos"
                value={pkgStats.inactivos ?? 0}
                accent="bg-destructive/10 text-destructive"
                refreshing={refreshingVisual}
              />
              <StatCard
                icon={FiUsers}
                label="Mayoristas"
                value={mayStats.mayoristas ?? 0}
                accent="bg-accent/10 text-accent"
                refreshing={refreshingVisual}
              />
              <StatCard
                icon={FiLayers}
                label="Cotizaciones"
                value={cotizacionesSesion ?? 0}
                accent="bg-warning/10 text-warning"
                refreshing={refreshingVisual}
              />
            </>
          )}
        </div>

        {/* Barra de acciones rápidas (sticky) */}
        <div className="sticky-actions-bar hide-scrollbar-x overflow-x-auto rounded-card border border-white/40 bg-card px-3 py-2 sm:px-4 sm:py-3">
          <div className="flex min-w-max items-stretch gap-3">
            <QuickLink
              to={ROUTES.adminPackages}
              icon={FiPackage}
              title="Paquetes"
              desc="Listado y gestión"
              color="bg-fg"
            />
            <QuickLink
              to={ROUTES.adminPackageNew}
              icon={FiPlus}
              title="Nuevo Paquete"
              desc="Crear oferta"
              color="bg-accent-bg text-accent-fg"
            />
            <QuickLink
              to={ROUTES.adminWholesalers}
              icon={FiUsers}
              title="Mayoristas"
              desc="Proveedores"
              color="bg-success-bg text-success-fg"
            />
            <QuickLink
              to={ROUTES.adminWholesalerNew}
              icon={FiUserPlus}
              title="Nuevo Mayorista"
              desc="Registrar"
              color="bg-success-bg text-success-fg"
            />
            <QuickLink
              to={ROUTES.adminUsers}
              icon={FiUsers}
              title="Usuarios"
              desc="Cuentas y roles"
              color="bg-accent-bg text-accent-fg"
            />
            <QuickLink
              to={ROUTES.home}
              icon={FiHome}
              title="Página Pública"
              desc="Ver sitio"
              color="bg-fg"
            />
          </div>
        </div>

        {/* Cotizador */}
        <div className="overflow-hidden rounded-card border border-border-subtle bg-card">
          <PackageLookupPanel />
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
