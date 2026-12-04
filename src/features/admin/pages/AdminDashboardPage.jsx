import { Link } from "react-router-dom";
import { useAllPackages } from "../../package/hooks/useAllPackages";
import { useMayoristas } from "../hooks/useMayoristas";
import { useEffect, useState, useMemo, useRef } from "react";
import api from "../../../api";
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
import PackageLookupPanel from "../components/PackageLookupPanel";
import { ROUTES } from "../../../app/routes";

const AnimatedNumber = ({ value, duration = 600 }) => {
  const [display, setDisplay] = useState(value);
  const startRef = useRef(null);
  const fromRef = useRef(value);
  const valueRef = useRef(value);
  useEffect(() => {
    if (valueRef.current === value) return; // no cambio
    const from = display;
    const to = value;
    fromRef.current = from;
    valueRef.current = to;
    startRef.current = null;
    let frame;
    const step = (ts) => {
      if (!startRef.current) startRef.current = ts;
      const progress = Math.min(1, (ts - startRef.current) / duration);
      const eased = 1 - Math.pow(1 - progress, 3); // easeOutCubic
      const current = Math.round(from + (to - from) * eased);
      setDisplay(current);
      if (progress < 1) frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [value]);
  return <>{display}</>;
};

const StatCard = ({
  icon: Icon,
  label,
  value,
  accent,
  refreshing,
  animate = true,
}) => (
  <div
    className={`group inner-glow stat-refresh-shimmer relative flex items-center gap-4 rounded-xl border border-white/60 bg-white/70 p-4 shadow-sm backdrop-blur-md transition-all duration-500 hover:-translate-y-0.5 hover:shadow-lg ${refreshing ? "stat-refreshing" : ""}`}
  >
    <div
      className={`rounded-lg p-2.5 shadow-sm ${accent || "bg-blue-50 text-blue-600"} transition-transform duration-300 group-hover:scale-110`}
    >
      <Icon className="h-5 w-5" />
    </div>
    <div className="min-w-0 flex-1">
      <p className="line-clamp-1 text-[10px] font-semibold tracking-[0.15em] text-gray-500/80 uppercase">
        {label}
      </p>
      <p className="mt-0.5 text-xl font-bold text-gray-900/90 tabular-nums">
        {animate ? <AnimatedNumber value={value} /> : value}
      </p>
    </div>
    <div className="pointer-events-none absolute inset-0 rounded-xl bg-gradient-to-r from-transparent via-white/25 to-transparent opacity-0 mix-blend-overlay transition-opacity duration-500 group-hover:opacity-100" />
  </div>
);

const QuickLink = ({ to, icon: Icon, title, desc, color }) => (
  <Link
    to={to}
    className="group focus-ring-custom relative flex items-center gap-3 rounded-xl border border-white/40 bg-white/60 px-4 py-3 shadow-sm backdrop-blur-md transition-all hover:bg-white/80 hover:shadow-lg focus:outline-none"
  >
    <div
      className={`rounded-md p-2 text-white shadow ${color || "bg-blue-600"} transition-transform duration-300 group-hover:scale-110`}
    >
      <Icon className="h-4 w-4" />
    </div>
    <div className="min-w-0 flex-1">
      <p className="line-clamp-1 text-sm font-semibold tracking-tight text-gray-800 group-hover:text-gray-900">
        {title}
      </p>
      <p className="line-clamp-1 text-[11px] text-gray-600/90">{desc}</p>
    </div>
    <FiArrowRight className="h-4 w-4 flex-shrink-0 text-gray-400 transition-transform group-hover:translate-x-0.5 group-hover:text-gray-500" />
    <span className="pointer-events-none absolute inset-0 rounded-xl bg-gradient-to-r from-transparent via-white/30 to-transparent opacity-0 transition-opacity duration-500 group-hover:opacity-100" />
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

  const [pkgStats, setPkgStats] = useState({
    total: null,
    paquetes: null,
    activos: null,
    inactivos: null,
  });
  const [mayStats, setMayStats] = useState({
    total: null,
    mayoristas: null,
    activos: null,
    inactivos: null,
  });
  const [statsLoading, setStatsLoading] = useState(true);
  const [hasFetched, setHasFetched] = useState(false); // evita mostrar ceros antes del primer fetch real
  const [refreshingVisual, setRefreshingVisual] = useState(false);
  const refreshTimeoutRef = useRef(null);

  // Caché simple en módulo (sobrevive montajes mientras se mantenga la sesión SPA)
  const statsCacheRef = useRef({ paquetes: null, mayoristas: null, ts: 0 });
  const fetchedOnceRef = useRef(false); // evita doble invocación StrictMode
  const lastLengthsRef = useRef({ paquetes: 0, mayoristas: 0 });

  useEffect(() => {
    let aborted = false;
    const loadStats = async (visual = false) => {
      const cache = statsCacheRef.current;
      const sameLengths =
        (paquetes?.length || 0) === lastLengthsRef.current.paquetes &&
        (mayoristas?.length || 0) === lastLengthsRef.current.mayoristas;
      const fresh = Date.now() - cache.ts < 30000; // 30s
      if (cache.paquetes && cache.mayoristas && fresh && sameLengths) {
        setPkgStats(cache.paquetes);
        setMayStats(cache.mayoristas);
        setStatsLoading(false);
        setHasFetched(true);
        return;
      }

      setStatsLoading(true);
      if (visual) {
        setRefreshingVisual(true);
        if (refreshTimeoutRef.current) clearTimeout(refreshTimeoutRef.current);
        refreshTimeoutRef.current = setTimeout(
          () => setRefreshingVisual(false),
          1800,
        );
      }

      try {
        const [pResp, mResp] = await Promise.allSettled([
          api.packages?.getPaquetesStatsOverview?.(),
          api.mayoristas?.getMayoristasStatsOverview?.(),
        ]);

        if (!aborted) {
          let pkg, may;
          if (pResp.status === "fulfilled") {
            const d = pResp.value?.data ?? pResp.value;
            pkg = {
              total: d?.total ?? d?.paquetes ?? 0,
              paquetes: d?.paquetes ?? d?.total ?? 0,
              activos: d?.activos ?? 0,
              inactivos: d?.inactivos ?? 0,
            };
          } else {
            pkg = {
              total: paquetes?.length || 0,
              paquetes: paquetes?.length || 0,
              activos: Array.isArray(paquetes)
                ? paquetes.filter((p) => p.activo).length
                : 0,
              inactivos: 0,
            };
          }
          if (mResp.status === "fulfilled") {
            const d = mResp.value?.data ?? mResp.value;
            may = {
              total: d?.total ?? d?.mayoristas ?? 0,
              mayoristas: d?.mayoristas ?? d?.total ?? 0,
              activos: d?.activos ?? 0,
              inactivos: d?.inactivos ?? 0,
            };
          } else {
            may = {
              total: mayoristas?.length || 0,
              mayoristas: mayoristas?.length || 0,
              activos: 0,
              inactivos: 0,
            };
          }
          setPkgStats(pkg);
          setMayStats(may);
          statsCacheRef.current = {
            paquetes: pkg,
            mayoristas: may,
            ts: Date.now(),
          };
          lastLengthsRef.current = {
            paquetes: paquetes.length || 0,
            mayoristas: mayoristas.length || 0,
          };
          setHasFetched(true);
        }
      } catch (e) {
        if (import.meta.env.DEV)
          console.warn("Error cargando stats dashboard", e);
      } finally {
        // Siempre liberamos loading aunque se haya abortado la primera ejecución (caso StrictMode)
        setStatsLoading(false);
      }
    };

    const needFirstFetch = !fetchedOnceRef.current;
    const cacheEmpty =
      !statsCacheRef.current.paquetes || !statsCacheRef.current.mayoristas;
    const lengthChanged =
      (paquetes?.length || 0) !== lastLengthsRef.current.paquetes ||
      (mayoristas?.length || 0) !== lastLengthsRef.current.mayoristas;

    if (needFirstFetch || cacheEmpty || lengthChanged) {
      fetchedOnceRef.current = true;
      loadStats();
    }
    return () => {
      aborted = true;
    };
  }, [paquetes?.length, mayoristas?.length]);

  const manualRefresh = () => {
    // fuerza recarga de la página (como antes) pero disparando animación local
    setRefreshingVisual(true);
    window.location.reload();
  };

  // Skeleton component inline
  const SkeletonCard = () => (
    <div className="flex animate-pulse items-center gap-4 rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
      <div className="h-10 w-10 rounded-lg bg-gray-200" />
      <div className="flex-1 space-y-2">
        <div className="h-2 w-20 rounded bg-gray-200" />
        <div className="h-4 w-12 rounded bg-gray-300" />
      </div>
    </div>
  );

  const cotizacionesSesion = useMemo(() => {
    if (typeof window === "undefined") return 0;
    try {
      const raw = window.localStorage.getItem("cotizador_paquetes");
      if (!raw) return 0;
      const arr = JSON.parse(raw);
      return Array.isArray(arr) ? arr.length : 0;
    } catch {
      return 0;
    }
  }, []);

  return (
    <div className="relative min-h-screen bg-white p-3 sm:p-4 lg:p-6">
      <div className="relative mx-auto max-w-7xl space-y-6">
        {/* Header */}
        <div className="glass-panel glass-border-gradient rounded-2xl p-4 shadow-lg sm:p-6">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
            <div className="min-w-0 flex-1 space-y-2">
              <h1 className="text-2xl leading-tight font-extrabold tracking-tight text-indigo-700 sm:text-3xl lg:text-4xl">
                Panel Administrativo
              </h1>
              <p className="max-w-2xl text-sm text-gray-600/90 sm:text-base">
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
                className="group focus-ring-custom relative flex items-center justify-center gap-2 rounded-xl border border-white/60 bg-white/70 px-5 py-3 text-sm font-semibold whitespace-nowrap text-gray-700 shadow-sm transition-all hover:bg-white/90 hover:shadow disabled:opacity-50 sm:text-base"
              >
                <FiRefreshCw
                  className={`h-5 w-5 ${effectiveLoading ? "animate-spin" : "transition-transform duration-700 group-hover:rotate-180"}`}
                />
                <span>Actualizar</span>
                <span className="pointer-events-none absolute inset-0 rounded-xl bg-gradient-to-r from-transparent via-white/40 to-transparent opacity-0 transition-opacity duration-500 group-hover:opacity-100" />
              </button>
              <Link
                to={ROUTES.adminPackageNew}
                className="group focus-ring-custom relative flex transform items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-700 px-6 py-3 text-sm font-semibold whitespace-nowrap text-white shadow-lg transition-all duration-400 ease-out hover:-translate-y-0.5 hover:from-blue-600 hover:via-indigo-500 hover:to-purple-600 hover:shadow-xl sm:text-base"
              >
                <FiPlus className="h-5 w-5" />
                <span>Nuevo Paquete</span>
                <span className="absolute inset-0 rounded-xl bg-gradient-to-r from-transparent via-white/20 to-transparent opacity-0 transition-opacity duration-500 group-hover:opacity-100" />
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
                accent="bg-emerald-50 text-emerald-600"
                refreshing={refreshingVisual}
              />
              <StatCard
                icon={FiClipboard}
                label="Inactivos"
                value={pkgStats.inactivos ?? 0}
                accent="bg-rose-50 text-rose-600"
                refreshing={refreshingVisual}
              />
              <StatCard
                icon={FiUsers}
                label="Mayoristas"
                value={mayStats.mayoristas ?? 0}
                accent="bg-indigo-50 text-indigo-600"
                refreshing={refreshingVisual}
              />
              <StatCard
                icon={FiLayers}
                label="Cotizaciones"
                value={cotizacionesSesion ?? 0}
                accent="bg-amber-50 text-amber-600"
                refreshing={refreshingVisual}
              />
            </>
          )}
        </div>

        {/* Barra de acciones rápidas (sticky) */}
        <div className="sticky-actions-bar glass-panel hide-scrollbar-x overflow-x-auto rounded-xl border border-white/40 px-3 py-2 shadow-md sm:px-4 sm:py-3">
          <div className="flex min-w-max items-stretch gap-3">
            <QuickLink
              to={ROUTES.adminPackages}
              icon={FiPackage}
              title="Paquetes"
              desc="Listado y gestión"
              color="bg-gray-800"
            />
            <QuickLink
              to={ROUTES.adminPackageNew}
              icon={FiPlus}
              title="Nuevo Paquete"
              desc="Crear oferta"
              color="bg-blue-600"
            />
            <QuickLink
              to={ROUTES.adminWholesalers}
              icon={FiUsers}
              title="Mayoristas"
              desc="Proveedores"
              color="bg-green-600"
            />
            <QuickLink
              to={ROUTES.adminWholesalerNew}
              icon={FiUserPlus}
              title="Nuevo Mayorista"
              desc="Registrar"
              color="bg-emerald-600"
            />
            <QuickLink
              to={ROUTES.adminUsers}
              icon={FiUsers}
              title="Usuarios"
              desc="Cuentas y roles"
              color="bg-indigo-600"
            />
            <QuickLink
              to={ROUTES.home}
              icon={FiHome}
              title="Página Pública"
              desc="Ver sitio"
              color="bg-slate-600"
            />
          </div>
        </div>

        {/* Cotizador */}
        <div className="glass-panel glass-border-gradient overflow-hidden rounded-2xl shadow-lg">
          <PackageLookupPanel />
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
