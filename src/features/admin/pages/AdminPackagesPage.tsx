import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { FiPlus, FiRefreshCw } from "react-icons/fi";
import { usePaginatedPackages } from "@/features/package";
import { useAllMayoristas } from "@/features/admin/hooks/useAllMayoristas";
import { usePaquetesStats } from "@/features/admin/hooks/useAdminStats";
import {
  filtrarPaquetesPorPrecio,
  usePackageFilters,
} from "@/features/admin/hooks/usePackageFilters";
import { usePackageActions } from "@/features/admin/hooks/usePackageActions";
import { usePackageExport } from "@/features/admin/hooks/usePackageExport";
import { usePendingPackageOperation } from "@/features/admin/hooks/usePendingPackageOperation";
import AdminHeaderCard from "@/features/admin/components/AdminHeaderCard";
import ConfirmDialog from "@/features/admin/components/ConfirmDialog";
import PackageCard from "@/features/admin/components/PackageCard";
import PackageEmptyState from "@/features/admin/components/PackageEmptyState";
import PackageExportDialog from "@/features/admin/components/PackageExportDialog";
import PackageFilterPanel from "@/features/admin/components/PackageFilterPanel";
import PackageQuickFilters from "@/features/admin/components/PackageQuickFilters";
import PackageSortMenu from "@/features/admin/components/PackageSortMenu";
import PackageToolbar from "@/features/admin/components/PackageToolbar";
import Pagination from "@/shared/components/ui/Pagination";
import { useUrlPage } from "@/shared/hooks/useUrlState";
import { cn } from "@/shared/utils/cn";
import { ROUTES } from "@/app/routes";
import ErrorScreen from "@/shared/components/ui/ErrorScreen";

