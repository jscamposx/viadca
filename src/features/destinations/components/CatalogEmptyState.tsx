import { FiCompass, FiPhone } from "react-icons/fi";
import { FaWhatsapp } from "react-icons/fa";
import Button from "@/shared/components/ui/Button";

/**
 * Sin resultados. **Antes no salía nunca**: la condición era
 * `!sections.length`, y la sección "Todos" se añadía siempre, así que una
 * búsqueda sin coincidencias dejaba un título "Todos" sobre una rejilla
 * vacía.
 *
 * El enlace de WhatsApp solo se pinta con número: el de antes caía a
 * `href="#"`, que en una SPA es un enlace que no lleva a ninguna parte.
 */
const CatalogEmptyState = ({
  hayCatalogo,
  onLimpiar,
  contacto,
}: {
  /** `false` cuando el catálogo entero está vacío, no solo el filtro. */
  hayCatalogo: boolean;
  onLimpiar: () => void;
  contacto?: { whatsapp?: string | null; telefono?: string | null } | null;
}) => {
  const whatsapp = contacto?.whatsapp?.replace(/\D/g, "");
  return (
    <div className="mx-auto max-w-xl rounded-card border border-border-subtle bg-card px-6 py-12 text-center">
      <span className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-full bg-accent/10 text-accent">
        <FiCompass className="h-7 w-7" aria-hidden="true" />
      </span>
      <h2 className="mb-2 text-xl font-bold text-fg">
        {hayCatalogo ? "Ningún paquete coincide" : "Pronto habrá nuevos viajes"}
      </h2>
      <p className="mb-6 text-sm leading-relaxed text-muted">
        {hayCatalogo
          ? "Prueba con otro destino o quita algún filtro. Si buscas algo concreto, te armamos el viaje a medida."
          : "Estamos preparando el catálogo. Escríbenos y te cotizamos el viaje que tengas en mente."}
      </p>
      <div className="flex flex-col items-center justify-center gap-3 sm:flex-row">
        {hayCatalogo && (
          <Button
            variant="suggested"
            onClick={onLimpiar}
            className="w-full sm:w-auto"
          >
            Ver todos los paquetes
          </Button>
        )}
        {whatsapp && (
          <a
            href={`https://wa.me/${whatsapp}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-control border border-border-subtle bg-card px-4 text-sm font-medium text-fg hover:bg-window sm:w-auto"
          >
            <FaWhatsapp className="h-4 w-4 text-[#25D366]" aria-hidden="true" />
            Cotizar por WhatsApp
          </a>
        )}
        {contacto?.telefono && (
          <a
            href={`tel:${contacto.telefono}`}
            className="inline-flex h-10 items-center gap-2 px-2 text-sm font-medium text-accent hover:underline"
          >
            <FiPhone className="h-4 w-4" aria-hidden="true" />
            {contacto.telefono}
          </a>
        )}
      </div>
    </div>
  );
};

export default CatalogEmptyState;
