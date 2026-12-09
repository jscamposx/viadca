/**
 * API pública de la feature `package` (regla 1.3).
 *
 * Detalle de paquete y sus hooks de datos.
 * Nada fuera de esta feature debe importar sus internos: si hace falta
 * algo de aquí, se exporta en este archivo.
 */

export { default as PackageViewPage } from "./pages/PackageViewPage";
export { usePackage } from "./hooks/usePackage";
export { useAllPackages } from "./hooks/useAllPackages";
export { usePaginatedPackages } from "./hooks/usePaginatedPackages";
export type { FiltrosDePaquete } from "./hooks/usePaginatedPackages";
export { usePublicPackages } from "./hooks/usePublicPackages";
export { useMisPaquetes } from "./hooks/useMisPaquetes";
export type {
  CamposDeCatalogo,
  DestinoDePaquete,
  DiaDeItinerario,
  HotelDePaquete,
  ImagenDePaquete,
  MayoristaDePaquete,
  PaqueteDeCatalogo,
  PaqueteDetallado,
} from "./packageTypes";
