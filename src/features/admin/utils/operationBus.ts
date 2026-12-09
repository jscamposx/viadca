// Sencillo bus en memoria para compartir promesas de operaciones entre páginas
// Clave sugerida: `${tipo}:${id || 'new'}:${timestamp}`
const ops = new Map<string, Promise<unknown>>();

export const setOperation = (key?: string, promise?: Promise<unknown>) => {
  if (!key || !promise || typeof promise.then !== "function") return;
  ops.set(key, promise);
};

export const getOperation = (key: string) => ops.get(key);

export const clearOperation = (key: string) => {
  ops.delete(key);
};

export const hasOperation = (key: string) => ops.has(key);
