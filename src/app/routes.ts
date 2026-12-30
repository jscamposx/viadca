/**
 * Única fuente de verdad de las rutas (regla 5.2).
 *
 * Prohibido escribir un literal `to="/..."` o `navigate("/...")` en cualquier
 * otro sitio: hasta la fase 3 había ~108 repartidos por la app, y renombrar
 * una ruta obligaba a buscarlos a mano.
 *
 * Las dos rutas con tilde NO se renombran: están vivas y hay correos de
 * recuperación ya enviados con esas URLs en la bandeja de los usuarios.
 * Se guardan como literales acentuados —React Router los codifica bien— y
 * más abajo se declaran alias ASCII, porque los clientes de correo y de
 * mensajería codifican la `ñ` de forma inconsistente.
 */

export const ROUTES = {
  home: "/",

  // Público
  packages: "/paquetes",
  packageDetail: "/paquetes/:url",
  myPackages: "/mis-paquetes",
  contact: "/contacto",
  faq: "/preguntas-frecuentes",

  // Legal
  privacy: "/privacidad",
  terms: "/terminos",
  cookies: "/cookies",

  // Autenticación
  login: "/iniciar-sesion",
  register: "/registro",
  verifyEmail: "/verificar-correo",
  forgotPassword: "/recuperar-contraseña",
  resetPassword: "/restablecer-contraseña",
  pendingApproval: "/aprobacion-pendiente",
  profile: "/perfil",

  // Admin
  admin: "/admin",
  adminPackages: "/admin/paquetes",
  adminPackageNew: "/admin/paquetes/nuevo",
  adminPackageEdit: "/admin/paquetes/editar/:id",
  adminWholesalers: "/admin/mayoristas",
  adminWholesalerNew: "/admin/mayoristas/nuevo",
  adminWholesalerEdit: "/admin/mayoristas/editar/:id",
  adminUsers: "/admin/usuarios",
  adminQueue: "/admin/cola",
  adminTrash: "/admin/papelera",
  adminProfile: "/admin/perfil",
  adminSettings: "/admin/configuracion",
};

/**
 * Alias ASCII de las rutas acentuadas. Se montan apuntando a la misma página
 * y se quedan fuera del sitemap; la canónica es siempre la acentuada.
 */
export const ASCII_ALIASES = {
  "/recuperar-contrasena": ROUTES.forgotPassword,
  "/restablecer-contrasena": ROUTES.resetPassword,
};

/**
 * El `pathname` como está escrito en `ROUTES`: con sus tildes y sin barra final.
 *
 * El navegador devuelve `/recuperar-contrase%C3%B1a`, y `matchPath` compara con
 * la ruta tal como está declarada, con su ñ: sin esto, esas dos no casan nunca.
 * Y `/paquetes/` es la misma página que `/paquetes`, no otra a la que volver.
 */
export const rutaLegible = (pathname: string) => {
  const sinBarra = pathname.replace(/(.)\/+$/, "$1");
  try {
    return decodeURI(sinBarra);
  } catch {
    return sinBarra;
  }
};

/** Builders para las rutas con parámetros. */
export const toPackage = (url: string) => `/paquetes/${url}`;
export const toAdminPackageEdit = (id: string | number) =>
  `/admin/paquetes/editar/${id}`;
export const toAdminWholesalerEdit = (id: string | number) =>
  `/admin/mayoristas/editar/${id}`;

/**
 * Rutas hijas de /admin, relativas, tal y como las necesita <Route>.
 * Derivadas de ROUTES para que no puedan desincronizarse.
 */
export const adminChildPath = (route: string) =>
  route.replace(`${ROUTES.admin}/`, "");

/** Lo que el sitemap publica: solo páginas públicas e indexables. */
export const SITEMAP_ROUTES = [
  ROUTES.home,
  ROUTES.packages,
  ROUTES.faq,
  ROUTES.contact,
  ROUTES.privacy,
  ROUTES.terms,
  ROUTES.cookies,
];

/** Enlaces de la navegación pública. */
export const PUBLIC_NAV_LINKS = [
  { to: ROUTES.home, label: "Inicio" },
  { to: ROUTES.packages, label: "Paquetes" },
  { to: ROUTES.faq, label: "Ayuda" },
];
