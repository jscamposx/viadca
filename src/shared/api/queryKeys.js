/**
 * Claves de consulta, todas en un sitio.
 *
 * Centralizarlas es lo que permite invalidar con precisión: una mutación
 * que toca un paquete invalida `queryKeys.paquetes.all` y no hace falta
 * recordar en qué cinco componentes se pedía esa lista.
 */
export const queryKeys = {
  contacto: ["contacto"],
  testimonios: ["testimonios"],
  clima: (lat, lon) => ["clima", String(lat ?? ""), String(lon ?? "")],

  paquetes: {
    all: ["paquetes"],
    lista: (filtros) => ["paquetes", "lista", filtros ?? {}],
    publicos: (params) => ["paquetes", "publicos", params ?? {}],
    misPaquetes: ["paquetes", "mis-paquetes"],
    paginados: (params) => ["paquetes", "paginados", params],
    detalle: (url) => ["paquetes", "detalle", url],
    stats: ["paquetes", "stats"],
    hotelesCustom: ["paquetes", "hoteles-custom"],
  },

  mayoristas: {
    all: ["mayoristas"],
    lista: (params) => ["mayoristas", "lista", params ?? {}],
    detalle: (id) => ["mayoristas", "detalle", id],
    stats: ["mayoristas", "stats"],
  },

  usuarios: {
    all: ["usuarios"],
    lista: (params) => ["usuarios", "lista", params ?? {}],
    noAdmin: ["usuarios", "no-admin"],
    stats: ["usuarios", "stats"],
    perfil: ["usuarios", "perfil"],
  },

  cola: {
    all: ["cola"],
    estado: ["cola", "estado"],
    stats: (filtros) => ["cola", "stats", filtros ?? {}],
    almacenamiento: ["cola", "almacenamiento"],
    historial: (params) => ["cola", "historial", params ?? {}],
  },

  papelera: {
    all: ["papelera"],
    tipo: (tipo) => ["papelera", tipo],
  },
};
