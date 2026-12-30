import { Link } from "react-router-dom";
import { useSEO } from "@/shared/hooks/useSEO";
import { buttonVariants } from "@/shared/components/ui";
import { cn } from "@/shared/utils/cn";
import BackLink from "./layout/BackLink";
import { ROUTES } from "./routes";

/**
 * Catch-all. Importa: nginx devuelve 200 para cualquier URL desconocida de la
 * SPA, así que un soft-404 se indexaría igual. El `noindex` del meta robots es
 * lo único que lo evita.
 */
const NotFoundPage = () => {
  useSEO({
    title: "Página no encontrada | Viadca Viajes",
    description: "La página que buscas no existe o cambió de dirección.",
    noindex: true,
  });

  return (
    <main
      id="main-content"
      className="flex min-h-dvh flex-col items-center justify-center bg-window px-6 text-center"
    >
      <p className="mb-3 font-mono text-sm text-muted">404</p>
      <h1 className="mb-4 text-3xl font-semibold tracking-tight text-fg sm:text-4xl">
        Esta página no existe
      </h1>
      <p className="mb-8 max-w-md leading-relaxed text-muted">
        Puede que el enlace esté roto o que el paquete que buscabas ya no esté
        disponible.
      </p>
      <div className="flex flex-col gap-3 sm:flex-row">
        <Link
          to={ROUTES.home}
          className={buttonVariants({ variant: "suggested" })}
        >
          Ir al inicio
        </Link>
        <Link to={ROUTES.packages} className={cn(buttonVariants())}>
          Ver paquetes
        </Link>
      </div>
      <div className="mt-6 empty:hidden">
        <BackLink />
      </div>
    </main>
  );
};

export default NotFoundPage;
