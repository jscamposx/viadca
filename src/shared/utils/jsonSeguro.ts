/**
 * `JSON.parse` sin `any`.
 *
 * `JSON.parse` está declarado como `any` en la librería estándar, así que
 * cada `const x = JSON.parse(...)` mete un `any` en la app: eran tres
 * sitios, dos leyendo de `localStorage` —donde el contenido lo escribió
 * una versión anterior del código y puede ser cualquier cosa— y uno
 * clonando un paquete.
 *
 * Devuelve `unknown`: quien llame tiene que mirar qué es. Y un JSON roto
 * da `undefined` en vez de lanzar, que es lo que los `try/catch` de esos
 * sitios ya hacían.
 */
export const parsearJson = (texto: string): unknown => {
  try {
    return JSON.parse(texto) as unknown;
  } catch {
    return undefined;
  }
};

/** Clonar en profundidad por JSON, sin que el resultado sea `any`. */
export const clonarPorJson = <T>(valor: T): T =>
  JSON.parse(JSON.stringify(valor)) as T;
