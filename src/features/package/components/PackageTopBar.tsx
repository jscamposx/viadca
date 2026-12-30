import { FiHeart, FiMapPin, FiShare2 } from "react-icons/fi";

import BackLink from "@/app/layout/BackLink";
import { ROUTES } from "@/app/routes";
import type { PaqueteDetallado } from "@/features/package/packageTypes";
import { useScrolledPast } from "@/shared/hooks/useWindowScroll";
import { cn } from "@/shared/utils/cn";

/**
 * La barra fija de la ficha: volver, destino, favorito y compartir.
 *
 * Va aparte porque su aspecto depende del scroll: así, al cambiar, se vuelve a
 * calcular la barra y no la ficha entera.
 */
const PackageTopBar = ({
  paquete,
  isLiked,
  onFavorito,
  onCompartir,
}: {
  paquete: PaqueteDetallado;
  isLiked: boolean;
  onFavorito: () => void;
  onCompartir: () => void;
}) => {
  const bajada = useScrolledPast(100);
  const destinos = paquete.destinos ?? [];
  const destino =
    destinos.length > 1
      ? `${destinos.length} destinos`
      : destinos[0]
        ? destinos[0].ciudad || destinos[0].destino
        : "Destino";

  return (
    <div
      className={cn(
        "fixed top-0 right-0 left-0 z-50 transition-all duration-500",
        bajada
          ? "border-b border-white/20 bg-view/80 backdrop-blur-xl"
          : "bg-transparent",
      )}
    >
      <div className="container mx-auto px-4 py-4">
        <div className="flex items-center justify-between">
          <BackLink
            respaldo={ROUTES.packages}
            className={cn(
              "min-h-[44px] rounded-card px-4 py-2 transition-all duration-300",
              bajada
                ? "bg-divider/80 text-fg hover:bg-divider/80"
                : "bg-view/90 text-fg hover:bg-view",
            )}
            textoClassName="sr-only font-medium sm:not-sr-only"
          />

          <div className="flex items-center gap-3">
            <div
              className={cn(
                "flex min-h-[44px] items-center gap-2 rounded-card px-3 py-2 text-fg transition-all duration-300 hover:scale-105",
                bajada ? "bg-divider/80" : "bg-view/90",
              )}
              aria-label="Destino del paquete"
            >
              <FiMapPin aria-hidden="true" className="h-5 w-5 text-muted" />
              <span className="max-w-[10rem] truncate sm:max-w-[16rem]">
                {destino}
              </span>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onFavorito}
                className={cn(
                  "group flex min-h-[44px] min-w-[44px] items-center justify-center rounded-card p-3 transition-all duration-300",
                  isLiked
                    ? "scale-110 bg-destructive/10 text-destructive"
                    : "text-muted hover:bg-destructive/10 hover:text-destructive",
                  !isLiked && (bajada ? "bg-divider/80" : "bg-view/90"),
                )}
                aria-label={
                  isLiked ? "Quitar de favoritos" : "Agregar a favoritos"
                }
                aria-pressed={isLiked}
              >
                <FiHeart
                  className={cn(
                    "h-5 w-5 transition-all duration-300",
                    isLiked
                      ? "scale-110 fill-current"
                      : "md:group-hover:scale-110",
                  )}
                  aria-hidden="true"
                />
              </button>

              <button
                type="button"
                onClick={onCompartir}
                className={cn(
                  "group flex min-h-[44px] min-w-[44px] items-center justify-center rounded-card p-3 text-muted transition-all duration-300 hover:bg-accent/10 hover:text-accent",
                  bajada ? "bg-divider/80" : "bg-view/90",
                )}
                aria-label="Compartir paquete"
              >
                <FiShare2
                  className="h-5 w-5 transition-transform duration-300 md:group-hover:scale-110"
                  aria-hidden="true"
                />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PackageTopBar;
