/**
 * Claves de consulta, todas en un sitio.
 *
 * Centralizarlas es lo que permite invalidar con precisión: una mutación
 * que toca un paquete invalida `queryKeys.paquetes.all` y no hace falta
 * recordar en qué cinco componentes se pedía esa lista.
 */
export const queryKeys = {
  contacto: ["contacto"],

  paquetes: {
    all: ["paquetes"],
    lista: (filtros) => ["paquetes", "lista", filtros ?? {}],
    paginados: (params) => ["paquetes", "paginados", params],
    detalle: (url) => ["paquetes", "detalle", url],
    stats: ["paquetes", "stats"],
  },

  mayoristas: {
    all: ["mayoristas"],
    lista: (params) => ["mayoristas", "lista", params ?? {}],
    stats: ["mayoristas", "stats"],
  },

  usuarios: {
    all: ["usuarios"],
    lista: (params) => ["usuarios", "lista", params ?? {}],
    stats: ["usuarios", "stats"],
    perfil: ["usuarios", "perfil"],
  },

  cola: {
    all: ["cola"],
    estado: ["cola", "estado"],
    stats: ["cola", "stats"],
    historial: (params) => ["cola", "historial", params ?? {}],
  },

  papelera: (tipo) => ["papelera", tipo],
};
