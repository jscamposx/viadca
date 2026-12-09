import { FiMail, FiPhone } from "react-icons/fi";
import { FaWhatsapp } from "react-icons/fa";
import { useContactInfo } from "@/shared/hooks/useContactInfo";
import { useContactActions } from "@/shared/hooks/useContactActions";
import { aTexto } from "@/shared/utils/aTexto";
import type { CanalDeContacto, FilaDeHorario } from "../contactTypes";

const DURANGO = { lat: 24.0277, lng: -104.6532 };
const COORD_RE = /(-?\d+\.\d+),\s*(-?\d+\.\d+)/;

const HORARIO_POR_DEFECTO: FilaDeHorario[] = [
  { dia: "Lunes - Viernes", horario: "9:00 AM - 6:00 PM" },
  { dia: "Sábado", horario: "10:00 AM - 2:00 PM" },
  { dia: "Domingo", horario: "Cerrado" },
];

const leerCoordenadas = (direccion?: string) => {
  const m = direccion?.match(COORD_RE);
  return m?.[1] && m[2]
    ? { lat: parseFloat(m[1]), lng: parseFloat(m[2]) }
    : DURANGO;
};

const leerHorarios = (horario?: unknown): FilaDeHorario[] => {
  if (!horario) return HORARIO_POR_DEFECTO;
  if (typeof horario !== "string")
    return [{ dia: "Horario", horario: aTexto(horario) }];
  return horario
    .split("\n")
    .filter((l) => l.trim())
    .map((linea) => {
      const m = linea.match(/^([^:]+):\s*(.+)$/);
      return m?.[1] && m[2]
        ? { dia: m[1].trim(), horario: m[2].trim() }
        : { dia: linea.trim(), horario: "" };
    });
};

/**
 * Deriva de contactInfo todo lo que la página de contacto necesita pintar.
 * Vive aquí y no en la página porque la página solo ensambla (regla 1.4).
 */
export function useContactChannels() {
  const { contactInfo } = useContactInfo();
  const { openWhatsApp, onPhoneClick, ToastPortal } = useContactActions();

  const coords = leerCoordenadas(contactInfo?.direccion);
  const d = 0.008;

  const canales: CanalDeContacto[] = [
    {
      id: "whatsapp",
      icon: FaWhatsapp,
      title: "WhatsApp",
      description: "Chat directo y rápido",
      value: contactInfo?.whatsapp || contactInfo?.telefono,
      action: () =>
        openWhatsApp(
          "Hola! Me gustaría obtener más información sobre sus servicios.",
        ),
      show: Boolean(contactInfo?.whatsapp || contactInfo?.telefono),
    },
    {
      id: "phone",
      icon: FiPhone,
      title: "Llámanos",
      description: "Atención personalizada",
      value: contactInfo?.telefono,
      action: () => onPhoneClick(),
      show: Boolean(contactInfo?.telefono),
    },
    {
      id: "email",
      icon: FiMail,
      title: "Correo",
      description: "Solicita cotizaciones",
      value: contactInfo?.email,
      action: () => {
        window.location.href = `mailto:${contactInfo.email}`;
      },
      show: Boolean(contactInfo?.email),
    },
  ].filter((c) => c.show);

  return {
    contactInfo,
    canales,
    horarios: leerHorarios(contactInfo?.horario),
    direccion:
      contactInfo?.direccion?.replace(COORD_RE, "").trim() || "Durango, México",
    mapaUrl: `https://www.openstreetmap.org/export/embed.html?bbox=${coords.lng - d},${coords.lat - d},${coords.lng + d},${coords.lat + d}&layer=mapnik&marker=${coords.lat},${coords.lng}`,
    googleMapsUrl: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
      contactInfo?.direccion || `${coords.lat},${coords.lng}`,
    )}`,
    ToastPortal,
  };
}
