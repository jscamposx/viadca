import { Link } from "react-router-dom";
import { useAdminDashboardStats } from "@/features/admin/hooks/useAdminStats";
import { memo, useEffect, useState, useMemo, useRef } from "react";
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
import { cn } from "@/shared/utils/cn";
import { parsearJson } from "@/shared/utils/jsonSeguro";
import { usePrefersReducedMotion } from "@/shared/hooks/usePrefersReducedMotion";

const STAT_SKELETON_KEYS = ["s1", "s2", "s3", "s4", "s5"] as const;

const AnimatedNumber = ({
  value,
  duration = 400,
}: {
  value: number;
  duration?: number;
}) => {
  const reducedMotion = usePrefersReducedMotion();
  const [display, setDisplay] = useState(value);
  const startRef = useRef<number | null>(null);
  const valueRef = useRef(value);
  const displayRef = useRef(display);

  useEffect(() => {
    if (valueRef.current === value && !reducedMotion) return;
    const from = displayRef.current;
    const to = value;
    valueRef.current = to;

    if (reducedMotion) {
      displayRef.current = to;
      setDisplay(to);
      return;
    }

    startRef.current = null;
    let frame = 0;
    const step = (ts: number) => {
      startRef.current ??= ts;
      const progress = Math.min(1, (ts - startRef.current) / duration);
      const eased = 1 - Math.pow(1 - progress, 3); // easeOutCubic
      const current = Math.round(from + (to - from) * eased);
      if (current !== displayRef.current) {
        displayRef.current = current;
        setDisplay(current);
      }
      if (progress < 1) frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [value, duration, reducedMotion]);
  return <>{display}</>;
};

const StatCard = memo(
  ({
    icon: Icon,
    label,
    value,
    accent,
    animate = true,
  }: {
    icon: ComponentType<{ className?: string }>;
    label: string;
    value: number;
    accent?: string;
    animate?: boolean;
  }) => (
    <div className="group relative flex min-w-0 items-center gap-3 overflow-hidden rounded-card border border-border-subtle bg-card p-3 transition-transform duration-200 ease-out hover:-translate-y-0.5 sm:gap-4 sm:p-4">
      <div
        className={cn(
          "shrink-0 rounded-control p-2.5 transition-transform duration-200 group-hover:scale-105",
          accent || "bg-accent/10 text-accent",
        )}
      >
        <Icon className="h-5 w-5" />
      </div>
      <div className="min-w-0 flex-1">
        <p className="truncate text-[10px] font-semibold tracking-wider text-muted/80 uppercase">
          {label}
        </p>
        <p className="mt-0.5 truncate text-xl font-bold text-fg/90 tabular-nums">
          {animate ? <AnimatedNumber value={value} /> : value}
        </p>
      </div>
    </div>
  ),
);

const StatCardSkeleton = () => (
  <div
    aria-hidden="true"
    className="flex items-center gap-4 rounded-card border border-border-subtle bg-card p-4"
  >
    <div className="h-10 w-10 shrink-0 animate-pulse rounded-control bg-divider" />
    <div className="min-w-0 flex-1 space-y-2">
      <div className="h-2.5 w-16 animate-pulse rounded bg-divider" />
      <div className="h-6 w-12 animate-pulse rounded bg-divider" />
    </div>
  </div>
);

const QuickLink = memo(
  ({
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
      className="group focus-ring-custom relative flex items-center gap-3 rounded-card border border-border-subtle bg-card px-4 py-3 transition-[transform,background-color,border-color] duration-200 ease-out hover:-translate-y-0.5 hover:border-accent/30 hover:bg-divider/40 focus:outline-none"
    >
      <div
        className={cn(
          "shrink-0 rounded-control p-2 transition-transform duration-200 group-hover:scale-105",
          color || "bg-accent-bg text-accent-fg",
        )}
      >
        <Icon className="h-4 w-4" />
      </div>
      <div className="min-w-0 flex-1">
        <p className="line-clamp-1 text-sm font-semibold tracking-tight text-fg group-hover:text-fg">
          {title}
        </p>
        <p className="line-clamp-1 text-[11px] text-muted/90">{desc}</p>
      </div>
      <FiArrowRight className="h-4 w-4 flex-shrink-0 text-muted transition-transform duration-200 group-hover:translate-x-0.5 group-hover:text-fg" />
    </Link>
  ),
);

const AdminDashboard = () => {
  const { pkgStats, mayStats, hasFetched, isFetching, refetch } =
    useAdminDashboardStats();

  const manualRefresh = () => {
    void refetch();
  };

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
    <div className="relative min-h-full bg-window p-3 sm:p-4 lg:p-6">
      <div className="relative mx-auto max-w-7xl space-y-6">
        {/* Header */}
        <div className="rounded-card border border-border-subtle bg-card p-4 sm:p-6">
          <div className="flex flex-col gap-5 xl:flex-row xl:items-center xl:justify-between">
            <div className="min-w-0 flex-1 space-y-2">
              <h1 className="text-2xl leading-tight font-extrabold tracking-tight text-accent sm:text-3xl lg:text-4xl">
                Panel Administrativo
              </h1>
              <p className="max-w-2xl text-sm text-muted/90 sm:text-base">
                Gestión central, métricas clave y herramientas de cotización en
                un solo lugar.
              </p>
            </div>
            <div className="flex w-full flex-col flex-wrap items-stretch gap-3 sm:w-auto sm:flex-row sm:items-center">
              <button
                type="button"
                onClick={manualRefresh}
                disabled={isFetching}
                aria-label="Actualizar"
                title="Actualizar"
                className="group focus-ring-custom relative flex items-center justify-center gap-2 rounded-card border border-border-subtle bg-card px-5 py-3 text-sm font-semibold whitespace-nowrap text-fg transition-colors duration-200 hover:bg-divider/40 disabled:opacity-50 sm:text-base"
              >
                <FiRefreshCw
                  className={cn(
                    "h-5 w-5 shrink-0",
                    isFetching
                      ? "animate-spin"
                      : "transition-transform duration-300 group-hover:rotate-180",
                  )}
                />
                <span>Actualizar</span>
              </button>
              <Link
                to={ROUTES.adminPackageNew}
                className="group focus-ring-custom relative flex items-center justify-center gap-2 rounded-card bg-accent-bg px-6 py-3 text-sm font-semibold whitespace-nowrap text-white transition-[transform,background-color] duration-200 ease-out hover:-translate-y-0.5 hover:bg-accent-bg-hover active:translate-y-0 sm:text-base"
              >
                <FiPlus className="h-5 w-5 shrink-0" />
                <span>Nuevo Paquete</span>
              </Link>
            </div>
          </div>
        </div>

        {/* Stat cards */}
        <div
          aria-busy={!hasFetched}
          className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,175px),1fr))] gap-3 sm:gap-4"
        >
          {!hasFetched ? (
            STAT_SKELETON_KEYS.map((key) => <StatCardSkeleton key={key} />)
          ) : (
            <>
              <StatCard
                icon={FiPackage}
                label="Paquetes"
                value={pkgStats.paquetes ?? 0}
              />
              <StatCard
                icon={FiDownload}
                label="Activos"
                value={pkgStats.activos ?? 0}
                accent="bg-success/10 text-success"
              />
              <StatCard
                icon={FiClipboard}
                label="Inactivos"
                value={pkgStats.inactivos ?? 0}
                accent="bg-destructive/10 text-destructive"
              />
              <StatCard
                icon={FiUsers}
                label="Mayoristas"
                value={mayStats.mayoristas ?? 0}
                accent="bg-accent/10 text-accent"
              />
              <StatCard
                icon={FiLayers}
                label="Cotizaciones"
                value={cotizacionesSesion ?? 0}
                accent="bg-warning/10 text-warning"
              />
            </>
          )}
        </div>

        {/* Barra de acciones rápidas (sticky) */}
        <div className="sticky top-16 z-20 scrollbar-thin overflow-x-auto rounded-card border border-border-subtle bg-view px-3 py-2 sm:px-4 sm:py-3 lg:top-2">
          <div className="flex min-w-max items-stretch gap-3">
            <QuickLink
              to={ROUTES.adminPackages}
              icon={FiPackage}
              title="Paquetes"
              desc="Listado y gestión"
              color="bg-fg text-window"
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
              color="bg-fg text-window"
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
