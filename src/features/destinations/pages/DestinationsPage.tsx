import { useState } from "react";
import Footer from "@/app/layout/Footer";
import UnifiedNav from "@/app/layout/UnifiedNav";
import { ROUTES } from "@/app/routes";
import { usePageSeo } from "@/app/usePageSeo";
import Button from "@/shared/components/ui/Button";
import ErrorState from "@/shared/components/ui/ErrorState";
import { useContactInfo } from "@/shared/hooks/useContactInfo";
import CatalogEmptyState from "../components/CatalogEmptyState";
import CatalogResultsHeader from "../components/CatalogResultsHeader";
import CatalogToolbar from "../components/CatalogToolbar";
import DestinationsHero from "../components/DestinationsHero";
import FiltersPanel from "../components/FiltersPanel";
import PackageCarousel from "../components/PackageCarousel";
import PackageResultsGrid from "../components/PackageResultsGrid";
import ScrollTopButton from "../components/ScrollTopButton";
import { usePackageCatalog } from "../hooks/usePackageCatalog";

const DestinationsPage = () => {
  usePageSeo(ROUTES.packages);
  const catalogo = usePackageCatalog();
  const { contactInfo, loading: contactLoading } = useContactInfo();
  // Estado de interfaz, no de la vista: no va a la URL.
  const [filtrosAbiertos, setFiltrosAbiertos] = useState(false);

  const { destacados, resultados } = catalogo;
  const filas = [
    { id: "favoritos", titulo: "Favoritos", items: destacados.favoritos },
    { id: "ofertas", titulo: "Ofertas", items: destacados.ofertas },
  ].filter((fila) => fila.items.length > 0);

  return (
    <>
      <UnifiedNav transparentOnTop showScrollProgress />

      <FiltersPanel
        open={filtrosAbiertos}
        onOpenChange={setFiltrosAbiertos}
        onApply={catalogo.setFiltros}
        filtros={catalogo.filtros}
        opciones={catalogo.opciones}
      />

      <main id="main-content" className="flex min-h-dvh flex-col bg-window">
        <DestinationsHero />

        <CatalogToolbar
          busqueda={catalogo.busqueda}
          onBusqueda={catalogo.setBusqueda}
          categoria={catalogo.categoria}
          onCategoria={catalogo.setCategoria}
          cuentas={catalogo.cuentas}
          orden={catalogo.orden}
          onOrden={catalogo.setOrden}
          numeroDeFiltros={catalogo.numeroDeFiltros}
          onAbrirFiltros={() => setFiltrosAbiertos(true)}
        />

        <div className="mx-auto min-h-[50dvh] w-full max-w-7xl flex-1 space-y-12 px-4 py-8 sm:px-6 lg:px-8">
          {catalogo.error && (
            <div className="space-y-4 text-center">
              <ErrorState message={catalogo.error} />
              <Button onClick={() => void catalogo.refetch()}>
                Reintentar
              </Button>
            </div>
          )}

          {!catalogo.loading && !catalogo.error && (
            <>
              {filas.map((fila) => (
                <section key={fila.id} aria-labelledby={fila.id}>
                  <h2
                    id={fila.id}
                    className="mb-5 text-xl font-bold text-fg sm:text-2xl"
                  >
                    {fila.titulo}
                  </h2>
                  <PackageCarousel items={fila.items} etiqueta={fila.titulo} />
                </section>
              ))}

              <section aria-labelledby="todos">
                <CatalogResultsHeader
                  total={resultados.length}
                  titulo={
                    catalogo.acotado ? "Resultados" : "Todos los paquetes"
                  }
                  busqueda={catalogo.busqueda}
                  onBusqueda={catalogo.setBusqueda}
                  categoria={catalogo.categoria}
                  onCategoria={catalogo.setCategoria}
                  filtros={catalogo.filtros}
                  onFiltros={catalogo.setFiltros}
                  onLimpiarTodo={catalogo.limpiarTodo}
                  preciosSeparados={catalogo.preciosSeparados}
                />
                {resultados.length > 0 ? (
                  <PackageResultsGrid
                    resultados={resultados}
                    atenuada={catalogo.actualizando}
                  />
                ) : (
                  <CatalogEmptyState
                    hayCatalogo={catalogo.total > 0}
                    onLimpiar={catalogo.limpiarTodo}
                    contacto={contactInfo}
                  />
                )}
              </section>
            </>
          )}
        </div>

        <Footer contactInfo={contactInfo} contactLoading={contactLoading} />
        <ScrollTopButton />
      </main>
    </>
  );
};

export default DestinationsPage;
