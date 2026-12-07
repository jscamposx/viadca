import { z } from "zod";

const idFlexible = z.union([z.string(), z.number()]);

export const ColaEstadoSchema = z.looseObject({
  queueLength: z.number().nullable().optional(),
  processing: z.number().nullable().optional(),
  maxConcurrency: z.number().nullable().optional(),
  estimatedWaitMs: z.number().nullable().optional(),
  oldestWaitingMs: z.number().nullable().optional(),
  pendingSample: z.array(z.looseObject({})).optional(),
  recentEvents: z.array(z.looseObject({})).optional(),
  dailyTotals: z.array(z.looseObject({})).optional(),
});

export const ColaTareaSchema = z.looseObject({
  id: idFlexible.optional(),
  status: z.string().nullable().optional(),
  method: z.string().nullable().optional(),
  endpoint: z.string().nullable().optional(),
});

export const ColaHistorialSchema = z.looseObject({
  tasks: z.array(ColaTareaSchema).optional(),
  total: z.number().optional(),
});

export const ColaStatsSchema = z.looseObject({
  totalTasks: z.number().nullable().optional(),
});

export const ColaStorageSchema = z.looseObject({
  totalRows: z.number().nullable().optional(),
});

export type ColaEstado = z.infer<typeof ColaEstadoSchema>;
export type ColaTarea = z.infer<typeof ColaTareaSchema>;
export type ColaHistorial = z.infer<typeof ColaHistorialSchema>;
export type ColaStats = z.infer<typeof ColaStatsSchema>;
export type ColaStorage = z.infer<typeof ColaStorageSchema>;
