# 3. Datos y API

## El camino de un dato

```mermaid
flowchart LR
  API[("API<br/>api.viadca.app")] -->|axios| SVC["servicio<br/><small>shared/api/*Service.ts</small>"]
  SVC -->|"unknown"| HOOK["hook de datos<br/><small>useQuery / useMutation</small>"]
  HOOK -->|"parseResponse(nombre, Esquema, data)"| T["dato tipado<br/><small>z.output&lt;Esquema&gt;</small>"]
  T --> UI["componente"]
```

Tres capas, cada una con una sola tarea:

1. **Servicio** (`src/shared/api/*Service.ts`): sabe la URL, el método y los
   parámetros. Devuelve la respuesta de axios con `data: unknown`. No valida ni
   guarda en caché.
2. **Hook de datos** (`features/*/hooks/use*.ts` o `shared/hooks`): envuelve el
   servicio en TanStack Query, con su clave de `queryKeys`, y valida la
   respuesta con `parseResponse`.
3. **Componente**: consume el hook. Nunca llama a axios.

Lo que **no** se hace: `useEffect` + `useState` para pedir datos. Siempre
TanStack Query.

### Fronteras que impone el linter

`no-restricted-imports` (en error) prohíbe importar `axios` y `axiosConfig`
fuera de `src/shared/api/**`. Si una pantalla necesita una petición nueva, se
añade una función al servicio correspondiente y se consume con Query.

## El cliente HTTP

`src/shared/api/axiosConfig.ts` crea **una** instancia de axios:

