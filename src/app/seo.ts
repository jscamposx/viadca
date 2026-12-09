import type { ConfigSEO } from "@/shared/hooks/useSEO";
import { ROUTES } from "./routes";
import { SITE_ORIGIN } from "@/shared/siteOrigin";

/** Alias historico: sus consumidores lo llaman `SITE_URL`. */
export const SITE_URL = SITE_ORIGIN;

/**
 * Metadatos por ruta.
 *
 * Están aquí y no repartidos por las páginas para que se puedan revisar de
 * una vez: los títulos compiten entre sí en los resultados de búsqueda, y
 * eso solo se ve mirándolos juntos.
 *
 * `noindex` para lo que no debe aparecer en Google: cuentas, formularios de
 * sesión y todo el panel de administración.
 */
export const PAGE_SEO: Record<string, ConfigSEO> = {
  [ROUTES.packages]: {
    title: "Paquetes de viaje desde Durango | Viadca Viajes",
    description:
      "Explora paquetes nacionales e internacionales saliendo de Durango: playa, Europa, cruceros y tours organizados. Filtra por destino, duración y presupuesto.",
  },
  [ROUTES.contact]: {
    title: "Contacto | Viadca Viajes, agencia en Durango",
    description:
      "Habla con un asesor de Viadca en Durango por WhatsApp, teléfono o correo. Resolvemos dudas y cotizamos tu viaje sin compromiso.",
  },
  [ROUTES.myPackages]: {
    title: "Mis paquetes | Viadca Viajes",
    description:
      "Consulta los paquetes de viaje que tienes asignados en Viadca Viajes.",
    noindex: true,
  },

  [ROUTES.privacy]: {
    title: "Aviso de privacidad | Viadca Viajes",
    description:
      "Cómo trata Viadca Viajes tus datos personales: qué recabamos, para qué los usamos y cómo ejercer tus derechos ARCO.",
  },
  [ROUTES.terms]: {
    title: "Términos y condiciones | Viadca Viajes",
    description:
      "Condiciones de contratación de los servicios de viaje de Viadca: reservas, pagos, cancelaciones y responsabilidades.",
  },
  [ROUTES.cookies]: {
    title: "Política de cookies | Viadca Viajes",
    description:
      "Qué cookies usa el sitio de Viadca Viajes, para qué sirven y cómo puedes desactivarlas desde tu navegador.",
  },

  // --- Autenticación y cuenta: fuera del índice ---
  [ROUTES.login]: { title: "Iniciar sesión | Viadca Viajes", noindex: true },
  [ROUTES.register]: { title: "Crear cuenta | Viadca Viajes", noindex: true },
  [ROUTES.verifyEmail]: {
    title: "Verificar correo | Viadca Viajes",
    noindex: true,
  },
  [ROUTES.forgotPassword]: {
    title: "Recuperar contraseña | Viadca Viajes",
    noindex: true,
  },
  [ROUTES.resetPassword]: {
    title: "Restablecer contraseña | Viadca Viajes",
    noindex: true,
  },
  [ROUTES.pendingApproval]: {
    title: "Cuenta pendiente de aprobación | Viadca Viajes",
    noindex: true,
  },
  [ROUTES.profile]: { title: "Mi perfil | Viadca Viajes", noindex: true },
};

/** Metadatos del panel. Se aplican una vez en AdminLayout, no página a página. */
export const ADMIN_SEO = {
  title: "Panel de administración | Viadca Viajes",
  description: "Área privada de gestión de Viadca Viajes.",
  noindex: true,
};
