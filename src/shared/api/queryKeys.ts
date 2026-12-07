export type IdEntidad = string | number;

/**
 * Claves de consulta, todas en un sitio.
 */
export const queryKeys = {
  contacto: ["contacto"] as const,
  testimonios: ["testimonios"] as const,
  clima: (lat?: IdEntidad | null, lon?: IdEntidad | null) =>
    ["clima", String(lat ?? ""), String(lon ?? "")] as const,

  paquetes: {
    all: ["paquetes"] as const,
    lista: (filtros?: Record<string, unknown>) =>
      ["paquetes", "lista", filtros ?? {}] as const,
    publicos: (params?: Record<string, unknown>) =>
      ["paquetes", "publicos", params ?? {}] as const,
    misPaquetes: ["paquetes", "mis-paquetes"] as const,
    paginados: (params: Record<string, unknown>) =>
      ["paquetes", "paginados", params] as const,
    detalle: (url?: IdEntidad | null) =>
      ["paquetes", "detalle", url ?? ""] as const,
    stats: ["paquetes", "stats"] as const,
    hotelesCustom: ["paquetes", "hoteles-custom"] as const,
  },

  mayoristas: {
    all: ["mayoristas"] as const,
    lista: (params?: Record<string, unknown>) =>
      ["mayoristas", "lista", params ?? {}] as const,
    detalle: (id?: IdEntidad | null) =>
      ["mayoristas", "detalle", id ?? ""] as const,
    stats: ["mayoristas", "stats"] as const,
  },

  usuarios: {
    all: ["usuarios"] as const,
    lista: (params?: Record<string, unknown>) =>
      ["usuarios", "lista", params ?? {}] as const,
    noAdmin: ["usuarios", "no-admin"] as const,
    stats: ["usuarios", "stats"] as const,
    perfil: ["usuarios", "perfil"] as const,
  },

  cola: {
    all: ["cola"] as const,
    estado: ["cola", "estado"] as const,
    stats: (filtros?: Record<string, unknown>) =>
      ["cola", "stats", filtros ?? {}] as const,
    almacenamiento: ["cola", "almacenamiento"] as const,
    historial: (params?: Record<string, unknown>) =>
      ["cola", "historial", params ?? {}] as const,
  },

  papelera: {
    all: ["papelera"] as const,
    tipo: (tipo: string) => ["papelera", tipo] as const,
  },
};