| Opción            | Valor                                                                         |
| ----------------- | ----------------------------------------------------------------------------- |
| `baseURL`         | `resolveApiBase()` (ver [doc 1](01-puesta-en-marcha.md#variables-de-entorno)) |
| `timeout`         | 30 s                                                                          |
| `withCredentials` | `true` — la sesión viaja también por cookie                                   |
| `Content-Type`    | `application/json`                                                            |

Interceptores:

- **Petición:** si hay un `access_token` en memoria (`tokenManager`) y la
  petición no trae ya `Authorization`, añade `Bearer <token>`.
- **Registro en desarrollo:** petición, respuesta y error se escriben en
  consola **con el token tapado** (`Bearer ***`, `access_token: "***"`). En
  producción no hay consola (`drop_console`).
- **No hay refresco de token.** Un 401 se propaga tal cual. Por eso el
  `retry` de Query excluye el 401 (ver abajo).

El agregado `api` de `src/shared/api/index.ts` reúne los servicios:
`api.packages`, `api.images`, `api.mayoristas`, `api.queue`, `api.trash`,
`api.weather`, `api.pexels`, `api.testimonials`, `api.users`.

## Validación: Zod permisivo en el borde

`parseResponse(nombre, esquema, data)` (`src/shared/api/parseResponse.ts`)
usa `safeParse`:

- Si el dato **casa**, devuelve el resultado tipado.
- Si **no casa**, reporta la desviación (`console.warn` solo en desarrollo) y
  **devuelve el dato crudo** con el tipo del esquema.

Es deliberado: con un `parse` estricto, el día que el backend añade o renombra
un campo una página en vivo se queda en blanco. Las consecuencias:

- Los esquemas son `z.looseObject` (aceptan claves extra) y casi todos los
  campos son `.nullable().optional()`.
- Las columnas `numeric` de Postgres llegan a veces como número y a veces como
  texto (`"15999.00"`): se modelan como `z.union([z.number(), z.string()])`.
- Los tipos del dominio **no se escriben a mano**: salen de los esquemas con
  `z.infer` (`Paquete`, `Mayorista`, `Usuario`, `Contacto`, `ColaEstado`, …).

### Esquemas existentes

| Archivo                | Esquemas                                                              |
| ---------------------- | --------------------------------------------------------------------- |
| `schemas/paquete.ts`   | `PaqueteSchema`, `DestinoSchema`, `ListaPaquetesSchema`, estadísticas |
| `schemas/mayorista.ts` | `MayoristaSchema`, `ListaMayoristasSchema`, `MayoristasStatsSchema`   |
| `schemas/usuario.ts`   | `UsuarioSchema`, estadísticas                                         |
| `schemas/cola.ts`      | estado, tareas, historial, estadísticas y almacenamiento de la cola   |
| `schemas/contacto.ts`  | `ContactoSchema` y `CONTACTO_POR_DEFECTO`                             |
| `schemas/terceros.ts`  | OpenWeather, Nominatim, Pexels y Cloudinary                           |

Los esquemas de **terceros** existen aunque `parseResponse` sea permisivo:
fijan los `.catch()` que evitan que un campo ausente reviente una pantalla (por
ejemplo, que OpenWeather sin `main` deje el clima en ceros) y documentan
trampas como que Nominatim manda `lat`/`lon` **como texto**.

### Ayudantes de `parseResponse.ts`

| Función                                  | Para qué                                                                 |
| ---------------------------------------- | ------------------------------------------------------------------------ |
| `desempaquetarLista`                     | La API devuelve a veces `[...]` y a veces `{ data: [...] }`              |
| `desempaquetarPaginado`                  | Normaliza a `{ data, totalPages, totalItems }`                           |
| `mensajeDeError(error, porDefecto)`      | Texto seguro para pintar a partir de cualquier error de axios/Query      |
| `errorVisible(error, hayDatos)`          | El error que se enseña: con datos en memoria, solo si es un 4xx          |
| `estadoDeError(error)`                   | El código HTTP (las páginas de sesión ramifican por 401, 403, 409 y 429) |
| `cabeceraDeError`                        | Una cabecera de la respuesta de error, por ejemplo `retry-after`         |
| `mensajeDeRespuesta`, `tokenDeRespuesta` | El `message` y el `access_token` de una respuesta correcta               |

### Lectores que estrechan `unknown`

Para leer datos sin tipo sin abrir la puerta a `any`. Todos siguen la misma
regla: **lo que no es lo esperado cuenta como vacío**.

| Lector                                        | Archivo                                                     |
| --------------------------------------------- | ----------------------------------------------------------- |
| `aTexto`                                      | `shared/utils/aTexto.ts` — evita pintar `"[object Object]"` |
| `esRegistro` / `comoArray` / `comoRegistros`  | `shared/utils/esRegistro.ts`                                |
| `textoDeEstado` / `banderaDeEstado`           | `shared/utils/estadoDeRuta.ts` — el `state` de react-router |
| `parsearJson` / `clonarPorJson`               | `shared/utils/jsonSeguro.ts`                                |
| `aNumeroDeFormulario` / `aEnteroDeFormulario` | `features/admin/packageFormTypes.ts`                        |

## TanStack Query

### Valores por defecto

`src/app/providers/queryClient.ts`:

| Opción                 | Valor                         | Por qué                                                                                                                                     |
| ---------------------- | ----------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------- |
| `staleTime`            | 60 s                          |                                                                                                                                             |
| `refetchOnWindowFocus` | `false`                       | Sustituyó a cachés hechas a mano que no refrescaban al volver a la pestaña; activarlo cambiaría la carga de la API sin que nadie lo pidiera |
| `retry` (consultas)    | 1 reintento, **nunca en 401** | No hay refresco de token: reintentar un 401 solo lo duplica                                                                                 |
| `retry` (mutaciones)   | `false`                       |                                                                                                                                             |

Las devtools de Query se cargan perezosas y solo en desarrollo.

### Claves de consulta

Todas en `src/shared/api/queryKeys.ts`, jerárquicas para poder invalidar por
prefijo:

```ts
queryKeys.paquetes.all; // ["paquetes"]
queryKeys.paquetes.paginados(params); // ["paquetes", "paginados", params]
queryKeys.paquetes.detalle(codigoUrl); // ["paquetes", "detalle", codigoUrl]
queryKeys.mayoristas.lista(params);
queryKeys.usuarios.perfil; // ["usuarios", "perfil"]
queryKeys.cola.estado;
queryKeys.papelera.tipo("paquetes");
```

Invalidar `queryKeys.paquetes.all` refresca listas, detalle y estadísticas de
una vez. Una clave nueva se añade aquí, no se escribe en línea.

El plugin `@tanstack/eslint-plugin-query` corre en el linter:
`exhaustive-deps` (todo lo que usa la `queryFn` va en la clave),
`stable-query-client`, `no-unstable-deps`, `no-void-query-fn` y el orden de
propiedades, en error.

### Sondeo

`/admin/cola` sondea con `refetchInterval` (`useQueueStatus`, `useQueueStats`,
`useQueueHistory`), condicionado a `enabled` y a la opción de autorrefresco.

## Escrituras: el PATCH lleva solo lo que cambió

Editar un paquete no reenvía el objeto entero. `usePackageSubmit` guarda el
dato original al cargar y, al guardar, `preparePatchPayload(original, actual)`
(`src/shared/utils/patchHelper.ts`) calcula la diferencia campo a campo,
incluidos destinos e imágenes (`analyzeImageChanges`). Si `hasChanges` da
falso, no se envía nada.

Al verificar una edición en el navegador, **hay que mirar el payload del PATCH
en la pestaña de red**: es el punto 9 del smoke manual. Un defecto ahí (por
ejemplo, comparar coordenadas ausentes con `NaN === NaN`) manda campos sin
tocar en cada guardado y no se ve en pantalla.

## Catálogo de endpoints

Extraído de los servicios de `src/shared/api/`. Las rutas `/admin/**` exigen
sesión con rol `admin`.

### Públicos

| Método | Ruta                      | Servicio              | Uso                                     |
| ------ | ------------------------- | --------------------- | --------------------------------------- |
| GET    | `/paquetes/listado`       | `packagesService`     | Catálogo público y sitemap              |
| GET    | `/paquetes/:codigoUrl`    | `packagesService`     | Ficha de paquete                        |
| GET    | `/mayoristas/:clave`      | `mayoristasService`   | Mayorista de un paquete                 |
| GET    | `/contacto`               | `contactService`      | Teléfono, WhatsApp, correo, redes       |
| GET    | `/data/testimonials.json` | `testimonialsService` | Reseñas (archivo estático de `public/`) |

### Sesión y usuario

| Método | Ruta                        | Uso                                          |
| ------ | --------------------------- | -------------------------------------------- |
| POST   | `/usuarios/login`           | Inicio de sesión                             |
| POST   | `/usuarios/logout`          | Cierre de sesión                             |
| POST   | `/usuarios/register`        | Registro                                     |
| POST   | `/usuarios/verify-email`    | Consumir token de verificación (un solo uso) |
| POST   | `/usuarios/forgot-password` | Pedir correo de recuperación                 |
| POST   | `/usuarios/reset-password`  | Fijar contraseña nueva                       |
| GET    | `/usuarios/profile`         | Perfil del usuario actual                    |
| GET    | `/paquetes/mis-paquetes`    | Paquetes visibles para el usuario            |

### Administración

| Recurso    | Rutas                                                                                                                                                                                                               |
| ---------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Paquetes   | `GET/POST /admin/paquetes` · `GET/PATCH/DELETE /admin/paquetes/:id` · `GET /admin/paquetes/stats/overview` · `GET /admin/paquetes/custom/hoteles` · `GET /admin/paquetes/excel/:id` · `GET /admin/paquetes/pdf/:id` |
| Imágenes   | `POST /admin/paquetes/:id/imagenes` · `DELETE /admin/paquetes/imagenes/:imagenId` · `POST /admin/upload/image[s]` · `DELETE /admin/upload/image/:publicId`                                                          |
| Mayoristas | `GET/POST /admin/mayoristas` · `GET/PATCH/DELETE /admin/mayoristas/:id` · `GET /admin/mayoristas/stats/overview`                                                                                                    |
| Usuarios   | `GET /admin/usuarios` · `…/:id` · `…/:id/role` · `…/:id/soft-delete` · `…/:id/restore` · `…/:id/hard-delete` · `GET …/deleted/list` · `GET …/stats/overview`                                                        |
| Cola       | `GET /admin/queue/status` · `GET /admin/queue/stats` · `GET /admin/queue/history` · `GET /admin/queue/storage` · `POST /admin/queue/cleanup`                                                                        |
| Papelera   | `GET /admin/{paquetes,mayoristas,usuarios}/deleted/list` · `…/:id/restore` · borrado definitivo (`…/:id/hard` o `…/:id/hard-delete`) · `POST /admin/cleanup/hard-delete`                                            |

### Servicios de terceros

| Servicio                  | Dónde                                      | Clave                                    |
| ------------------------- | ------------------------------------------ | ---------------------------------------- |
| OpenWeather               | `shared/api/weatherService.ts`             | `VITE_OPENWEATHER_API_KEY`               |
| Pexels                    | `shared/api/pexelsService.ts`              | `VITE_PEXELS_API_KEY`                    |
| Cloudinary                | `shared/services/cloudinaryService.ts`     | `VITE_CLOUDINARY_*`                      |
| Nominatim (OpenStreetMap) | `shared/services/geocodingService.ts`      | sin clave                                |
| Teselas de mapa           | `features/package/components/RouteMap.tsx` | `VITE_ES_TILE_URL` / `VITE_MAPTILER_KEY` |

## Filtros que el backend no sabe hacer

El filtro de precio del panel (`precioMin`/`precioMax`) va en la URL, pero **se
aplica en el cliente**: el backend no lo soporta. Con cualquier otro filtro
activo, `getPaquetes` pide `noPagination=true` y filtra sobre todo el
conjunto; sin ninguno, solo sobre la página visible. Si el backend añade el
filtro, se quita esa rama.
