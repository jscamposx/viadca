import { FiExternalLink, FiMapPin } from "react-icons/fi";
import { buttonVariants } from "@/shared/components/ui";
import { cn } from "@/shared/utils/cn";

const ContactMap = ({
  direccion,
  mapaUrl,
  googleMapsUrl,
}: {
  direccion: string;
  mapaUrl: string;
  googleMapsUrl: string;
}) => (
  <section aria-labelledby="ubicacion-titulo" className="flex h-full flex-col">
    <div className="mb-3 flex items-center gap-2">
      <FiMapPin className="h-4 w-4 text-muted" aria-hidden="true" />
      <h2 id="ubicacion-titulo" className="text-sm font-semibold text-fg">
        Nuestra ubicación
      </h2>
    </div>

    <div className="flex flex-1 flex-col overflow-hidden rounded-card border border-border-subtle bg-card">
      {/* Con `key`, otra dirección monta otro mapa. Cambiarle el `src` a este
          añadiría una entrada al historial y "Volver" desharía solo el mapa. */}
      <iframe
        key={mapaUrl}
        src={mapaUrl}
        className="min-h-[420px] w-full flex-1 border-0"
        loading="lazy"
        title={`Mapa de ${direccion}`}
      />
      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border-subtle px-4 py-3">
        <p className="min-w-0 text-sm text-muted">{direccion}</p>
        <a
          href={googleMapsUrl}
          target="_blank"
          rel="noopener noreferrer"
          className={cn(buttonVariants({ size: "sm" }), "shrink-0")}
        >
          <FiExternalLink className="h-4 w-4" aria-hidden="true" />
          Abrir en Google Maps
        </a>
      </div>
    </div>
  </section>
);

export default ContactMap;