const AdminPackagesPage = () => {
  const { mayoristas, loading: mayoristasCargando } = useAllMayoristas();
  const filtros = usePackageFilters({ mayoristas });
  const paginacion = useUrlPage();
  const {
    paquetes,
    setPaquetes,
    loading,
    error,
    page,
    limit,
    totalPages,
    totalItems,
    goToPage,
    refetch,
  } = usePaginatedPackages(1, 6, {
    search: filtros.busquedaDiferida,
    filters: filtros.filtrosDeBackend,
    ...paginacion,
  });
  const { stats, statsLoading } = usePaquetesStats();
  const paquetesVisibles = useMemo(
    () =>
      filtrarPaquetesPorPrecio(paquetes, filtros.precioMin, filtros.precioMax),
    [paquetes, filtros.precioMin, filtros.precioMax],
  );
  const acciones = usePackageActions({ setPaquetes, refetch });
  const exportacion = usePackageExport(paquetes);
  usePendingPackageOperation(refetch);

  // Dos paneles plegables. No van a la URL: no son filtros ni un estado
  // que alguien quiera enlazar, solo si una gaveta esta abierta.
  const [panelAbierto, setPanelAbierto] = useState(false);
  const [menuOrdenAbierto, setMenuOrdenAbierto] = useState(false);

  const cargandoTotales = loading || statsLoading;

  if (error) {
    return (
      <ErrorScreen
        title="Error al cargar los paquetes"
        message={error}
        onRetry={() => void refetch()}
      />
    );
  }

  return (
    <div className="min-h-full bg-window px-2 pt-2 pb-20 sm:px-4 sm:pt-4 lg:px-6 lg:pt-6">
      <div className="mx-auto max-w-7xl">
        <AdminHeaderCard
          title="Gestión de Paquetes"
          loading={cargandoTotales}
          description={
            !cargandoTotales &&
            "Administra todos tus paquetes turísticos en un solo lugar"
          }
          actions={
            <>
              <button
                type="button"
                onClick={acciones.refrescar}
                disabled={acciones.refrescando || loading}
                className={cn(
                  "group relative flex items-center justify-center gap-2 rounded-card border px-4 py-3 text-sm font-semibold whitespace-nowrap transition-all sm:text-base",
                  acciones.refrescando || loading
                    ? "border-border-subtle bg-divider text-muted"
                    : "border-border-subtle bg-card text-fg hover:bg-divider",
                )}
                aria-label="Actualizar lista de paquetes"
                title="Actualizar"
              >
                <FiRefreshCw className="h-4 w-4 transition-transform duration-700 group-hover:rotate-180 sm:h-5 sm:w-5" />
                <span>Actualizar</span>
              </button>
              <Link
                to={ROUTES.adminPackageNew}
                className="group relative flex transform items-center justify-center gap-2 rounded-card bg-accent-bg px-5 py-3 text-sm font-semibold whitespace-nowrap text-white transition-all duration-400 ease-out hover:-translate-y-0.5 sm:text-base"
              >
                <FiPlus className="h-4 w-4 sm:h-5 sm:w-5" />
                <span>Nuevo Paquete</span>
              </Link>
            </>
          }
        />

        <PackageToolbar
          busqueda={filtros.busqueda}
          onBusqueda={filtros.setBusqueda}
          panelAbierto={panelAbierto}
          onAlternarPanel={() => setPanelAbierto((v) => !v)}
          menuOrdenAbierto={menuOrdenAbierto}
          onAlternarMenuOrden={() => setMenuOrdenAbierto((v) => !v)}
          ordenDescendente={filtros.orden.sentido === "DESC"}
          cargando={loading}
          cargandoTotales={cargandoTotales}
          stats={stats}
          paquetes={paquetes}
        >
          {menuOrdenAbierto && (
            <div className="hidden lg:block">
              <PackageSortMenu
                orden={filtros.orden}
                onAlternar={filtros.alternarOrden}
                className="mt-3 rounded-control bg-window p-3 sm:mt-4 sm:rounded-card sm:p-4"
              />
            </div>
          )}

          {panelAbierto && (
            <PackageFilterPanel
              precioMin={filtros.precioMin}
              precioMax={filtros.precioMax}
              onPrecioMin={filtros.setPrecioMin}
              onPrecioMax={filtros.setPrecioMax}
              mayorista={filtros.mayorista}
              onMayorista={filtros.setMayorista}
              mayoristas={mayoristas}
              mayoristasCargando={mayoristasCargando}
              tipoProducto={filtros.tipoProducto}
              onTipoProducto={filtros.setTipoProducto}
              tiposDeProducto={filtros.tiposDeProducto}
              estado={filtros.estado}
              onEstado={filtros.setEstado}
              visibles={paquetesVisibles.length}
              total={Array.isArray(paquetes) ? paquetes.length : 0}
              onLimpiar={filtros.limpiar}
              onCerrar={() => setPanelAbierto(false)}
            />
          )}
        </PackageToolbar>

        <PackageQuickFilters
          orden={filtros.orden}
          onAlternarOrden={filtros.alternarOrden}
          busqueda={filtros.busqueda}
          estado={filtros.estado}
          onEstado={filtros.setEstado}
          mayorista={filtros.mayorista}
          onMayorista={filtros.setMayorista}
          mayoristas={mayoristas}
          tipoProducto={filtros.tipoProducto}
          onTipoProducto={filtros.setTipoProducto}
          soloFavoritos={filtros.soloFavoritos}
          onSoloFavoritos={filtros.setSoloFavoritos}
          precioMin={filtros.precioMin}
          precioMax={filtros.precioMax}
          onLimpiar={filtros.limpiar}
          onAbrirPanel={() => setPanelAbierto(true)}
        />

        {loading ? null : paquetesVisibles.length > 0 ? (
          <div className="grid grid-cols-[repeat(auto-fill,minmax(min(100%,330px),1fr))] items-stretch gap-4 [contain-intrinsic-size:600px_900px] [content-visibility:auto] sm:gap-6">
            {paquetesVisibles.map((paquete) => (
              <PackageCard
                key={paquete.id}
                paquete={paquete}
                favoritoCargando={
                  !!acciones.favoritoCargando[String(paquete.id)]
                }
                onAlternarFavorito={acciones.alternarFavorito}
                onExportar={exportacion.abrir}
                onEliminar={acciones.pedirBorrado}
              />
            ))}
          </div>
        ) : (
          <PackageEmptyState
            busqueda={filtros.busqueda}
            mayorista={filtros.mayorista}
            mayoristas={mayoristas}
            estado={filtros.estado}
            tipoProducto={filtros.tipoProducto}
            precioMin={filtros.precioMin}
            precioMax={filtros.precioMax}
            soloFavoritos={filtros.soloFavoritos}
            hayMasPaginas={totalPages > 1}
            onLimpiar={filtros.limpiar}
          />
        )}

        <Pagination
          currentPage={page}
          totalPages={totalPages}
          totalItems={totalItems}
          itemsPerPage={limit}
          onPageChange={goToPage}
        />
      </div>

      <ConfirmDialog
        isOpen={acciones.borrado.abierto}
        onClose={acciones.cancelarBorrado}
        onConfirm={acciones.confirmarBorrado}
        title="Mover a papelera"
        message="¿Estás seguro de que quieres mover este paquete a la papelera? Podrás restaurarlo desde la sección de papelera."
        itemName={acciones.borrado.titulo}
        confirmText="Mover a papelera"
        cancelText="Cancelar"
        type="warning"
      />

      <PackageExportDialog
        abierto={exportacion.dialogo.abierto}
        titulo={exportacion.dialogo.titulo}
        onCerrar={exportacion.cerrar}
        onExportar={exportacion.exportar}
      />
    </div>
  );
};

export default AdminPackagesPage;
