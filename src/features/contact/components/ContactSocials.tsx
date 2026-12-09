import { FaFacebook, FaInstagram, FaTiktok, FaYoutube } from "react-icons/fa";
import type { Contacto } from "@/shared/api/schemas/contacto";

/**
 * Los colores de marca ajena se conservan a propósito (ver CLAUDE.md §6):
 * no son paleta, son logos. Lo que se quita son los degradados decorativos
 * que traía cada tarjeta.
 */
const REDES: {
  key: keyof Contacto;
  name: string;
  Icon: typeof FaFacebook;
  color: string;
}[] = [
  { key: "facebook", name: "Facebook", Icon: FaFacebook, color: "#1877F2" },
  { key: "instagram", name: "Instagram", Icon: FaInstagram, color: "#E4405F" },
  { key: "tiktok", name: "TikTok", Icon: FaTiktok, color: "currentColor" },
  { key: "youtube", name: "YouTube", Icon: FaYoutube, color: "#FF0000" },
];

const ContactSocials = ({ contactInfo }: { contactInfo?: Contacto }) => {
  const activas = REDES.filter((r) => contactInfo?.[r.key]);
  if (activas.length === 0) return null;

  return (
    <section aria-labelledby="redes-titulo">
      <h2 id="redes-titulo" className="mb-3 text-sm font-semibold text-fg">
        Síguenos
      </h2>
      <ul className="grid grid-cols-2 gap-3">
        {activas.map((red) => (
          <li key={red.key}>
            <a
              href={contactInfo?.[red.key]}
              target="_blank"
              rel="noopener noreferrer"
              className="flex flex-col items-center gap-2 rounded-card border border-border-subtle bg-card p-4 transition-colors hover:bg-window focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
            >
              <red.Icon
                className="h-6 w-6"
                style={{ color: red.color }}
                aria-hidden="true"
              />
              <span className="text-xs font-medium text-fg">{red.name}</span>
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
};

export default ContactSocials;
