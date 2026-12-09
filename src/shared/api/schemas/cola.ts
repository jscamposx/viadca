import { z } from "zod";

const idFlexible = z.union([z.string(), z.number()]);

/**
 * Una tarea esperando turno, en la muestra que manda el estado.
 *
 * Las claves son las que lee `QueueStatusPanel`, que es la unica
 * pantalla que las pinta.
 */
export const ColaPendienteSchema = z.looseObject({
  id: idFlexible.optional(),
  waitingMs: z.number().nullable().optional(),
});

/** Un evento del registro reciente de la cola. */
export const ColaEventoSchema = z.looseObject({
  taskId: z.string().nullable().optional(),
  type: z.string().nullable().optional(),
  timestamp: z.union([z.string(), z.number()]).nullable().optional(),
  waitMs: z.number().nullable().optional(),
});

/** Un total por dia, para la tira de barras. */
export const ColaTotalDiarioSchema = z.looseObject({
  date: z.string().nullable().optional(),
  processed: z.number().nullable().optional(),
  rejected: z.number().nullable().optional(),
});

export const ColaEstadoSchema = z.looseObject({
  queueLength: z.number().nullable().optional(),
  processing: z.number().nullable().optional(),
  maxConcurrency: z.number().nullable().optional(),
  estimatedWaitMs: z.number().nullable().optional(),
  oldestWaitingMs: z.number().nullable().optional(),
  pendingSample: z.array(ColaPendienteSchema).optional(),
  recentEvents: z.array(ColaEventoSchema).optional(),
  dailyTotals: z.array(ColaTotalDiarioSchema).optional(),
});

/**
 * Una tarea de la cola.
 *
 * Los campos van declarados —no solo los cuatro de antes— porque las
 * cuatro pantallas de `/admin/cola` los pintan todos, y con un
 * `looseObject` de cuatro claves el resto llega sin tipo.
 */
export const ColaTareaSchema = z.looseObject({
  id: idFlexible.optional(),
  taskId: z.string().nullable().optional(),
  status: z.string().nullable().optional(),
  method: z.string().nullable().optional(),
  endpoint: z.string().nullable().optional(),
  creadoEn: z.string().nullable().optional(),
  enqueuedAt: z.string().nullable().optional(),
  startedAt: z.string().nullable().optional(),
  completedAt: z.string().nullable().optional(),
  waitTimeMs: z.number().nullable().optional(),
  executionTimeMs: z.number().nullable().optional(),
  totalTimeMs: z.number().nullable().optional(),
  queueLengthAtEnqueue: z.number().nullable().optional(),
  errorMessage: z.string().nullable().optional(),
  errorStack: z.string().nullable().optional(),
  usuarioId: idFlexible.nullable().optional(),
  usuarioNombre: z.string().nullable().optional(),
  usuarioRol: z.string().nullable().optional(),
  ip: z.string().nullable().optional(),
  userAgent: z.string().nullable().optional(),
  // `z.unknown()` hacia que `{task.metadata && ...}` fuera `unknown`, y
  // eso no es un `ReactNode`: la pantalla lo pinta con `JSON.stringify`.
  metadata: z.record(z.string(), z.unknown()).nullable().optional(),
});

export const ColaHistorialSchema = z.looseObject({
  tasks: z.array(ColaTareaSchema).optional(),
  total: z.number().optional(),
});

/** Una entrada de los rankings: un endpoint o un usuario, con su cuenta. */
export const ColaTopSchema = z.looseObject({
  name: z.string().nullable().optional(),
  count: z.number().nullable().optional(),
});

/**
 * Las metricas acumuladas de la cola.
 *
 * Igual que `ColaTareaSchema`: las claves son las que lee
 * `QueueStatsCards`, que es la unica pantalla que las pinta.
 */
export const ColaStatsSchema = z.looseObject({
  totalTasks: z.number().nullable().optional(),
  total: z.number().nullable().optional(),
  avgWaitTimeMs: z.number().nullable().optional(),
  avgExecutionTimeMs: z.number().nullable().optional(),
  avgTotalTimeMs: z.number().nullable().optional(),
  byStatus: z.record(z.string(), z.number()).nullable().optional(),
  byMethod: z.record(z.string(), z.number()).nullable().optional(),
  topEndpoints: z.array(ColaTopSchema).nullable().optional(),
  topUsers: z.array(ColaTopSchema).nullable().optional(),
});

export const ColaStorageSchema = z.looseObject({
  totalRows: z.number().nullable().optional(),
});

export type ColaEstado = z.infer<typeof ColaEstadoSchema>;
export type ColaPendiente = z.infer<typeof ColaPendienteSchema>;
export type ColaEvento = z.infer<typeof ColaEventoSchema>;
export type ColaTotalDiario = z.infer<typeof ColaTotalDiarioSchema>;
export type ColaTarea = z.infer<typeof ColaTareaSchema>;
export type ColaHistorial = z.infer<typeof ColaHistorialSchema>;
export type ColaStats = z.infer<typeof ColaStatsSchema>;
export type ColaTop = z.infer<typeof ColaTopSchema>;
export type ColaStorage = z.infer<typeof ColaStorageSchema>;
