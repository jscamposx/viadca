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

/**
 * Saca el array de una respuesta, sea cual sea su envoltorio.
 *
 * La API devuelve a veces `[...]`, a veces `{ data: [...] }` y a veces
 * `{ data: { data: [...] } }`. Cada hook se defendia por su cuenta con su
 * propia escalera de ifs; aqui esta una vez.
 */
export function desempaquetarLista(respuesta) {
  const candidatos = [
    respuesta,
    respuesta?.data,
    respuesta?.data?.data,
    respuesta?.items,
    respuesta?.data?.items,
  ];
  return candidatos.find(Array.isArray) ?? [];
}
