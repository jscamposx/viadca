import { FiPhone } from "react-icons/fi";
import { FaWhatsapp } from "react-icons/fa";
import { Button } from "@/shared/components/ui";
import type { CanalDeContacto } from "../contactTypes";

const VENTAJAS = [
  "Asesoría personalizada",
  "Respuestas rápidas",
  "Experiencia en viajes",
];

const ContactCta = ({ canales }: { canales: CanalDeContacto[] }) => {
  const whatsapp = canales.find((c) => c.id === "whatsapp");
  const telefono = canales.find((c) => c.id === "phone");

  return (
    <section
      aria-labelledby="cta-titulo"
      className="mt-14 border-t border-border-subtle pt-10"
    >
      <div className="flex flex-col items-start justify-between gap-8 lg:flex-row lg:items-center">
        <div className="max-w-2xl space-y-4">
          <h2 id="cta-titulo" className="text-2xl font-semibold text-fg">
            ¿Aún necesitas ayuda?
          </h2>
          <p className="leading-relaxed text-muted">
            Escríbenos y un asesor te responderá personalmente para planificar
            tu viaje o aclarar cualquier duda.
          </p>
          <ul className="flex flex-wrap gap-x-5 gap-y-2 text-sm text-muted">
            {VENTAJAS.map((v) => (
              <li key={v} className="flex items-center gap-2">
                <span
                  className="h-1.5 w-1.5 rounded-full bg-accent"
                  aria-hidden="true"
                />
                {v}
              </li>
            ))}
          </ul>
        </div>

        <div className="flex w-full shrink-0 flex-col gap-3 sm:w-auto sm:flex-row">
          {whatsapp && (
            <Button variant="suggested" size="lg" onClick={whatsapp.action}>
              <FaWhatsapp className="h-5 w-5" aria-hidden="true" />
              Chatear por WhatsApp
            </Button>
          )}
          {telefono && (
            <Button size="lg" onClick={telefono.action}>
              <FiPhone className="h-5 w-5" aria-hidden="true" />
              Llamar ahora
            </Button>
          )}
        </div>
      </div>
    </section>
  );
};

export default ContactCta;
