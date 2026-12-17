/**
 * API pública de la feature `package` (regla 1.3).
 *
 * Hooks de datos y tipos del dominio de paquetes. La página `PackageViewPage`
 * se importa directo desde `./features/package/pages/PackageViewPage` en el
 * router para no arrastrar mapas ni carrusel a los consumidores de hooks.
 */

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
