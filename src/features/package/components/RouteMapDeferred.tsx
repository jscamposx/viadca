import { useCallback, useEffect, useState } from "react";

import type { PaqueteDetallado } from "@/features/package/packageTypes";
import { conexionLenta } from "@/shared/utils/conexionLenta";
import { conPrecarga } from "@/shared/utils/conPrecarga";
import { enRatoLibre } from "@/shared/utils/enRatoLibre";

const { Componente: RouteMap, precargar: pedirMapa } = conPrecarga(
  () => import("@/features/package/components/RouteMap"),
);

/**
 * El mapa de la ruta, que se monta solo cuando su hueco se acerca al viewport.
 *
 * Su código se pide antes, en un rato libre: poner Leaflet en marcha cuesta casi
 * tanto como crear el mapa, y así las dos cosas no caen juntas en plena bajada.
 *
 * Se monta cuando su código ha llegado, no antes: con un corte de red al abrir la
 * ficha, o con otra versión ya publicada, la tumbaba entera al bajar hasta aquí.
 */
const RouteMapDeferred = ({ paquete }: { paquete: PaqueteDetallado }) => {
  const [estado, setEstado] = useState<"espera" | "listo" | "fallo">("espera");

  useEffect(() => {
    if (conexionLenta()) return;
    return enRatoLibre(() => void pedirMapa());
  }, []);

  const ref = useCallback((node: HTMLDivElement | null) => {
    if (!node) return;
    const montar = () =>
      void pedirMapa().then((llego) => setEstado(llego ? "listo" : "fallo"));
    if (typeof IntersectionObserver === "undefined") {
      montar();
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) montar();
      },
      { rootMargin: "300px 0px" },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  if (estado === "listo") return <RouteMap paquete={paquete} />;

  if (estado === "fallo") {
    return (
      <p className="flex h-full items-center justify-center p-6 text-center text-sm text-muted">
        No se pudo cargar el mapa. Prueba a recargar la página.
      </p>
    );
  }

  return <div ref={ref} className="h-full w-full" aria-hidden="true" />;
};

export default RouteMapDeferred;
