import { z } from "zod";

/**
 * Datos de contacto de la agencia.
 *
 * Los valores por defecto viven AQUÍ y en ningún otro sitio, y **se ven de
 * verdad**: cuando `GET /contacto` falla, esto es lo que el sitio le enseña
 * a un visitante. No es decoración, es el dato publicado.
 *
 * Por eso la regla aquí es: **un valor por defecto que no se puede
 * verificar va vacío, no inventado.** Los consumidores ya saben esconder
 * lo que falta —`openWhatsApp` no hace nada sin número, `getPhoneHref`
 * devuelve `undefined`, `onPhoneClick` avisa, y el pie y `ContactSocials`
 * filtran la red vacía—, así que el vacío degrada bien. Un número
 * equivocado, no: manda a un cliente a llamar a un desconocido.
 *
 * El `telefono` llevaba `999 242 3321`, lada de **Mérida**, con el negocio
 * en Durango (lada 618): no podía ser. El real es `+52 618 453 7278`, que
 * es además el que `seoUtils` publica como `telephone` del
 * `LocalBusiness`. El `youtube` apuntaba a `youtube.com/@viadca`, que
 * devuelve **404**.
 */
const texto = (porDefecto: string) =>
  z.string().trim().min(1).catch(porDefecto);

export const ContactoSchema = z.object({
  telefono: texto("+52 618 453 7278"),
  email: texto("viadca@zafirotours.mx"),
  // Se queda: `618 109 8565` es el numero que `FaqPage` publica como la
  // linea de cotizaciones, asi que hay evidencia de que es de la agencia.
  // Que no sea el `telefono` no lo hace falso — son dos campos distintos.
  // Confirmar contra `GET /contacto` cuando el endpoint vuelva.
  whatsapp: texto("5216181098565"),
  direccion: texto(
    "Mascareñas #803, Durango Dgo, México. 34000, Durango, Mexico",
  ),
  horario: texto("L-V 9:00-18:00"),
  facebook: texto("https://www.facebook.com/viajes.viadca/"),
  instagram: texto("https://www.instagram.com/viajesviadca"),
  tiktok: texto("https://www.tiktok.com/@viajes.viadca.age"),
  youtube: texto(""),
});

export type Contacto = z.infer<typeof ContactoSchema>;

/** Lo que se muestra si la API no responde en absoluto. */
export const CONTACTO_POR_DEFECTO: Contacto = ContactoSchema.parse({});
