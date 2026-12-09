/**
 * Convierte a texto un valor del que no se sabe el tipo.
 *
 * El borde de la API devuelve el dato crudo a propósito (excepción 7 de
 * CLAUDE.md), así que mucho de lo que se pinta o se normaliza llega como
 * `unknown`. `String(x)` sobre un objeto da `"[object Object]"` en la
 * pantalla; aquí un objeto o un array cuenta como vacío, que es lo que
 * esos sitios ya querían decir con `x || ""`.
 */
export const aTexto = (valor: unknown, porDefecto = ""): string => {
  if (valor === null || valor === undefined) return porDefecto;
  if (typeof valor === "string") return valor || porDefecto;
  if (typeof valor === "number")
    return Number.isFinite(valor) ? String(valor) : porDefecto;
  if (typeof valor === "boolean" || typeof valor === "bigint") {
    return String(valor);
  }
  return porDefecto;
};
