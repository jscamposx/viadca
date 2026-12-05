/**
 * Valida una respuesta de la API SIN romper la página si el esquema no casa.
 *
 * Un `parse` estricto significa que el día que el backend añade o renombra
 * un campo, una página en vivo se va a blanco. Aquí si la validación falla
 * se reporta y se devuelve el dato crudo: peor es quedarse sin página.
 *
 * Ojo con el reporte: terser corre con `drop_console: true`, así que en
 * producción `console.*` no existe. En desarrollo avisa fuerte; en
 * producción, de momento, calla. Si algún día hay un endpoint de errores,
 * este es el único sitio donde hay que engancharlo.
 */
export function reportarDesviacion(nombre, error) {
  if (import.meta.env.DEV) {
    console.warn(
      `[api] La respuesta de "${nombre}" no casa con su esquema.`,
      error?.issues ?? error,
    );
  }
}

export function parseResponse(nombre, schema, data) {
  const r = schema.safeParse(data);
  if (r.success) return r.data;
  reportarDesviacion(nombre, r.error);
  return data;
}
