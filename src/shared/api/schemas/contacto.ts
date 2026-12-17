import { z } from "zod";
import { CONTACTO_POR_DEFECTO, type Contacto } from "../contactoPorDefecto";

/**
 * Datos de contacto de la agencia.
 *
 * Los valores por defecto viven en `contactoPorDefecto.ts` y **se ven de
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
  telefono: texto(CONTACTO_POR_DEFECTO.telefono),
  email: texto(CONTACTO_POR_DEFECTO.email),
  // Se queda: `618 109 8565` es el numero que `FaqPage` publica como la
  // linea de cotizaciones, asi que hay evidencia de que es de la agencia.
  // Que no sea el `telefono` no lo hace falso — son dos campos distintos.
  // Confirmar contra `GET /contacto` cuando el endpoint vuelva.
  whatsapp: texto(CONTACTO_POR_DEFECTO.whatsapp),
  direccion: texto(CONTACTO_POR_DEFECTO.direccion),
  horario: texto(CONTACTO_POR_DEFECTO.horario),
  facebook: texto(CONTACTO_POR_DEFECTO.facebook),
  instagram: texto(CONTACTO_POR_DEFECTO.instagram),
  tiktok: texto(CONTACTO_POR_DEFECTO.tiktok),
  youtube: texto(CONTACTO_POR_DEFECTO.youtube),
}) satisfies z.ZodType<Contacto>;

export { CONTACTO_POR_DEFECTO, type Contacto };
