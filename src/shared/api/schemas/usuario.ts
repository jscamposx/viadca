import { z } from "zod";

const idFlexible = z.union([z.string(), z.number()]);

export const UsuarioSchema = z.looseObject({
  id: idFlexible,
  usuario: z.string().nullable().optional(),
  correo: z.string().nullable().optional(),
  nombre_completo: z.string().nullable().optional(),
  telefono: z.string().nullable().optional(),
  rol: z.string().nullable().optional(),
  email_verificado: z.boolean().nullable().optional(),
});

export const ListaUsuariosSchema = z.array(UsuarioSchema);

export const UsuariosStatsSchema = z.looseObject({
  total: z.number().nullable().optional(),
  admins: z.number().nullable().optional(),
  usuarios: z.number().nullable().optional(),
  preAutorizados: z.number().nullable().optional(),
  verificados: z.number().nullable().optional(),
});

export type Usuario = z.infer<typeof UsuarioSchema>;
export type UsuariosStats = z.infer<typeof UsuariosStatsSchema>;
