/**
 * ¿Es un objeto del que se pueden leer claves?
 *
 * Primitiva de estrechamiento para el borde de la API, igual que
 * `aTexto`. `parseResponse` devuelve el dato crudo a propósito (excepción
 * 7 de CLAUDE.md), así que leer una clave de una respuesta empieza
 * siempre por preguntar esto. Antes cada sitio escribía su propio
 * `x && typeof x === "object" ? (x as Record<string, unknown>) : null`.
 *
 * Un array no cuenta: donde se espera un registro, un array es tan
 * inesperado como un número.
 */
export const esRegistro = (valor: unknown): valor is Record<string, unknown> =>
  valor !== null && typeof valor === "object" && !Array.isArray(valor);

/** Lee una clave que debería ser un array. Lo que no lo es cuenta como vacío. */
export const comoArray = (valor: unknown): unknown[] =>
  Array.isArray(valor) ? valor : [];

/** Lo mismo, quedándose solo con los elementos de los que se puede leer. */
export const comoRegistros = (valor: unknown): Record<string, unknown>[] =>
  comoArray(valor).filter(esRegistro);
