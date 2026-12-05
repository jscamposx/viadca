import { z } from "zod";

/**
 * Datos de contacto de la agencia.
 *
 * Los valores por defecto viven AQUÍ y en ningún otro sitio: antes estaban
 * duplicados en el estado inicial del hook y otra vez en la normalización
 * posterior, así que cambiar un teléfono pedía tocar dos listas.
 *
 * OJO: estos fallbacks están obsoletos. El `telefono` tiene lada 999
 * (Mérida) y la API en vivo devuelve +52 618 453 7278. Solo se ven si la
 * API no responde, pero entonces el sitio enseña un número que no es del
 * negocio. Pendiente de confirmar con el cliente antes de cambiarlos.
 */
const texto = (porDefecto) => z.string().trim().min(1).catch(porDefecto);

export const ContactoSchema = z.object({
  telefono: texto("999 242 3321"),
  email: texto("viadca@zafirotours.mx"),
  whatsapp: texto("5216181098565"),
  direccion: texto(
    "Mascareñas #803, Durango Dgo, México. 34000, Durango, Mexico",
  ),
  horario: texto("L-V 9:00-18:00"),
  facebook: texto("https://www.facebook.com/viajes.viadca/"),
  instagram: texto("https://www.instagram.com/viajesviadca"),
  tiktok: texto("https://www.tiktok.com/@viajes.viadca.age"),
  youtube: texto("https://youtube.com/@viadca"),
});

/** Lo que se muestra si la API no responde en absoluto. */
export const CONTACTO_POR_DEFECTO = ContactoSchema.parse({});
