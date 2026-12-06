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
 * Convierte cualquier error de Query/axios en un texto seguro para renderizar.
 *
 * Todos los consumidores heredados pintan `{error}` directo en JSX; si un hook
 * devuelve la instancia `Error` cruda de Query, React 19 revienta la página
 * al fallar la red ("Objects are not valid as a React child").
 */
export function mensajeDeError(
  error,
  porDefecto = "Error al cargar los datos",
) {
  if (!error) return null;
  if (typeof error === "string") return error;
  const mensajeApi = error?.response?.data?.message;
  if (typeof mensajeApi === "string" && mensajeApi.trim()) return mensajeApi;
  if (Array.isArray(mensajeApi) && mensajeApi.length > 0) {
    return mensajeApi.join(", ");
  }
  if (typeof error?.message === "string" && error.message.trim()) {
    return error.message;
  }
  return porDefecto;
}

/**
 * Saca el array de una respuesta, sea cual sea su envoltorio.
 *
 * La API devuelve a veces `[...]`, a veces `{ data: [...] }`, a veces
 * `{ data: { data: [...] } }` y en algunos endpoints `{ mayoristas: [...] }`
 * o `{ usuarios: [...] }`. Aquí se resuelve en un único sitio.
 */
export function desempaquetarLista(respuesta) {
  const candidatos = [
    respuesta,
    respuesta?.data,
    respuesta?.data?.data,
    respuesta?.items,
    respuesta?.data?.items,
    respuesta?.paquetes,
    respuesta?.data?.paquetes,
    respuesta?.mayoristas,
    respuesta?.data?.mayoristas,
    respuesta?.usuarios,
    respuesta?.data?.usuarios,
  ];
  return candidatos.find(Array.isArray) ?? [];
}

/**
 * Saca datos y paginación de una respuesta paginada.
 *
 * Ojo con el doble envoltorio: algunos servicios devuelven el `AxiosResponse`
 * completo (`{ status, data: { data: [...], pagination } }`) y otros como
 * `authService.getAllUsers` ya devuelven `response.data`
 * (`{ data: [...], pagination }`). Si bajáramos siempre a `respuesta.data` sin
 * mirar si ya es el array de filas, perderíamos `pagination`.
 */
export function desempaquetarPaginado(respuesta, limit) {
  const cuerpo =
    respuesta &&
    !Array.isArray(respuesta?.data) &&
    respuesta?.data !== undefined
      ? respuesta.data
      : respuesta;
  const paginacion = cuerpo?.pagination ?? respuesta?.pagination ?? {};
  const data = desempaquetarLista(respuesta);

  const totalItemsRaw =
    paginacion.totalItems ?? cuerpo?.totalItems ?? cuerpo?.total;
  const totalPagesRaw = paginacion.totalPages ?? cuerpo?.totalPages;

  const totalItems =
    totalItemsRaw !== undefined && totalItemsRaw !== null
      ? Number(totalItemsRaw) || 0
      : data.length;
  const totalPages =
    totalPagesRaw !== undefined && totalPagesRaw !== null
      ? Number(totalPagesRaw) || 0
      : totalItems && limit
        ? Math.ceil(totalItems / limit)
        : 0;

  return {
    data,
    totalPages,
    totalItems,
  };
}
