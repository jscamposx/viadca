import { z } from "zod";

const idFlexible = z.union([z.string(), z.number()]);

export const MayoristaSchema = z.looseObject({
  id: idFlexible,
  clave: z.string().nullable().optional(),
  nombre: z.string(),
  tipo_producto: z.string().nullable().optional(),
  activo: z.boolean().optional(),
});

export const ListaMayoristasSchema = z.array(MayoristaSchema);

export const MayoristasStatsSchema = z.looseObject({
  total: z.number().nullable().optional(),
  mayoristas: z.number().nullable().optional(),
  activos: z.number().nullable().optional(),
  inactivos: z.number().nullable().optional(),
});

export type Mayorista = z.infer<typeof MayoristaSchema>;
export type MayoristasStats = z.infer<typeof MayoristasStatsSchema>;
