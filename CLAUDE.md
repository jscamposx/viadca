# Viadca Frontend — Reglas del proyecto

Sitio público + panel de administración de Viadca Viajes (agencia en Durango).
Producción: https://viadca.app (el host `www` devuelve 301 al apex)

**Stack**: Vite 7 · React 19 · react-router-dom 7 (`<Routes>` declarativo) ·
Tailwind CSS 4 (CSS-first, sin `tailwind.config.js`) · axios · framer-motion ·
gsap · leaflet · pnpm.

---

## 1. Arquitectura y estructura

- Arquitectura basada en features: `src/features/<dominio>`.
- `src/shared` **no puede importar nada** desde `src/features`.
- Cada feature expone su API pública **únicamente** por su `index.ts`.
  Nada importa los internos de otra feature.
- Las páginas en `features/<dominio>/pages/` **solo ensamblan** componentes y
  layouts: sin lógica de negocio y sin peticiones HTTP.
  (Excepción documentada: `useSEO` — ver §7.)

## 2. Gestión de estado (cero abuso de useState)

- **Prohibido** `useEffect` + `useState` para fetching de datos. Siempre
  TanStack Query.
- El estado de filtros, búsqueda, paginación y modales se sincroniza con la URL
  (`useSearchParams`). (Excepción: diálogos de confirmación — ver §7.)
- Todos los formularios usan React Hook Form + Zod.
- Zustand solo para estado **global de cliente** (sesión, reserva en curso,
  preferencias). No para caché de servidor.
- No guardes valores derivados en `useState`: calcúlalos en el render.

## 3. Componentes, clean code y naming

- ~150 líneas por componente es un **olor**, no una ley: 150 avisa (`warn`),
  400 es techo duro (`error`). Todo archivo sobre 150 lleva una línea de
  justificación. Descompón hasta que cada pieza tenga **una sola razón para
  cambiar**, y ahí para.
- Naming explícito y consistente: `Dominio + Rol + Modificador`
  (ej. `TripFilterSidebar.tsx`). Los hooks se llaman `use*`.
- **Prohibido** dejar archivos duplicados o viejos (`*Old`, `*V2`, `*Backup`,
  carpetas `old/`).

## 4. Estilos y accesibilidad

- Siempre `cn()` (`clsx` + `tailwind-merge`) para combinar clases dinámicas.
  Nunca template literals con ternarios dentro del `className`.
- `cva` para componentes con múltiples variantes visuales.
- **Prohibido** `<div onClick>`. Usa `<button>`, `<Link>` o primitivas
  accesibles (Radix).
- Toda imagen lleva `alt` descriptivo. Jerarquía semántica: `<main>` único por
  página, `<section>`, **un solo `<h1>` por página**.

## 5. Navegación y SEO

- **Nunca** `window.open` ni `target="_blank"` para navegación interna.
- Todas las rutas salen de las constantes de `src/app/routes.ts`. Prohibido
  escribir un literal `to="/..."` o `navigate("/...")`.
- Cada página pública define su título, meta descripción y Open Graph
  dinámicos (vía `useSEO`). Las páginas de admin y de auth van `noindex`.

---

## 6. Sistema de diseño: GNOME / Adwaita

El diseño sigue el lenguaje de Adwaita (el de Zorin OS), con el azul de marca
como acento. Una rampa de neutro, **un** acento, y color semántico solo para
destructivo / alerta / éxito.

El idioma completo —headerbar, sidebar, boxed lists— se aplica en `/admin`,
donde encaja de forma nativa. El sitio público hereda paleta, tipografía,
radios y planitud, pero **conserva la imagen y el video de héroe a sangre**:
vende viajes, no es un diálogo de escritorio.

### Superficies (valores de libadwaita)

| Token               | Claro             | Oscuro                  |
| ------------------- | ----------------- | ----------------------- |
| `--color-window`    | `#fafafa`         | `#242424`               |
| `--color-view`      | `#ffffff`         | `#1e1e1e`               |
| `--color-headerbar` | `#ebebeb`         | `#303030`               |
| `--color-card`      | `#ffffff`         | `rgba(255,255,255,.08)` |
| `--color-border`    | `rgba(0,0,0,.15)` | `rgba(255,255,255,.15)` |

### Acento y semánticos

- `--color-accent`: **`#0b4fa3`** (azul Viadca, el `theme-color` de
  `index.html`) en claro. En **oscuro va un tinte más claro** de la misma marca
  (~`#5a9fe0`, afinado a ≥4.5:1 contra la superficie): `#0b4fa3` sobre
  `#1e1e1e` es azul oscuro sobre casi-negro y el botón pierde definición. Es el
  único punto donde la marca no se usa literal, y la razón es contraste.
- `--color-destructive`, `--color-warning`, `--color-success`. Nada más.
- **Retirados**: `indigo`, `purple` y la rampa `gray` completa. El neutro único
  es `slate`.
- **Excepción**: los hex de marcas ajenas se quedan tal cual — `#25D366`
  (WhatsApp), `#1877F2` (Facebook), `#FF0000` (YouTube). No son paleta, son
  logos.

### Radios, elevación, tipografía

- Radios: `--radius-sm: 6px` (botones, inputs) · `--radius-md: 9px` ·
  `--radius-lg: 12px` (tarjetas, diálogos) · `--radius-full` (pills).
- **Adwaita es plano**: borde de 1px y divisores. La elevación se reserva a
  diálogos y popovers (`--shadow-dialog`, `--shadow-popover`). No uses
  `shadow-lg`/`shadow-xl`/`shadow-2xl`.
- **Inter, una sola familia** (la de Zorin). Se carga por `<link>` en
  `index.html`. No hay serif de display: si algún día se quiere uno para el
  héroe público, es una decisión deliberada y aparte.
  **Lo vigila `no-restricted-syntax` en error**: `font-serif` no está
  declarado en el `@theme`, así que resolvería a Georgia/Times sin avisar.
  Para añadir un serif hay que declarar el token y quitar esa regla.
- Claro y oscuro por `prefers-color-scheme`, con `color-scheme: light dark`.

### Movimiento: ventanas que se abren

Portado del sistema de movimiento de **"Casa Inteligente"**. Lo que se trajo
no es el aspecto, es el mecanismo: la curva de abrir y cerrar no es un
bezier, es un **muelle integrado numéricamente y emitido como `linear()` de
CSS**. El navegador interpola entre las muestras, así que hay física de
rebote **sin un frame de animación en JavaScript** y sin dependencia de
animación.

`shared/utils/spring.ts` es el generador y **su prueba es la fuente**: los
snapshots en línea son literalmente los valores escritos en el `:root` de
`theme.css`. Si se toca un parámetro de `MUELLES`, la prueba falla y lo que
imprime es lo que hay que pegar en el CSS. El token y su origen no se pueden
desincronizar en silencio.

Hoy lo usan tres cosas: el `Dialog` de Radix, el visor de imágenes y **la
navegación entre páginas** (ver "La forma de navegar", en §10, que es el otro
mecanismo traído del mismo proyecto). Empezando por el `Dialog` —y por tanto
`ConfirmDialog` y `TaskDetailModal`—, que antes aparecía y desaparecía de
golpe. Se engancha
por `data-state`, el atributo que Radix pone en `Content` y `Overlay`, y
**no hace falta nada más**: comprobado leyendo la fuente instalada,
`@radix-ui/react-presence` lee `animationName` y espera el `animationend`
antes de desmontar. Por eso el cierre se ve. Es justo la parte que el
proyecto original resuelve a mano, porque ahí el `<dialog>` nativo se cierra
de golpe y su `useAnimatedDialog` tiene que esperar a `getAnimations()` con
un `flushSync` y un plazo de respaldo. **`LightboxModal` sí necesitó
portar la espera**, y por eso es el caso interesante: es un portal propio,
así que en cuanto `isOpen` pasa a falso el nodo desaparecería y no habría
salida que ver — el mismo problema que el `<dialog>` nativo por otra vía.
La lleva `useCierreAnimado`, la misma pieza que los menús: deja el nodo
montado con la clase de salida, espera a `getAnimations()` y entonces lo
quita. Ahí el **fundido** va al contenedor (que pinta el fondo negro;
escalarlo encogería el rectángulo) y la **escala** al envoltorio de la
imagen, que no tiene transform propio porque el zoom se aplica al `<img>`
de dentro.

Tres cosas de esa espera que conviene no re-descubrir:

- **La clase de salida tiene que estar en el DOM antes de leer.** Sin ella,
  lo que devuelve `getAnimations()` es la animación de **entrada** —sigue ahí
  porque va con `both`— y su `.finished` resuelve en **0 ms**, porque ya
  acabó: la promesa cumpliría de inmediato y la salida no se vería nunca. Lo
  da el ciclo de React: `cerrando` se deriva del render y el efecto que lee
  corre después. El visor lo hacía antes en un manejador, con `flushSync`, y
  dejó de servir cuando "atrás" pasó a cerrarlo: ahí quien cierra es el
  router, no un manejador suyo.
- **El plazo de 400 ms no es hipotético.** Medido por accidente: con el
  panel oculto la animación se estrangula y los 167 ms declarados tardaron
  **1.195 ms**; visible dan 182. Una pestaña en segundo plano es el caso.
- **Se espera solo al contenedor, no al subárbol.** Las dos animaciones de
  salida duran lo mismo (182 y 183 ms), así que acaban juntas. Con
  `{ subtree: true }` entraría cualquier otra animación de dentro, una
  infinita incluida, y el cierre costaría los 400 ms del plazo.

Cuatro cosas que se midieron y conviene no repetir:

- **El `reposo` de 0,008 no es decorativo**, y se me había olvidado al
  portarlo. Con la distancia por defecto (0,0005) el muestreo sigue hasta que
  el muelle se para de verdad y añade una cola de `1, 1, 1.001, …, 1` que
  **nadie ve**: `abrir` daba **467 ms** en vez de 317. Importa porque Radix
  espera el `animationend`, así que la cola se paga en el cierre.
- **`@theme inline` no emite las variables a `:root`**, solo inlinea su valor
  en las utilidades que genera. Declarado solo ahí, un `var(--ease-abrir)`
  desde `animations.css` no resuelve y la animación sale **lineal sin
  avisar**. Comprobado grepeando el CSS del build. Por eso el valor vive en
  `:root` como `--vd-*` y el `@theme` lo aliasa, que es el patrón que
  `theme.css` ya usa con los colores.
- **El centrado y la escala no se pisan, y hay una razón.** Medido en el CSS
  del build: `-translate-x-1/2` de Tailwind 4 emite la propiedad `translate`
  **suelta**, no `transform`. Los keyframes escriben `transform: scale()`,
  que es otra propiedad, así que el navegador compone las dos. Si algún día
  el centrado pasara a `transform`, el keyframe lo pisaría y el diálogo
  saltaría a la esquina al animar.
- **`cn()` necesitaba la escala declarada**, y lo destapó el control de la
  prueba al fallar. Había escrito que entrar y salir sobreviven juntas "por
  tener variantes distintas"; falso. twMerge solo conoce los cinco valores de
  fábrica de `animate-*`, así que `animate-ventana-entra` no entraba en
  ningún grupo y las dos clases se quedaban **sin verse en conflicto** — el
  mismo aviso que ya estaba escrito para `rounded-card`. Ya está declarada.

Dos desviaciones deliberadas del original, las dos por Adwaita: entra desde
`scale(0.96)` con rebote 0,12 y no desde `scale(0)` con 0,25 —la ventana
aparece donde va a estar, no crece desde la nada, que es lo que hace
libadwaita—, y entra también la opacidad, porque aquí el contenido se ve a
través del borde. Volver al original exacto son dos valores en
`animations.css` y uno en `MUELLES`.

Las cuatro clases van al bloque de `prefers-reduced-motion`: con `both`, sin
animación el diálogo aparece entero y opaco, no a `scale(0.96)`.

**Verificado en el navegador** contra `pnpm preview`, porque es lo único que
distingue un `linear()` bueno de uno descartado: las cuatro clases corren
(`playState: "running"`) y el navegador expande la curva a
`linear(0 0%, 0.06 5.26316%, …)`, que es como se sabe que la parseó. En
jsdom no se puede comprobar —no ejecuta CSS, así que `animationName` es
`"none"` y Presence desmonta al instante—, de ahí que las pruebas fijen la
costura y no el efecto.

---

## 7. Excepciones razonadas a las reglas

No son incumplimientos: son decisiones. No las "arregles" sin leer el motivo.

1. **`useSEO` en las páginas.** Llamar
   `useSEO({ title, canonical, jsonLd })` desde una página es, literalmente,
   lógica en una página (regla 1.4). Se permite: los metadatos de una página
   pertenecen a la página, y sacarlos produce un diseño peor.
2. **Los diálogos de confirmación no van a la URL** (regla 2.2). Poner
   "¿estás seguro?" en la query hace que recargar o compartir el enlace reabra
   un diálogo destructivo. Solo se sincronizan los modales que tiene sentido
   enlazar (lightbox, detalle de tarea).
3. **Radix sí, shadcn no.** `shadcn init` genera componentes que asumen tokens
   en variables CSS y un `tailwind.config.js`; aquí Tailwind 4 es CSS-first sin
   archivo de config, y su vocabulario `bg-background`/`text-foreground` sería
   un tercer sistema de color. Se usan tres primitivas Radix sin estilo
   (`dialog`, `dropdown-menu`, `tooltip`) por el comportamiento: focus trap,
   Escape y restitución de foco.
4. **Archivos que se quedan grandes a propósito**: `HotelFinder.jsx` y
   `DestinationImageManager.jsx` son widgets cohesivos de un solo propósito;
   `seoUtils.js` es una librería plana de generadores puros. Partirlos es churn.
5. **Las dos rutas acentuadas no se renombran.** `/recuperar-contraseña` y
   `/restablecer-contraseña` están vivas y **hay correos de recuperación ya
   enviados con esas rutas**. Se guardan como literales acentuados (React
   Router codifica bien) y se agregan alias ASCII, porque los clientes de
   correo codifican la `ñ` de forma inconsistente.
6. **El dominio no se traduce.** Las claves del cable y los nombres de tipo se
   quedan en español (`Paquete`, `Mayorista`, `Usuario`, `rol`, `contrasena`).
7. **Zod permisivo en el borde API.** `parseResponse(schema, data)` usa
   `safeParse`: si falla, reporta y devuelve el dato crudo casteado, para que
   ninguna página en vivo se rompa porque el backend agregó un campo.
   Ojo: `terser` corre con `drop_console: true`, así que **en producción no hay
   consola**; "reportar" no puede ser `console.error`.
8. **`useAuth()` es API pública.** Al separar caché de servidor (query de
   perfil) de sesión de cliente (store Zustand), la forma que devuelve
   `useAuth()` se mantiene idéntica para no tocar sus 17 consumidores en un
   commit atómico.
9. **No instalar Zustand más allá de la sesión.** El estado global de cliente
   real de esta app es la sesión, la preferencia `forceMotion` de `main.jsx` y
   un flujo de reserva que todavía no existe. Agregar stores para parecer
   conforme recrearía la dispersión que estamos quitando.

---

## 8. Comandos

```bash
pnpm install        # node_modules no está versionado
pnpm dev
pnpm lint
pnpm build
pnpm build:gzip     # tamaños comprimidos, para comparar entre fases
pnpm build:analyze
pnpm format         # prettier + orden canónico de clases Tailwind
```

## 9. Lista fija de smoke manual

Sin tests automatizados, esta lista **es** la prueba de regresión. Se re-corre
igual en cada fase, contra un **build de producción** (`pnpm build && pnpm
preview`), no solo en dev: `drop_console`, StrictMode y los chunks lazy solo se
manifiestan ahí.

1. `/` — héroe, carrusel, animaciones de scroll
2. `/paquetes` — filtrar, ordenar y bajar hasta que salgan más tarjetas
3. `/paquetes/<código-conocido>` — galería, mapa, clima
4. `/contacto` — formulario
5. `/preguntas-frecuentes` · `/terminos` · `/privacidad` · `/cookies`
6. `/iniciar-sesion` como admin → `/perfil` → `/mis-paquetes`
7. `/admin` · `/admin/paquetes` (filtrar, ordenar, paginar)
8. `/admin/paquetes/nuevo` — crear
9. `/admin/paquetes/editar/:id` — editar, **revisando el payload del PATCH en
   la pestaña de red**
10. `/admin/usuarios` · `/admin/mayoristas` · `/admin/papelera`
11. `/admin/cola` — polling
12. Una URL inventada → 404
13. Un CTA de WhatsApp y un mapa de Leaflet
14. Desde la fase 2: **cada ruta en claro y en oscuro**
15. Desde la fase 10: **cada ruta a 320×568, 390×844 y 844×390**. El tercero
    es un teléfono en **apaisado**, y no es un capricho: es el único tamaño
    que dispara `md:` teniendo 390px de alto (ver "El apaisado", en §10).

Y la comprobación de lo que un crawler social recibe de verdad. **Hoy
devuelve los OG genéricos de la home, y eso es lo esperado**: no hay
prerenderer (ver la nota de `server-og.js`). Ojo con lo que mide: lo que
responde hoy es el **build de julio** (ver el aviso de despliegue al
principio de §10), así que el `og:url` que sale es `https://www.viadca.app/`,
el del host viejo. Cuando la rama se despliegue seguirá sin haber
prerenderer —eso no cambia— pero el genérico será el del apex. Sirve para detectar el día
que alguien ponga uno, o que esto cambie sin querer. El `-L` importa,
porque `www` redirige al apex:

```bash
curl -sL -A facebookexternalhit https://viadca.app/paquetes/<codigo> | grep "og:"
```

---

## 10. Estado actual

### Nada de esto está desplegado, y conviene leerlo antes que el resto

Todo lo que describe esta sección es el estado de **la rama**, no del
sitio en vivo. Medido, no supuesto:

- **El último commit de `main` es del 25 de julio de 2026**, y `main`
  todavía tiene la canónica fija en `www` y el `telephone` sin sustituir.
  **Cero commits en `main` desde agosto.**
- Producción responde con `last-modified: 27 de agosto de 2026` y es un
  build de ese `main`.
- **Los 86 commits de las nueve fases están solo en
  `fase-9/estado-y-formularios`**, sin pushear y sin mergear.

Así que **cada nota de este fichero que dice "medido contra producción"
midió el build de julio**, no el código de ahora. Eso no invalida las
mediciones —son las que destaparon los defectos— pero sí cambia cómo se
leen: describen lo que el visitante recibe **hoy**, no lo que la rama
arregla.

**Lo que sigue vivo ahora mismo, y que la rama ya arregla**, comprobado
pidiendo el HTML a `https://viadca.app`:

| En vivo hoy                                                                              | En la rama                      |
| ---------------------------------------------------------------------------------------- | ------------------------------- |
| `"telephone": "+52-618-XXX-XXXX"` en el JSON-LD de `TravelAgency`                        | `+52 618 453 7278`              |
| `<link rel="canonical" href="https://www.viadca.app/">` fija, igual en todas las páginas | canónica por página, en el apex |
| `og:url` = `https://www.viadca.app/`                                                     | el apex                         |

El placeholder está en datos estructurados que Google lee, y la canónica
apunta a un host que **301 al apex** — las dos cosas que la fase 1 iba a
cerrar. **No son deuda del repo: están arregladas en el código y
bloqueadas en el despliegue.** Hace falta mergear y desplegar; desde aquí
no hay nada más que hacerles.

**Las nueve fases están completadas.** `src` es TypeScript entero: 264
archivos `.ts`/`.tsx` y **cero `.js`/`.jsx`**, con los tipos del dominio
derivados de 16 esquemas Zod por `z.infer`, no escritos a mano. Los
únicos `.js` que quedan son los cinco de la raíz y `scripts/`, que
corren en Node, no en el navegador.

**Todos los formularios están en React Hook Form + Zod**, el de paquete
incluido. Los esquemas viven en `features/<dominio>/schemas.ts` (auth,
admin, profile), con 242 pruebas en 25 suites.

**`AdminPackagesPage` ya está descompuesta**: 2.062 líneas → 250 de
ensamblaje, repartidas en cuatro hooks (`usePackageFilters`,
`usePackageActions`, `usePackageExport`, `usePendingPackageOperation`) y
nueve componentes `Package*`. El filtro de precio ya va a la URL
(`precioMin`/`precioMax`), aunque **se sigue aplicando en el cliente**
porque el backend no lo soporta: con otro filtro puesto `getPaquetes`
manda `noPagination=true` y entonces filtra sobre todo, y sin ninguno
solo sobre la página visible.

**`usePackageForm` ya está descompuesta**: 1.775 líneas → 148 de
composición, en tres hooks (`usePackageDestinations`, `useHotelImages`,
`usePackageSubmit`) y tres módulos puros (`packageFormMapper`,
`packagePayload`, `packageImages`). Sigue devolviendo 19 claves: `form`
entró donde salió `handleFormChange`.

**Los subformularios del paquete ya están conectados a RHF** — ver
"El formulario de paquete en RHF" más abajo.

**El tsconfig y el linter están endurecidos:** sin `allowJs`, con
`noUncheckedIndexedAccess`, y `typescript-eslint` corriendo con
comprobación de tipos (`recommendedTypeChecked` + `projectService`).

Dos cosas que conviene saber de esa configuración:

- **La familia `no-unsafe-*` está en error, y ya no queda ninguno.**
  Eran **287**. La nota que estaba escrita aquí decía que nacían "casi
  todos" del borde de la API y que cerrarlos era endurecer los esquemas
  Zod. **Medido, eso era falso en los dos tercios.** Un `any` no se
  queda en el borde: entra por un sitio y sale por todos. Los cinco
  sitios eran:
  **`Record<string, any>`** en `patchHelper` (98, el 34%, un archivo que
  no valida ninguna respuesta); **`AxiosResponse<any>`** en los
  servicios, que es `apiClient.get(...)` sin genérico (66);
  **`response.json()`**, que el DOM tipa `Promise<any>`, en
  `cloudinaryService`, `geocodingService`, `pexelsService` y
  `weatherService` (57 — y ahí "endurecer los esquemas Zod" significaba
  **escribirlos**, porque no existía ninguno); **React Hook Form sin
  genéricos**, donde `useController({ name })` y `useWatch({ control })`
  caen en `FieldValues` y devuelven `any` (14); y una cola de
  `location.state` del router, `JSON.parse`, `[...Array(n)]`, `new Map()`
  y tres variables `VITE_*` usadas sin declarar en `vite-env.d.ts` (52).
  Las cinco están cerradas con un lector que estrecha —`esRegistro`,
  `aTexto`, `textoDeEstado`, `parsearJson`, `aNumeroDeFormulario`— o con
  el genérico que faltaba. **Ni un `as` nuevo** salvo los dos de
  `jsonSeguro.ts`, que son `any → unknown` y por eso
  `no-unnecessary-type-assertion` los acepta.
  `parseResponse` sigue devolviendo el dato crudo casteado cuando el
  esquema falla (excepción 7), y eso nunca fue un `any`: es
  `z.output<TSchema>`.
  **Se verificó que la regla dispara en error** con una sonda que se
  borró después.
- **`no-misused-promises` corre con `checksVoidReturn.attributes`
  apagado**, que es lo que typescript-eslint documenta para React: un
  `onClick={async …}` y el `onSubmit={handleSubmit(enviar)}` de React
  Hook Form devuelven promesa por diseño. Eran los 49 hallazgos y
  ninguno era un fallo. Las 40 promesas de fuego-y-olvido
  (`navigate`, `invalidateQueries`, `logout`, `refetch`, los sondeos)
  llevan ahora `void` escrito delante.

**Ojo con `eslint --fix` en este repo.** `no-unnecessary-type-assertion`
le quitó cuatro aserciones que sí cargaban peso, y la de `usePackage`
costó 12 errores de tipo en `PackageViewPage`. La regla no ve el
ensanchamiento de `Paquete` a `PaqueteDetallado` porque la firma de
índice de `z.looseObject` las hace estructuralmente intercambiables —el
mismo mecanismo que arruina un `Omit` sobre esos tipos—. Esa aserción y
el `Promise.reject` del interceptor de axios se quedan con un
`eslint-disable-next-line` y su razón escrita al lado.

`src/shared/utils/aTexto.ts` existe porque 18 sitios hacían
`String(x || "")` sobre un `unknown` del borde de la API: si llega un
objeto, eso pinta `"[object Object]"` en la pantalla.

**Los cinco lectores que cerraron la familia `no-unsafe-*`.** Todos
siguen la misma regla: _lo que no es lo esperado cuenta como vacío_.

| Lector                                        | Dónde                                | Qué estrecha                                         |
| --------------------------------------------- | ------------------------------------ | ---------------------------------------------------- |
| `aTexto`                                      | `shared/utils/aTexto.ts`             | un `unknown` a texto                                 |
| `esRegistro` / `comoArray` / `comoRegistros`  | `shared/utils/esRegistro.ts`         | un `unknown` a objeto o lista                        |
| `textoDeEstado` / `banderaDeEstado`           | `shared/utils/estadoDeRuta.ts`       | el `state` de react-router                           |
| `parsearJson` / `clonarPorJson`               | `shared/utils/jsonSeguro.ts`         | `JSON.parse`, que la librería estándar declara `any` |
| `aNumeroDeFormulario` / `aEnteroDeFormulario` | `features/admin/packageFormTypes.ts` | un campo de dinero o cantidad a número               |

Dos cosas de los dos últimos que no son obvias:

- **`aNumeroDeFormulario` lleva un `|| "0"` que no es decorativo.**
  Reproduce el `parseFloat(valor || 0)` que estaba repartido por
  `PricingForm`: vacío y `null` dan **0**, y un texto que no es número da
  **`NaN`**, que es con lo que ramifican los `isNaN` de alrededor. Sin
  ese `|| "0"`, `null` daría `NaN` y el precio final se quedaría vacío.
- **`useNumericField` restringe su `name`** a las claves del formulario
  que de verdad son numéricas. Antes era un `string` cualquiera y nada
  impedía `useNumericField("titulo")`. La coincidencia se pide en los dos
  sentidos a propósito: con un `extends NumeroDeFormulario` a secas
  entrarían los campos de texto, porque `string | null` sí es asignable a
  `number | string | null`.

**Tres defectos que el tipado destapó en esta pasada**, además de los dos
de `patchHelper`:

1. **`Requirements` pasaba a React lo que llegara.** Si `requisitos` era
   una lista con un objeto dentro, ese objeto iba directo al render. Pasa
   por `aTexto` y los vacíos se descartan, igual que ya hacía la rama de
   texto.
2. **`cloudinaryService` daba por hechos `secure_url` y `public_id`.** El
   tipo `ImagenSubida` los declara obligatorios y nada los comprobaba:
   un 200 sin ellos devolvía `undefined` como si fuera una URL. Ahora
   lanza.
3. **`HotelFinder` tenía una rama inalcanzable.** La clave del mapa de
   hoteles era ``h.place_id || `name:${slug}` || h.id``, y ese `|| h.id`
   no se alcanza nunca, porque `` `name:…` `` es siempre una cadena no
   vacía. Lo señaló el compilador al tipar el `new Map()`. La clave
   estaba además escrita igual en dos bucles.
4. **Un `useEffect` muerto en `RegisterPage`**, encontrado al buscar
   quién escribía la bandera que leía. Muerto por tres lados: **nadie
   escribe `fromRegisterBack`** en todo el repo; su propio comentario
   nombraba otra clave (`fromRegister`); y los enlaces legales que lo
   motivaban abren con `target="_blank"` (la excepción razonada de la
   regla 5.1), así que nunca se _vuelve_ a `/registro`. Decía además "ir
   arriba y enfocar el título" y solo hacía scroll. Borrado, con su
   `useLocation`.

### `exhaustive-deps`: 12 avisos, y tres donde la regla se equivoca

Cerrar esto **no** es añadir la dependencia que falta. En tres de los doce
sitios, añadirla rompe el comportamiento, y en dos de esos el array
incompleto era la única cosa que lo sostenía.

**El patrón del arreglo es un ref al valor vigente**, no un `disable`.
Un efecto que no debe reejecutarse pero sí necesita el valor de ahora
—un temporizador, una animación, una deduplicación— lee por ref.

**Queda un `disable` de esta regla en todo el repo**, el de `useSEO` (ver
abajo), con su razón escrita al lado. El de `HotelFinder` se fue al derivar
su lista con `useMemo`, y el de `useHeaderHeight`, al quitarle el parámetro
`deps`; ese hook ya no existe (ver "El coste de dibujar").
Los dos que había sin razón escrita ya no están. El de `usePapelera`
resultó evitable: el `useCallback` recorría `consultas` para llamar a las
tres `refetch`, y `useQueries` devuelve un array nuevo en cada render.
Desestructurando las tres funciones, las dependencias son exactamente lo
que el cuerpo usa. **Ojo con el paso intermedio**: dejarlas como
`[paquetesQuery.refetch, …]` no basta, porque `paquetesQuery.refetch()`
es una llamada **sobre** `paquetesQuery` y la regla pide el objeto
entero. Hay que sacar la función a una variable.

Los tres donde añadir la dependencia habría sido un defecto:

1. **El temporizador de `Notification`.** `onDismiss` llega como flecha
   en línea desde `AdminLayout` (`onDismiss={() => removeNotification(notif.id)}`),
   así que cambia de identidad en cada render del panel. Con
   `handleDismiss` en las dependencias, el temporizador se reinicia en
   cada uno —y **con dos avisos en pantalla cada uno reinicia el del
   otro**—, así que el aviso no se cierra nunca solo. Arreglado con un
   ref, asignado en un efecto y no en el render, porque mutar un ref
   mientras se pinta no es seguro bajo StrictMode.
2. **La cuenta animada de `/admin`.** `display` no puede entrar: cada
   `setDisplay` de la animación lo cambia, el efecto se reejecuta, el
   guard de `valueRef` lo corta antes de pedir otro frame —pero la
   limpieza del anterior ya llamó a `cancelAnimationFrame`, así que la
   cuenta se congela tras el primer frame—. Ref. `duration` sí entró: es
   un primitivo y reiniciar al cambiarlo es correcto.
3. **El `<head>` de `useSEO`.** Dependía de `JSON.stringify(config)`, que
   es correcto —cada página pasa un objeto literal, así que `config` es
   una referencia nueva en cada render y depender de él reescribiría el
   `<head>` entero— pero la regla no sabe comprobar una expresión dentro
   del array, y en eso tiene razón. Ahora va en una variable, que sí es
   estáticamente visible, y queda **un** `disable` para lo que la regla no
   puede ver: que `config` entra por ahí.

**Dos eran defectos vivos**, los dos del mismo tipo: un efecto que
depende de la _longitud_ de algo cuyo _contenido_ lee.

- **`DestinationImageManager` podía volver a meter una imagen repetida.**
  El callback de Pexels deduplica con `images.some(...)` y dependía de
  `images.length`: con la misma longitud y distinto contenido —cambiar una
  imagen por otra— deduplicaba contra la lista vieja. El ref arregla la
  lectura **y** hace el callback más estable, que importa porque ese
  callback está en las dependencias del efecto de inicialización, el que
  no debe volver a pedir a Pexels.
- **`HotelFinder` tiene la misma forma y ahí no hay defecto**, que es la
  mitad del valor de haberlo medido: la comprobación de fuera lee la lista
  vieja, pero la de dentro del `setAllHotels` —la "triple verificación"—
  reexamina contra `prev`, así que lo único que pasa es un `setState` que
  se descarta. Llevaba un `disable` con eso escrito al lado; hoy la lista se
  deriva y ya no hay ni efecto ni `disable`.

Y dos que eran ruido de verdad: una dependencia que el `useMemo` de
`useNotifications` no usaba, y un `?? []` en `QueueStatusPanel` que creaba
una lista nueva en cada render, así que el memo no memoizaba nada cuando
no había datos (gratis en la práctica, porque reducir una lista vacía no
cuesta, y con datos la referencia sí era estable).

De paso, **`LightboxModal` mezclaba dos cosas en un efecto**: el listener
de teclado y el bloqueo del scroll de la página. Ahora van separados, porque
no duran lo mismo: el teclado atiende mientras el visor está abierto, y el
bloqueo (`useBodyScrollLock`) sigue hasta que acaba la salida. Hay una prueba
que fija que al cerrarlo **la página se desbloquea**.
Ese efecto además llevaba un `eslint-disable` sin razón escrita; ya no
lleva ninguno.

### El apaisado: la app escalaba por ancho y nada más

Medido contra `pnpm preview`, no deducido. Un teléfono en apaisado mide
**844 × 390**: supera el breakpoint `md:` (768px) por el ancho, así que
recibía el tratamiento de tablet —panel decorativo de media pantalla,
titular de 90px, secciones con `md:py-40`— con **390px de alto** para
enseñarlo. Tres cifras de la misma pasada:

| Dónde                            | Antes                                       | Ahora            |
| -------------------------------- | ------------------------------------------- | ---------------- |
| `<h1>` de la home                | 90px                                        | **42px**         |
| Peor relleno vertical de la home | 320px (**82 %**)                            | 128px (**33 %**) |
| `/iniciar-sesion`                | pie absoluto encima del campo de contraseña | en flujo         |

En la home, el titular **solo** se comía la pantalla entera y los dos CTA
caían fuera; ahora el botón inferior cierra en 383 de 390.

**`md:` no miente: describe la mitad del dispositivo.** Por eso la salida no
fue poner un `corto:` encima de cada `md:` y confiar en la cascada —el orden
en que Tailwind emite las variantes no está escrito en ningún sitio— sino
declarar **una sola condición** que diga lo que de verdad se quiere:

```css
@custom-variant amplio (@media (min-width: 48rem) and (min-height: 34rem));
@custom-variant corto (@media (max-height: 34rem));
```

`amplio` es "ancho de tablet **y** alto suficiente", y sustituye al `md:` en
los sitios donde el diseño asume dos paneles: los **6 paneles decorativos de
auth** con sus 6 padres, los **12 pies** (el absoluto y el de flujo, que son
excluyentes) y el salto de escala tipográfica del héroe. `corto` solo recorta
relleno vertical, en 7 sitios de la home.

El corte en **34rem (544px)** separa el teléfono apaisado más alto que existe
(~540px, los plegables) de un iPad en apaisado (768px). Una ventana de
escritorio baja también cae en `corto`, y ahí el ajuste es igual de correcto.

**Los controles son la mitad del valor**: a 768×1024 el panel sigue midiendo
384px y el pie absoluto sigue en `block`; a 1280×800 el `<h1>` sigue en 90px
y el relleno máximo en 320px. Las variantes no tocan **nada** por encima del
corte, y eso está medido, no supuesto.

### `100vh` no es la pantalla, y eran 48 sitios

`min-h-screen` es `min-height: 100vh`, y en un navegador móvil `100vh` es el
viewport **con la barra de direcciones escondida**. Es decir: siempre más
alto que lo que se ve, así que la página arrastra un scroll fantasma y da un
salto cuando la barra se pliega. Es el defecto que no se ve desde un
escritorio, y por eso sobrevivió nueve fases.

Cambiados a `dvh`: **48 `min-h-screen`**, los 6 `min-h-[calc(100vh-80px)]` de
auth, el `h-screen` de la barra lateral de admin, los `max-h-[85vh]`/`[70vh]`
de `TaskDetailModal` y `LightboxModal` —un diálogo más alto que el viewport
visible es peor que uno corto— y el `md:h-[92vh]` de `Features`.

**Tres se quedan en `vh` a propósito, y hay que saber por qué**: el
`h-screen` de `Hero.tsx:287` es el **trigger del pin de ScrollTrigger**
(`end: "+=200%"`, `pin: true`), su tween anima a `height: "100vh"` y su
compañero es `lg:h-[80vh]`. GSAP cachea las medidas y aquí **no hay
`ScrollTrigger.refresh()` en resize**, así que con `dvh` el pin derivaría
cada vez que la barra del navegador se pliega. Si algún día se añade el
refresh, los tres se pueden mover juntos.

### El desborde del FAQ: 408px en un teléfono de 320

A 320px, `/preguntas-frecuentes` se llevaba el layout a **408px** —página
más ancha que el dispositivo— y era la **única** ruta del barrido que lo
hacía. Apagar la tira de chips de categorías devolvía el viewport a 320, así
que la causa estaba localizada. Lo que no es obvio es **dónde va el arreglo**,
y se midió probando las cuatro opciones:

| Prueba                              | Resultado              |
| ----------------------------------- | ---------------------- |
| `min-w-0` en la tira de scroll      | 408                    |
| `min-w-0` en su envoltorio          | 408                    |
| **`min-w-0` en el item de rejilla** | **320**                |
| `overflow-x: hidden` en la rejilla  | 320 (tapa, no arregla) |

El item de rejilla computa `min-width: auto`, y eso **ignora** que la tira de
dentro ya tenga `min-width: 0`. El arreglo va en el ancestro, no en el
elemento que desborda. Control: la tira **sigue deslizando** (756px de
contenido en una caja de 288), así que no se arregló rompiendo el carrusel.

Las otras 13 tiras de `overflow-x-auto` se auditaron: las cuatro del panel
cuelgan de `<div>` de bloque, no de items de rejilla o flex, así que el
`min-width: auto` no les aplica. **Eso es estructura, no medición** — en el
panel no hay credenciales en este entorno.

#### Cuatro trampas de método, las cuatro sufridas en esta pasada

- **Un detector de desborde que salta lo que hay dentro de `overflow-x:
  hidden` no detecta nada.** La primera versión trataba cualquier ancestro
  con overflow como scroll intencional, y `main` de la home lleva
  `overflow-x-hidden`: daba "0 culpables" en toda la app. Hay que separar
  `auto`/`scroll` (intencional) de `hidden` (**recorta**, que es otro defecto,
  no una ausencia de defecto). Y la clasificación mira **todos** los
  ancestros: con el primero que aparezca, las imágenes de un carrusel salen
  como "recortadas" por el marco de su tarjeta.
- **`grep -c` sobre el CSS del build cuenta líneas, y el build es una sola
  línea.** Dio "1 amplio" y pareció que la variante no había emitido nada.
- **El minificador quita el espacio**: se busca `min-height:34rem`, no
  `min-height: 34rem`. Las dos cosas juntas me hicieron dar por muerto un
  `@custom-variant` que estaba emitiendo sus ocho utilidades.
- **`getComputedStyle` de un hijo dentro de un padre a `display: none`
  devuelve los valores del hijo.** El peor relleno de `/iniciar-sesion`
  (96px) salía del panel decorativo **oculto**. Hay que filtrar por la
  cadena de ancestros, igual que ya estaba escrito para el detector de
  contraste.

**Sin verificar, a propósito**: el panel de admin (sin credenciales) y la
ficha de paquete (sin backend). Y medido pero **no** cambiado: hay objetivos
táctiles por debajo de 24px —los enlaces del pie dan 20px de alto—, que es
accesibilidad, no responsividad, y tocarlo es una decisión de diseño aparte.

### La forma de navegar: se espera, y luego se mueve

Portado de "Casa Inteligente", y es el cambio del que dependen los dos
siguientes apartados. La navegación ya no es un fundido entre páginas: **la
página nueva crece desde la superficie que pulsaste** y, al volver, se encoge
de vuelta a ella. Es la transición de contenedor de libadwaita.

Vive en tres piezas:

- **`app/perezosa.tsx`** — el registro de rutas perezosas. Cada una se apunta
  **con su patrón de ruta**, no solo con su cargador, porque la navegación
  necesita poder preguntar "¿qué chunk atiende este pathname?".
- **`app/navegacionAnimada.ts`** — el movimiento. Los keyframes **no** están
  en CSS: el rectángulo de origen cambia en cada navegación, así que se
  calculan y se aplican con la Web Animations API **sobre los
  pseudo-elementos** (`::view-transition-old(root)` / `-new(root)`), que es lo
  único que acepta keyframes al vuelo.
- **`app/useNavegacionAnimada.ts`** — el orden de las cosas.

**Ese orden es la pieza que importa**, y es lo que quita las pantallas de
carga. Lo que se pinta no es la ubicación del router: es `mostrada`, que va un
paso por detrás. Entre las dos pasan dos cosas, en este orden:

1. se mide la superficie pulsada **con la página vieja todavía en pantalla**,
   porque es ahí donde está la tarjeta;
2. se espera el chunk de la ruta que viene.

Y solo entonces se cambia de página, dentro de la transición. Mientras se
espera, el visitante sigue viendo la página anterior **completa y usable**.
Es lo que hace `useRoute` en el proyecto original con su
`await preloadRoute(...)`, y por eso allí el fallback de ruta casi nunca se ve.

El coste, asumido a propósito: con el chunk frío la navegación tarda lo que
tarde la red **sin dar señal**. Las rutas públicas se precargan en tiempo
ocioso, así que en la práctica ya está; y un destello de 306 ms era peor que
una espera de 30 que nadie nota.

Cinco cosas que se midieron y conviene no re-descubrir:

- **El guard de "misma página" no es optativo.** Escribir un filtro en la URL
  es una navegación. Sin esa salida, **cada tecleo del buscador de
  `/paquetes` correría una transición de página entera**. Comprobado en el
  navegador: con un parámetro escrito a mano, cero animaciones de transición.
- **El CSS tiene que apagar el fundido del navegador.** Sin
  `animation: none` en los tres pseudos de `root`, ese fundido se ve **además**
  del movimiento, y lo que se percibe es un parpadeo gris en medio.
- **Al volver, la página que se va tiene que ir encima** (`z-index: 1` sobre
  `::view-transition-old(root)`). Se está encogiendo hasta caber en una
  tarjeta de la página que llega, así que con el orden de pintado por defecto
  no se vería.
- **El origen del retroceso se mide después de actualizar el DOM.** La
  tarjeta a la que hay que encogerse está en la página que todavía no se ha
  pintado, así que esa medición va dentro del callback de
  `startViewTransition`. Para el avance es al contrario.
- **El fundido va atado al recorrido del muelle, no al reloj.** Empieza
  cuando el muelle lleva el 70% del camino, con `alcanza()`. Programarlo en
  milisegundos haría que con rebote se adelantara o se retrasara.

Y una trampa de medición: `superficieVisible` descarta un enlace fuera de
pantalla y cae en un rectángulo centrado. La primera prueba pulsó una tarjeta
a `top: 3592` y midió **el respaldo**, no la tarjeta — correcto, pero no era
lo que se quería probar. Con la tarjeta a la vista el recorte sale exacto:
`inset(145.172px calc(100% - 376px) calc(100% - 739.828px) 56px)` contra un
rect de `top 145.172 / left 56 / right 376 / bottom 739.828`.
El radio cae en `RADIO_MINIMO` porque la tarjeta computa `border-radius: 0`
—lo lleva un hijo—, que es justo para lo que existe ese suelo.

**`AnimatePresence` y `PageTransition` ya no están**, y con ellos se fueron
`easings.ts` y `ScrollToTop`. Tres consecuencias:

- El movimiento de página lo hace la transición de vista, que no necesita
  mantener el árbol viejo montado. Tenerlos a la vez costaba el destello de
  306 ms descrito abajo.
- El scroll se coloca **dentro** de la transición. Si se hiciera en un efecto
  de después, la página nueva se fotografiaría con el scroll de la vieja y
  luego saltaría.
- De las 15 páginas que usaban `PageTransition`, 14 le pasaban un envoltorio
  **sin clase**, así que quitarlo no mueve nada. La excepción es
  `PackageViewPage`, que le pasaba `min-h-screen bg-window` y se queda con un
  `<div>` normal.

#### El destello que esto cerró: no era la red, y costó cuatro intentos

Queda escrito porque tres de los cuatro intentos parecían la respuesta
obvia. `RouteFallback` —un spinner a pantalla completa— se veía **306 ms** al
pulsar un enlace. Medido con un `MutationObserver` contra `pnpm preview`.
Tres hechos lo explicaban: duraba lo mismo con el chunk precargado que sin él;
aparecía **una sola vez por ruta** (la segunda visita daba 0); y desaparecía
del todo si se quitaba `AnimatePresence`.

Juntos dicen qué era: `React.lazy` **siempre** suspende la primera vez que se
renderiza, aunque su módulo ya esté en memoria, y esa suspensión hacía que el
`Suspense` de fuera reemplazara el `AnimatePresence` entero.

Lo que **no** funcionó: `useDeferredValue` sobre la ubicación (307 y 303 ms);
precargar los módulos a secas (309 ms, porque `lazy` tiene su propia caché); y
mover el `Suspense` dentro de `AnimatePresence` (306 y 303 ms).

Lo que sí: que `perezosa` **deje de pasar por `lazy`** en cuanto la precarga
resuelve (se elige una vez por montaje, en `shared/utils/conPrecarga`). Medido 0 ms en las cinco rutas públicas probadas, con los 11 chunks
de página todavía separados. De propina, la animación de salida de página
**no llegaba a verse** en una primera visita; con esto sí corría (medido
`translateY(-0.16px)` → `-3.17px`) — y hoy ese movimiento lo hace la
transición de vista.

El panel de admin queda fuera de la **precarga ociosa** a propósito: son los
chunks más grandes y solo le sirven a quien va a entrar. Sí entra en la espera
al navegar, como todo lo demás.

### El tema oscuro elegido a mano: la página no pintaba su fondo

El defecto más caro de esta pasada, y lo interesante es **por qué ningún
barrido anterior lo vio**.

`html`, `body` y `#root` eran transparentes —está escrito tres apartados más
abajo como un hecho del detector— y el primer fondo pintado era un `<main>`
con **`bg-card`**, que en oscuro es `rgba(255,255,255,.08)`. Es decir: el
fondo de la página lo ponía el **lienzo del navegador**, no la página.

Mientras el tema venga de `prefers-color-scheme`, eso funciona: el lienzo ya
es oscuro. **El selector de apariencia rompió esa suposición.** Un visitante
con el sistema en claro que elige "Oscuro" se queda con el lienzo **blanco** y
los tokens oscuros. Medido contra el build: el `bg-card` de página compone a
**blanco puro** y el texto claro encima da **1,00:1**. Invisible, literal.

El arreglo son tres líneas en `theme.css` —`html, body { background-color:
var(--color-window) }`— y el mismo par pasa a **9,59:1**. Verificado también
al revés: componiendo contra un lienzo blanco a mano, el valor viejo sigue
dando 1,00, así que el aprobado no es un aprobado falso.

De paso se corrigió la causa de fondo, que es un mal uso de token: **ocho
páginas usaban `bg-card` como fondo de página entera**. Una tarjeta
translúcida no es una superficie de ventana; para eso está `bg-window`, que es
opaco en los dos temas. En `HomePage` llegaban a apilarse dos `bg-card`, uno
dentro del otro.

**La lección de método**, que es la de siempre en este archivo con una vuelta
de tuerca: el barrido de modo oscuro medía con el tema **del sistema**, así
que medía justo el caso en el que el defecto no aparece. Una pantalla no se
mide en el estado en que la dejaste: se mide en los estados que el usuario
puede alcanzar. Desde que hay selector, "oscuro" y "oscuro elegido con el
sistema en claro" son **dos estados distintos**.

### El puntero: Tailwind 4 lo quitó y nadie lo repuso

Decenas de botones de toda la app se veían como texto muerto al pasar el
ratón. No era una clase olvidada en un componente: **Tailwind 3 ponía
`cursor: pointer` sobre `button` en su preflight y Tailwind 4 lo quitó**, y el
valor por defecto del navegador es la flecha. Comprobado en el CSS del build:
el preflight emite `appearance: button` y ningún `cursor`, y en el repo no
había ninguna regla que lo repusiera.

Va como **una** regla base en `index.css`, no como un `cursor-pointer` en
doscientos sitios. `:disabled` y `[aria-disabled]` quedan fuera: anunciar con
el puntero que algo se pulsa cuando no se pulsa es mentir.

### Logos monocromos en oscuro: medido sobre los píxeles, no a ojo

El logo de Viadca y los de partners desaparecían en oscuro. La pregunta no era
_si_ aplicar un filtro, sino cuál, y eso se decidió leyendo el archivo:
`viadcalogo.avif` es **29,5% azul de marca y 22,8% casi-negro** sobre
transparencia; los de partners son **99,9% negro puro**.

Ese casi-negro contra la headerbar oscura da **1,00:1**. Con
`invert(1) hue-rotate(180deg)`, medido aplicando el filtro en un canvas y
muestreando el resultado:

|                  | sin filtro | `invert + hue-rotate` | `brightness(0) invert(1)` |
| ---------------- | ---------- | --------------------- | ------------------------- |
| las letras       | **1,00:1** | **7,25:1**            | 11,58:1                   |
| el azul de marca | 3,61:1     | **3,61:1 (idéntico)** | — (desaparece)            |

Gana el del medio y no el del contraste más alto: un cian invertido y girado
180 grados **vuelve a sí mismo**, así que el azul de marca sale intacto,
mientras que `brightness(0) invert(1)` pinta el logo entero de blanco. Más
número a cambio de borrar la marca.

Un gris o un negro puro no tienen tono, así que el giro no les hace nada: por
eso la **misma** clase sirve para los dos casos, el logo mixto y la silueta
negra.

### Varios acentos, y por qué no rompe "un solo acento"

La regla 6 dice "una rampa de neutro, **un** acento". Sigue siendo cierta: lo
que hay ahora son **ocho juegos alternativos del mismo token**, y en una visita
dada hay uno activo. Lo que cambia es cuál, no cuántos. Es el modelo de GNOME
47, que es de donde salen los tonos.

**Ningún valor se eligió a ojo**, porque las restricciones de los cuatro
tokens no son la misma: `accent` en claro es texto sobre blanco, `accent-bg`
lleva texto blanco **encima**, y `accent` en oscuro es texto sobre `#242424`.
Cada uno se calculó buscando la luminosidad que alcanza su objetivo, y se
verificó después en el navegador sobre el CSS del build: el verde en oscuro da
**5,49:1** de texto sobre la ventana y **4,58:1** de blanco sobre el relleno.

Dos cosas del mecanismo que no se pueden mover sin romperlo en silencio:

- **`viadca` borra el atributo en vez de escribir su nombre**, igual que
  `sistema` en el tema. Así el azul de marca es lo que declara el `:root` y no
  depende de que exista un bloque para el valor por defecto. Hay una prueba que
  lo fija.
- **El orden de los tres grupos de bloques es parte del mecanismo.** El claro
  `:root[data-acento]` tiene la misma especificidad que
  `:root[data-theme="light"]` y tiene que ir después; los dos de oscuro suben
  especificidad para ganarle a su vez. Mover uno deja un tema pintando el
  acento del otro, sin aviso.

La muestra de color de cada botón va en `style` y no en una clase: son valores
de dato, no de diseño, y Tailwind no puede generar una utilidad por hex de una
lista. Es el mismo caso que los hex de marcas ajenas que la sección 6 exceptúa.

### Menús que se despliegan al apuntar

Portado de "Casa Inteligente". Tres cosas que no son obvias:

- **El cierre lleva retraso y la apertura no.** Entre el botón y el popover hay
  el hueco del margen, así que al bajar el puntero se sale un instante: sin
  retraso el menú se cierra justo cuando el usuario va a entrar en él.
- **Los manejadores van en el envoltorio**, no en el botón, para que el popover
  cuente como "apuntado" y moverse a una fila no dispare un `leave`.
- **`pointerType: "touch"` no abre nada.** En táctil no hay hover: el primer
  toque sería a la vez apuntar y pulsar, y el menú se abriría sin que nadie lo
  pida. Hay dos pruebas, una por tipo de puntero.

La salida se ve porque `useCierreAnimado` mantiene el nodo montado mientras
dura, igual que en el visor de fotos (ver "Movimiento", en la sección 6).

### Precargar al apuntar, y el origen de vuelta en toda tarjeta

Dos ajustes a la navegación de la sección anterior.

**`usePrecargaAlApuntar`** adelanta, al pasar el ratón por un enlace interno,
el chunk de su ruta y las imágenes diferidas que hay dentro. La segunda es la
que se ve: las tarjetas llevan `loading="lazy"` a partir de la tercera, así que
la transición recortaba la página nueva al rectángulo de una tarjeta **vacía**.
Va por delegación en el documento, no con un `onMouseEnter` por componente, así
que vale para todo enlace sin tocar ninguno. **Medido con control**: la tarjeta
apuntada pasa a `eager` y carga; una idéntica sin apuntar sigue diferida y sin
cargar.

**`data-superficie` en cuatro tarjetas más** (`/paquetes`, recomendados, y las
dos del panel). Donde el `<Link>` es un "Ver más" pequeño dentro de la tarjeta,
la transición salía de **ese botón**. Medido en `/paquetes`: el enlace es de
**72×20** y el `<article>` de **340×396**. Con el atributo, el recorte aplicado
—`inset(65px calc(100% - 404px) calc(100% - 460.5px) 64px round 16px)`— es
idéntico al rectángulo de la tarjeta.

**Ojo con cómo se mide esto, que es una trampa ya documentada y en la que volví
a caer**: pulsar la primera tarjeta del DOM mide el **respaldo centrado**
—`512×344` con `round 28px`, que es `PROPORCION_DE_RESPALDO` por el viewport—
porque `superficieVisible` descarta lo que está fuera de pantalla. Hay que
pulsar una tarjeta **a la vista**, o lo que se verifica es el camino
equivocado.

### Cero pantallas de carga, y cómo se decidió qué era una

No hay ni un `animate-spin` en todo `src` —comprobado también en el DOM del
build, no solo por grep— ni un solo esqueleto. Esto se puede hacer **porque**
la navegación espera: la página vieja cubre el hueco que antes tapaba un
fantasma.

Así quedó el 10 de diciembre. Desde el 17 hay tres excepciones: laten mientras
llega su dato las fichas de cifras de `/admin` y las tarjetas de la portada, y
gira el icono de "Actualizar" del panel.

**Borrados**: `RouteFallback`, `Loading`, `FormSkeleton`, `PackageSkeleton`,
`PackageListSkeleton`, `FaqPageSkeleton` (que ya no tenía importadores),
`DestinationCardSkeleton`, los `renderSkeletonCards` de `/admin/usuarios` y
`/admin/mayoristas`, el `SkeletonCard` de `/admin`, el overlay "Cargando
imágenes..." del carrusel, y las reglas `.skeleton-shimmer` y
`.stat-refresh-shimmer` del CSS. El `Suspense` que queda lleva
`fallback={null}`.

**Tres patrones de reemplazo**, porque "quitarlo" no siempre es poner `null`:

1. **Un bloque entero que era solo el fantasma** → `null`. Es el caso de las
   listas y las fichas.
2. **Un número que llega tarde** → el hueco se queda, **vacío y con su ancho
   fijo**. Poner `null` ahí encoge el chip y luego lo estira cuando llega el
   dato: se cambiaría un fantasma por un salto de layout. Son los contadores
   de `/admin/usuarios` y `PackageStatsChips`.
3. **Un spinner junto a un texto que ya decía lo que pasaba** → se va el
   spinner y se queda el texto ("Guardando...", "Iniciando sesión..."), con el
   `aria-busy` que esos botones ya traían.

**Lo que NO se quitó, y por qué.** Hay 31 `animate-pulse` vivos y, salvo los de
esas excepciones, **ninguno es una carga**: son puntos de 4 px que laten junto a
un título, insignias y destellos decorativos. Casa Inteligente hace lo mismo —un
ventilador que gira mientras está encendido, un icono de sincronía girando
mientras comprueba—, así que la distinción es la del proyecto original:
**animación de estado sí, animación de espera no.** Y el `aria-busy` del `<img>`
que está cargando se queda: es invisible, es exacto, y no es una pantalla de
carga.

**Ojo con el método, que falló dos veces en esta misma pasada.** Un grep de
`animate-pulse` con `-B4` **no** encuentra el fantasma cuyo `isLoading ?` está
seis líneas más arriba: así se escaparon `PackageStatsChips` y `PapeleraPage`,
y aparecieron al barrer por "cualquier cosa atada a una bandera de carga" en
vez de por la clase. Y al revés: `AdminConfigPage` salió en el primer
inventario y **nunca tuvo pantalla de carga** —era el icono de su botón
"Recargar"—, igual que un grep de "Loading" daba 18 archivos de los que 17
eran `isLoading` de TanStack Query. **La verificación que vale es contar
elementos en el DOM del build**, y así se cerró: 0 `animate-spin`, 0
`aria-busy`, 0 fallbacks en el recorrido.

Dos sitios conservan su forma por razones que no son de carga:
`ProtectedRoute` devuelve `null` mientras comprueba el acceso (un esqueleto
ahí sería inventarse la página que viene detrás), y el hueco de carga diferida
de `OptimizedImage` mantiene su `aspect-ratio` **sin** `aria-busy` ni fondo
gris: reservar sitio no es anunciar una espera, y un `aria-busy` sobre una
caja que ya no enseña nada anuncia una carga que el ojo no ve.

De paso cayó un defecto: `refreshingVisual` en `/admin` se ponía a `true` y la
línea siguiente llamaba a `window.location.reload()`, así que el estado no
alcanzaba a hacer nada. Su único consumidor era el barrido de brillo de las
fichas, y ese barrido además animaba un `@keyframes` que ya no existía.

### El coste de dibujar: medido antes de tocar nada

Medido con trazas del navegador sobre builds de producción, con el original y
el cambio intercalados en la misma pasada. Escritorio es 1280×900; móvil,
390×844.

| Qué                                                   | Antes      | Ahora    |
| ----------------------------------------------------- | ---------- | -------- |
| GPU al recorrer el héroe, escritorio                  | 439 ms     | 239 ms   |
| GPU al recorrer el héroe, móvil                       | 257 ms     | 180 ms   |
| Estilo al recorrer el héroe, móvil                    | 194 ms     | 30 ms    |
| Fotogramas perdidos en ese recorrido, escritorio      | 32         | 20       |
| Tarea más larga del primer scroll, escritorio         | 49 ms      | 18 ms    |
| Tarea más larga del primer scroll, móvil con CPU a ¼  | 112 ms     | 62 ms    |
| Recálculos de estilo en 2 s, quieta y sin ver el pie  | 100–121    | 0–1      |
| Tarea más larga al abrir la ficha de paquete, CPU a ¼ | 527 ms     | 232 ms   |
| Bloqueo al bajar por la ficha, escritorio con CPU a ¼ | 329–348 ms | 46–53 ms |
| JavaScript al bajar por la ficha, escritorio          | 839 ms     | 285 ms   |

Las causas, y lo que se rompe si se deshacen:

1. **Una animación CSS infinita no es gratis, se vea o no.** React escucha
   `animationiteration` en la raíz, así que cada vuelta de cada una despierta al
   hilo principal. Los 25 `animate-pulse` del pie recalculaban el estilo unas 50
   veces por segundo en todas las páginas con pie; bloqueando ese oyente, cero, con
   las 25 corriendo. Ahora laten solo a la vista, con `useEnVista`, y ahí cuestan
   lo mismo que antes. `content-visibility` también las paraba, pero obliga a
   estimar el alto del pie: en móvil la barra de progreso de `/paquetes` salía
   adelantada.
2. **Una variable CSS escrita en `<html>` recalcula la página entera.**
   `--unified-nav-height` se reescribía en cada fotograma mientras la cabecera
   se encogía: casi la mitad del coste de estilo al bajar por `/terminos`. Ya no
   existe: el menú móvil cuelga de la cabecera (`top-full`) y quien necesita el
   alto lo lee en el momento.
3. **El pin y el `scrub` del héroe van en dos `ScrollTrigger`.** En uno solo,
   cada `refresh()` renderiza la animación hasta el final y de vuelta, por si
   moviera el elemento fijado. Esta mueve a sus hijos. Los dos llevan
   `refreshPriority`: al volver a la portada se crean después que los de las
   secciones, y sin él esas entradas corrían 2.250 px antes, sin verse.
4. **Lo que cambia de tamaño en cada fotograma arrastra lo que lleva dentro.**
   En el héroe crecen la caja del vídeo y el panel, y con ellos se repintaban un
   póster que el vídeo ya tapaba y una capa de texto a pantalla completa, y se
   recolocaba un párrafo línea a línea. El contenido mide ahora desde el
   principio lo que medirá al final, y el panel lo destapa.
5. **Las secciones de debajo del héroe entran de una en una**
   (`MontajeEscalonado`). Juntas eran la tarea más larga de la portada, justo en
   el primer gesto de scroll. Van en **un solo trozo y sin `lazy` por sección**:
   con ocho `lazy` tardaban 2,8 s, porque cada tanda volvía a enseñar el
   `fallback` y React tarda 300 ms en retirarlo. Cuando lo que falta es la altura
   entran de golpe: con un `#ancla`, al volver a una portada a medias, o con una
   tecla si el trozo ya está, que Fin baja hasta donde llegue la página.
6. **Lo que cambia en cada fotograma no es estado de la página.** La ficha de
   paquete guardaba en su raíz la posición del scroll y la foto del carrusel, que
   pasa sola cada ocho segundos: cada cambio recalculaba la ficha entera, mapa
   incluido. Ahora la barra y la portada son piezas aparte (`PackageTopBar`,
   `PackageHero`), el carrusel ya no avisa de cada foto y el paralaje se escribe
   directo en el elemento, con `useParalaje`. La dirección cuenta igual: la foto
   abierta en el visor va en ella, y leyéndola en la página, cada foto recalculaba
   la ficha y reescribía el `<head>`, que lleva la hora. Con lo que se ve en un
   `memo` (`Ficha`), en un teléfono con la CPU a ¼, abrir una foto baja de 120 a
   79 ms y pasar a la siguiente, de 71 a 42.
7. **El primer `Intl` con `es-MX` de cada visita cuesta 13–34 ms, y unos 55 con
   la CPU a ¼**, y da igual cuál sea: un número, una fecha o un día de la semana.
   Quitar solo uno pasa el coste al siguiente. Por eso los precios, las fechas y la
   hora que lee el visitante se escriben a mano (`priceUtils`, `dateHelpers`), y
   sus pruebas los comparan con `Intl`. Quedan con `Intl` la pastilla del filtro de
   precio de `/paquetes` y el "Miembro desde" de `/perfil`.
8. **La ficha entra por tandas y en el orden del documento.** Con varios
   `MontajeEscalonado` en paralelo, la tarjeta del precio entraba antes que las
   secciones que lleva encima y saltaba con cada una: CLS de 0,356 al bajar nada
   más abrir, en un teléfono. Anidados, el de fuera espera al de dentro. Y la
   portada entra a la vez que la primera sección: si no, la barra de scroll sale
   un fotograma tarde y corre el título 7 px. Entra de golpe si hay un scroll que
   recuperar, con una tecla, y si en dos segundos no llega ningún fotograma: en
   una pestaña de fondo el navegador no los pinta.
9. **Cargar Leaflet y crear el mapa caían juntos en plena bajada**, a unos 100 ms
   cada cosa con la CPU a ¼. Su código se pide ahora en un rato libre, salvo con una
   red lenta (`RouteMapDeferred`). Y el mapa usa la fuente de la app: `index.css` ya lo
   decía, pero `leaflet.css` llega después y ganaba, y en Linux buscar sus fuentes
   de sistema alargaba su layout de 12 a 39 ms.

**Se probó y no compensa**: quitar el `backdrop-blur` de las tarjetas de la ficha
(la GPU sube de 190 a 208 ms), parar el paralaje cuando la portada ya no se ve,
cambiar la lectura de `scrollY` de `useScrolledPast` por un
`IntersectionObserver`, y aislar el mapa con `contain-strict`. No bajan nada que
se distinga del ruido.

**Elegir el componente una vez por montaje destapó otra cosa.** `conPrecarga` lo
hace para no desmontar la página a media escritura, y ese desmontaje era lo único
que limpiaba la ficha al pasar de un paquete a otro. Por eso su ruta lleva `key`.

Seis trampas del banco de pruebas, todas sufridas:

- **El vídeo del héroe puede estar muerto y no se nota**: se ve el póster y las
  cifras salen buenas. Aquí hace falta `--disable-accelerated-video-decode`.
- **El layout de la primera carga engaña en Linux**: 248 ms en un proceso nuevo
  y 21 ms en la carga siguiente. Es la búsqueda de fuentes del sistema.
- **El gesto táctil sintético de CDP no desplaza.** Hay que mandar los eventos
  de un dedo, con `Input.dispatchTouchEvent`.
- **Dos scripts con el mismo puerto de depuración se controlan el navegador
  mutuamente**, y lo que sale son fallos que no existen.
- **Una tarea larga suelta suele ser la máquina, no la página.** Se intercalan
  las corridas, se comparan medianas y se anota la carga del equipo.
- **Una ficha sin sus datos mide la pantalla de error**, y sale rapidísima. Hay que
  servirle las respuestas de la API, grabadas.

**Lo que queda está en la carga**, no en el dibujado. Con la CPU a ¼ la portada
gasta unos 360 ms en JavaScript: 124 son React, unos 65 son cargar axios y Zod
para pedir los datos de contacto, y 27, `tailwind-merge` al arrancar. En la ficha
queda crear el mapa: unos 90 ms, una vez por visita, al acercarse. Medido solo en
Chromium.

### Contar `<h1>` con grep no cuenta `<h1>` pintados

Al medir lo anterior salieron seis archivos con más de un `<h1>`, que la
regla 4.4 prohíbe y que la fase 5 decía haber cerrado. **Medido, no hay
ninguna infracción**, y el error estaba en el método:

- **`AdminNav` no tiene dos `<h1>`: tiene dos menciones dentro de un
  comentario** que explica que se quitaron. El grep contaba texto de
  comentario.
- Los cuatro de auth son **el mismo texto a dos tamaños** (`text-2xl`
  móvil / `text-3xl` escritorio), y los de `ForgotPasswordPage` son dos
  estados × dos anchos. A cualquier ancho se pinta uno: medido en el DOM,
  `/registro` tiene dos en el árbol y **uno visible**, el otro a
  `display: none`, que un lector de pantalla no anuncia.
- Los dos de `MyPackagesPage` son dos ramas excluyentes: "Inicia Sesión"
  y "Mis Paquetes".

Es el mismo error que la puerta de color de la fase 4 y que el recuento de
`jsx-a11y` de memoria. **Un literal en un archivo no es un elemento en la
pantalla.**

### `patchHelper` sin `any`: 98 avisos, y dos defectos debajo

`AnyRecord` pasó de `Record<string, any>` a `Record<string, unknown>`.
Eso cerró **101 avisos** (300 → 199) y el radio de impacto fue pequeño y
medible: **31 errores de tipo, 30 en el propio archivo y uno en
`PatchPreview`**.

El patrón del arreglo son tres lectores que estrechan al leer una clave
—`esRegistro` (predicado), `comoArray`, `comoRegistros` y `comoImagenes`—
bajo una sola regla: **lo que no es lo esperado cuenta como vacío**, que
es exactamente lo que el código ya decía con `|| []` y `|| ""`. No hizo
falta **ni un `as`**: el único que escribí lo marcó
`no-unnecessary-type-assertion` y, comprobado, sobraba de verdad —
`Record<string, unknown>[]` ya es asignable a `ImageLikeObject[]`, porque
ese tipo tiene todos sus campos opcionales.

**Endurecer el tipo destapó dos defectos**, los dos de la misma familia:
un valor que no es número pasando por `String()` y de ahí a `parseFloat`.

1. **Cinco sitios con `String(objeto)`**, que da `"[object Object]"` y de
   ahí `NaN`: `personas`, `descuento`, `anticipo` y las dos coordenadas
   de los destinos adicionales. Los marcó `no-base-to-string` en cuanto
   el tipo dejó de ser `any` — la regla no puede verlo a través de un
   `any`. Pasan a `aTexto`, que es para lo que existe. El resultado
   visible es el mismo (`null`), pero por la vía correcta.
2. **Un defecto vivo, ya arreglado**, y es el interesante:
   `hasDestinationChanges` comparaba las coordenadas de los destinos
   **adicionales** con `parseFloat(a) === parseFloat(b)`, y **cuando
   faltan las dos eso es `NaN === NaN`, que es `false`**. Así que un
   paquete con un destino adicional sin lat/lng mandaba `destinos` en
   **cada** PATCH, aunque no se hubiera tocado nada.
   Era **anterior** al cambio de tipos: `String(null)` daba
   `parseFloat("null")`, que también es `NaN`.

   **La respuesta estaba dentro de la propia función.** El destino
   **principal** nunca tuvo el defecto, porque ya normalizaba
   (`parseFloat(...) || null`) antes de comparar con `isEqual`. Eran los
   adicionales los que guardaban la coordenada cruda y luego la parseaban
   en la comparación. Ahora esa normalización es `comoCoordenada`, escrita
   una vez y usada por los dos lados, y la comparación campo por campo
   escrita a mano se reemplaza por el mismo `isEqual` —que además ya
   compara la longitud de los dos arrays, así que la comprobación aparte
   sobraba.
   `aTexto` en vez de `String` ahí es equivalente: las dos acaban en `NaN`
   —y por tanto en `null`— para `null`, `undefined` y un objeto.

   **Ojo con el `|| null`, que no se tocó**: una coordenada de exactamente
   **0** cuenta como ausente. Era así en los dos lados antes del cambio y
   sigue siendo así; corregirlo alteraría el payload de un caso que aquí
   no se puede probar.

   **Medido en los tres sentidos, no deducido**, que es lo que hace que
   las pruebas no sean decorativas:
   - con el código **viejo** falla **exactamente una** de las siete
     pruebas nuevas —la del caso de las dos coordenadas ausentes—, lo que
     fija que el defecto era **estrecho**: el control con coordenadas
     pasaba también antes;
   - con una sonda que finge que **nunca** hay cambios fallan **las cinco**
     de detección, que es lo que impide que el arreglo pase por bueno
     habiendo roto el guardado de destinos;
   - con el código nuevo pasan las siete.

   Esa asimetría es la razón de escribir las cinco: las dos de "no hay
   cambio" habrían pasado igual con la función desactivada del todo.

Deuda conocida, con dueño asignado por fase:

- **`pnpm lint` da cero: cero errores y cero avisos** (155 errores en
  `main` → 124 al cerrar la fase 7 → 101 en la 8 → 59 al empezar la 9 →
  **0**; y 300 avisos → **0**). **Las cuatro deudas de linter están
  cerradas**: los 11 de `jsx-a11y`, los 98 de `patchHelper`, los 287 de
  `no-unsafe-*` y los 12 de `exhaustive-deps`. Las once reglas de
  `jsx-a11y`, las cinco de `no-unsafe-*` y `exhaustive-deps` corren todas
  en **error**, así que el siguiente que aparezca hay que decidirlo, no
  dejarlo pasar.
  **El plan decía "quitar los overrides de `max-lines` por archivo" y no
  había ninguno que quitar**: esa regla nunca se configuró.
  En la fase 8 entraron `@tanstack/eslint-plugin-query` (`flat/recommended`) y
  `no-restricted-imports` sobre `axios` y `axiosConfig` fuera de
  `src/shared/api/**`, ambos en **error** y con cero infracciones.
- **`server-og.js` y `server.config.js`: borrados.** El plan daba por
  hecho que el prerenderer de OG estaba vivo y lo puso como criterio de
  aceptación de las fases 3 y 6. **No lo estaba.** Medido contra
  producción, no deducido: `curl -A facebookexternalhit` a una ruta de
  paquete devuelve el `index.html` estático con los OG **genéricos de la
  home** (`og:url` = `https://www.viadca.app/`). No hay proceso de Node.
  **Corrección medida sobre quién sirve**: esta nota decía "delante hay
  Cloudflare sirviendo estáticos". El **origen es Render** — las
  respuestas llevan `rndr-id`, su identificador de petición, en la home y
  en una URL inventada. Cloudflare está delante como CDN y es quien hace
  el 301 de `www`, que **no** lleva `rndr-id`. La conclusión de entonces
  (no hay dónde correr Node) sigue siendo correcta; quien sirve, no. Y el
  archivo tampoco podía arrancar: `express` y `node-fetch` sin declarar y
  sin script `start`. `server.config.js` era su configuración, sin un
  solo importador.
  **Por qué borrar y no cablear**: declarar las dos deps y un `start`
  habría cambiado un archivo muerto por una promesa falsa, porque el
  despliegue no tiene dónde correrlo. En este despliegue las dos vías
  reales son un **Worker de Cloudflare** —que sigue valiendo, porque un
  Worker corre sobre la zona y la zona está proxied por Cloudflare aunque
  el origen sea Render— o **pre-renderizar los paquetes en el build**, y
  las dos son otro proyecto. **Una Pages Function no vale**: necesita que
  el sitio esté alojado en Cloudflare Pages, y está en Render. `README_SEO.md` ya no lo documenta como activo: la limitación
  está escrita ahí con las dos vías.
  De paso, tres cosas del código por si alguien lo rescata del historial:
  el `og:url` apuntaba al host `www`, del que producción redirige; pedía
  la lista entera de `/paquetes/publicos` en cada petición de bot; e
  interpolaba el título dentro de `content="…"` **sin escapar**, así que
  un título con comillas se salía del atributo.
  **Consecuencia viva, que no cambia con este borrado**: un enlace de
  paquete compartido en WhatsApp enseña hoy la tarjeta genérica de la
  home.
- **El origen vive en `src/shared/siteOrigin.ts`, y solo ahí.**
  El sitio publicaba canónicas, `og:url` y **todo el sitemap** en
  `https://www.viadca.app` mientras producción devolvía **301** al apex
  `https://viadca.app`: cada URL declarada apuntaba a una redirección. Ya
  están alineadas con el apex, que es lo que el despliegue sirve.
  Lo que lo había causado es el patrón de siempre: **existían dos
  constantes de origen —`SITE_URL` en `app/seo.ts` y `SITE_ORIGIN` en
  `seoUtils.ts`— y aun así el literal estaba escrito a mano 12 veces en
  `seoUtils`, 16 en `index.html` y una en el generador de sitemap.** Una
  constante que no se usa no es una fuente de verdad.
  Ahora `SITE_ORIGIN` sale de un módulo que **no importa nada a
  propósito**, para que también lo pueda leer `scripts/generateSitemap.js`,
  que corre en Node pelado igual que ya hacía con `routes.ts`. `SITE_URL`
  se queda como alias del mismo valor, porque así se llama en sus
  consumidores. `shared` no puede importar de `app` (regla 1.2), y por eso
  el módulo vive en `shared` y es `app` quien lo reexporta.
  **Tres sitios no son JavaScript y van a mano si el host cambia**:
  `index.html`, `public/robots.txt` y el `homepage` de `package.json`.
  Está escrito en el propio módulo. (`robots.txt` además lo reescribe el
  generador de sitemap en cada build, así que ese se arregla solo.)
  **El `www` no se retira de las pruebas del panel**: `codigoDePaquete` es
  agnóstico del host, y hay enlaces ya compartidos con `www` que un
  administrador puede pegar. Hay una prueba que fija que los dos hosts
  valen.
- **Las cabeceras: la política ya está escrita en el repo, para un
  servidor que nunca se desplegó.** Esto estaba anotado como "ajuste del
  host/Cloudflare, no del repo", y las dos mitades necesitan corrección.
  **El origen es Render**, no Cloudflare, así que el `max-age=0` sale de
  ahí (Cloudflare solo añade su `s-maxage=300` al cachear en el borde): se
  ajusta en Render, no en Cloudflare, y buscarlo en el panel equivocado
  era el resultado garantizado de la nota anterior.
  Y lo segundo: **`nginx.conf` no es solo una plantilla muerta, es la
  única especificación de la política de cabeceras que existe en este
  repo**. Pide exactamente lo que falta. Medido contra producción, **cinco
  de las seis cabeceras que especifica no llegan**:

  | Cabecera que `nginx.conf` pide    | ¿Llega a producción? |
  | --------------------------------- | -------------------- |
  | `X-Content-Type-Options: nosniff` | **sí**               |
  | `X-Frame-Options: DENY`           | no                   |
  | `Strict-Transport-Security`       | no                   |
  | `Referrer-Policy`                 | no                   |
  | `X-XSS-Protection`                | no                   |
  | `Content-Security-Policy`         | no                   |

  Y los assets con hash, que `nginx.conf` pide con `expires 1y` +
  `immutable`, llegan con `public, max-age=0, s-maxage=300`: el visitante
  que vuelve revalida **cada** archivo en vez de tenerlo un año, siendo
  inmutables por construcción.
  **Por qué no se añade un `render.yaml` y se cierra**: Render solo lee
  ese archivo si el servicio está gestionado por un Blueprint, y **no hay
  `render.yaml` en el repo**, así que el servicio se creó desde el panel.
  Añadirlo sin convertir el servicio cambiaría un hueco conocido por un
  archivo que parece arreglarlo y no hace nada — el error exacto de
  `server-og.js`. Es una decisión de cómo se gestiona el despliegue, y por
  eso se deja escrita en vez de adivinada.

- **Contraste sobre superficies sólidas: cerrado, y era más grande que
  los 42 sitios que el primer grep contó.** El grep buscaba `text-white`
  y un `bg-*-bg` en la **misma línea**, que es el mismo error de método
  que la puerta de color de la fase 4: deja fuera el par que se compone
  por un ternario, por un prop, por un mapa de datos o a través de
  líneas. El barrido por **subárbol con sangría** encontró el resto.
  Son 32 archivos y los pares medidos eran:
  blanco sobre `#2ec27e` **2,3:1**, blanco sobre `#e5a50a` **2,16:1**,
  `text-warning` (`#a66800`) sobre `#e5a50a` **2,9:1**, `text-success`
  (`#1b7f52`) sobre `#0b4fa3` **1,87:1**, y el peor de todos:
  **`text-accent` sobre `bg-accent-bg` da 1,00:1**, porque en claro
  `--vd-accent` y `--vd-accent-bg` son los dos `#0b4fa3`. Eso eran tres
  textos **invisibles** en el panel de `/iniciar-sesion` y en los de
  `/registro`, `/verificar-email` y las dos de contraseña, más el banner
  de resumen de `PricingForm`.
  **El patrón del arreglo: el par fondo/texto viaja junto.** Donde el
  fondo lo elige un ternario, un prop (`fondo` de `TarjetaMovil`,
  `color` de `QuickLink`), un mapa (`badge` de `PapeleraItemCard`,
  `banda` de `VerifyEmailPage`, `solidBg` de `AdminProfilePage`) o una
  función (`getRoleIconColors` de `UserCard`), **el token de texto va en
  la misma cadena que el de fondo**, no en una clase suelta del
  contenedor. Así no se puede volver a desincronizar.
  No se tocó ningún token: `--vd-success-fg` / `--vd-warning-fg`
  (`#1d1d20`) y `--vd-accent-fg` (`#ffffff`) ya estaban declarados.
  `bg-destructive-bg` con blanco siempre pasó (6,11:1).
  **Verificado midiendo los 15 pares que el código compone hoy**, contra
  el CSS del build y en los dos temas: todos pasan, el más justo es
  `bg-accent-bg` con blanco en oscuro (4,92:1). Como control se midieron
  los tres pares retirados en la misma pasada, y siguen dando 2,3 / 2,16
  / 1,00 — así se sabe que el cero no es un cero falso. En el DOM real,
  el panel de `/iniciar-sesion` pasa de 1,00:1 a **7,89:1**.
- **`/admin/usuarios` ya enseña el error de carga, y no hizo falta
  inventar nada.** `useUsers` siempre devolvió `error` y la página no lo
  renderizaba: si la petición fallaba, el administrador leía el estado
  vacío ("no hay usuarios") en vez de un aviso. Era la única pantalla del
  panel donde un fallo de red se disfrazaba de dato.
  La razón escrita de no arreglarlo era que no se podía verificar a ojo
  sin credenciales. Eso es cierto para el navegador y **falso para la
  verificación que este repo ya usa en el panel**: montar la página con el
  hook simulado, que es lo que hace `AdminPackagesPage.test.tsx`.
  El aviso no es nuevo: el bloque a pantalla completa estaba **copiado
  casi igual** en `AdminPackagesPage` y `AdminMayoristasPage`, así que la
  salida obvia —copiar un tercero— era la equivocada. Ahora es
  `ErrorScreen`, con las tres páginas usándolo. Se quedó la versión de
  paquetes, que era la mejor de las dos: lleva `type="button"` y reintenta
  con el `refetch` de la consulta. **La de mayoristas recargaba la página
  entera** con `window.location.reload()` teniendo el `refetch` ya
  desestructurado dos líneas arriba, y llevaba un `hover:bg-destructive-bg`
  idéntico al fondo base, así que el hover no pintaba nada. Las dos cosas
  se corrigen de paso.
  `ErrorScreen` convive con `ErrorState`, que es la variante en tarjeta
  —la usa `NewPackagePage`— para cuando el resto de la pantalla sí sirve.
  **Medido en los dos sentidos**: sin el arreglo fallan las dos pruebas
  del aviso y pasa el control; con él pasan las tres. Y el control
  destapó algo que no se puede adivinar leyendo: `UserCard` es `lazy`, así
  que no está en el DOM de forma sincrónica, y **no pinta ningún nombre**
  —solo correo, rol, verificación y fechas—, que es lo que hizo fallar la
  primera versión de la prueba.
  **Lo que no está verificado por render**: el aviso de error de
  `AdminMayoristasPage`, que su prueba de página no cubre. Ahí el cambio es un
  intercambio de JSX que sostienen `tsc`, el linter y el build.
- **`nginx.conf` es una plantilla, no está desplegada**: su `server_name` lleva
  el esquema `https://` (sintaxis inválida en nginx), los certificados están
  comentados y el `root` apunta a un nombre de proyecto viejo. **No hay nginx
  en el camino de ninguna petición**: el origen es Render y delante va
  Cloudflare. El archivo se conserva porque es la única especificación de la
  política de cabeceras que existe aquí, y lleva eso escrito en su propia
  cabecera para que nadie lo tome por la config viva.
- **Teléfono: el real es `+52 618 453 7278`**, confirmado contra la API en
  vivo (`GET https://api.viadca.app/contacto` devolvió
  `telefono: "+5216184537278"`). Ya está en los dos sitios que lo
  necesitaban: el valor por defecto de `ContactoSchema` y el `telephone`
  del `TravelAgency` de `index.html`, donde faltaba desde que se quitó el
  placeholder.
- **Los valores por defecto de contacto se publican de verdad, y eso
  cambia la regla.** Cuando `GET /contacto` falla, `CONTACTO_POR_DEFECTO`
  es lo que el visitante lee. No es decoración. El `telefono` llevaba
  `999 242 3321` —lada de **Mérida**, con el negocio en Durango (618)—,
  así que mandaba a llamar a un desconocido; y en desarrollo pasaba
  siempre, porque sin `VITE_API_URL` la base resuelve a
  `http://localhost:3000`.
  La regla ahora está escrita en `schemas/contacto.ts`: **un valor por
  defecto que no se puede verificar va vacío, no inventado.** Degrada
  bien porque los consumidores ya lo saben hacer —`openWhatsApp` no hace
  nada sin número, `getPhoneHref` devuelve `undefined`, `onPhoneClick`
  avisa, y el pie y `ContactSocials` filtran la red vacía—. Por eso
  `youtube` quedó vacío: `youtube.com/@viadca` da **404**, y un enlace
  muerto se publica igual que uno bueno. Hay una prueba que lo fija.
  **Corrección a lo que decía esta nota:** que `618 109 8565` no sea el
  `telefono` no lo hace un número falso. Es el que `FaqPage` publica como
  la línea de cotizaciones, así que hay evidencia de que es de la
  agencia, y `telefono` y `whatsapp` son dos campos distintos. Se queda,
  con la duda anotada al lado, hasta poder confirmarlo contra la API.
- **Dos desacuerdos de datos que siguen sin resolver**, los dos entre el
  valor por defecto y lo que publica el SEO, y ninguno decidible desde
  aquí: el correo (`viadca@zafirotours.mx` en `contacto.ts`,
  `contacto@viadca.app` en el JSON-LD de `index.html`) y los handles de
  redes (`facebook.com/viajes.viadca` + `instagram.com/viajesviadca` en
  `contacto.ts`, `facebook.com/viadcaviajes` +
  `instagram.com/viadca.viajes` en `seoUtils.ts`). **Comprobar un handle
  con el código HTTP no sirve**: Facebook e Instagram devuelven 200 para
  cualquiera. El de YouTube sí se pudo cerrar porque devuelve 404 de
  verdad.
- **`GET https://api.viadca.app/contacto` devuelve 500 ahora mismo**
  (tres intentos, 2026-12-09), aunque la raíz de la API responde 200. Es
  decir, el valor por defecto **es** lo que producción está enseñando
  hoy, no una rama teórica. Eso es lo que hacía urgente lo de arriba.
- **Aprobación de scripts de build de pnpm**: declarada en los dos sitios a
  propósito. `pnpm` 12 (el local) lee `allowBuilds` de `pnpm-workspace.yaml`;
  `pnpm` 10 (lo que usaría un CI) lee `pnpm.onlyBuiltDependencies` de
  `package.json`. Resuelto en la fase 3: `@swc/core`, `@tailwindcss/oxide` y
  `esbuild` ya compilan sus binarios; `core-js` queda desaprobado porque su
  postinstall solo imprime un mensaje de donaciones.
- **`PackageViewPage` ya navega por el router.** Eran seis sitios con
  recarga completa (regla 5.1), pendientes desde la fase 3, y no eran todos
  la misma cosa:
  - **Tres botones que solo navegaban** pasan a `<Link to={ROUTES.x}>`. Un
    control que solo navega es un **enlace**, no un botón: así funciona el
    clic con rueda y "abrir en pestaña nueva", y un lector de pantalla lo
    anuncia como enlace. `NotFoundPage` ya tenía ese patrón con los **mismos
    dos destinos**, así que el arreglo fue copiar al vecino.
    Ojo con el `block`: `w-full` sobre un `<a>` no funciona sin él, porque un
    `<a>` es `inline`. **Medido**: con `block` + `text-center` la caja es
    idéntica —400×48, mismo fondo, mismo radio— y lo único que cambia es
    `display`.
  - **Los tres respaldos de "volver atrás"** pasaron a `navigate(ROUTES.home)`,
    y hoy todo "Volver" de la app es `app/layout/BackLink`, que retrocede hasta
    la página de la que se vino. Mirar `document.referrer` no servía: en una
    SPA no cambia al navegar. Ver "Volver y subir" en
    `docs/06-navegacion-y-rendimiento.md`.
  - **El botón de reintentar** llamaba a `window.location.reload()`, que
    recargaba la aplicación entera para repetir **una** petición. Ahora es el
    `refetch` de la consulta, que `usePackage` no exponía; añadirlo es
    aditivo y ningún consumidor cambia. Es el mismo arreglo que se le hizo a
    `AdminMayoristasPage`.
    **Verificado en el navegador**, que es lo único que distingue un refetch
    de una recarga: se dejó un marcador en `window`, se pulsó el botón, y el
    marcador **sobrevive** —con el título ciclando "Error → Cargando →
    Error"—. Esa rama sí es alcanzable sin backend, justo porque el backend
    está caído.
    Los `window.location` que quedan en el archivo son **lecturas** (compartir
    y copiar el enlace), no navegaciones.
- **`max-lines` no existe, y la sección 3 habla como si existiera.** Esa
  sección dice "150 avisa (`warn`), 400 es techo duro (`error`)" y **no lo
  impone nada**: la regla nunca se configuró, y hoy hay **12 archivos sobre
  400 líneas** (de 1.393 a 588). Es decir, el techo duro es una frase, no una
  puerta.
  **Se deja así a propósito**, y conviene que la razón esté escrita: subirla a
  `error` pondría en rojo los tres archivos que la excepción razonada 4
  protege a propósito (`HotelFinder`, `DestinationImageManager`, `seoUtils`),
  así que habría que añadir doce `disable` para una regla sobre la que nadie
  va a actuar. Y ponerla en `warn` contradice lo que esta fase acaba de
  hacer: 300 avisos llevaban meses ahí porque un aviso que nadie atiende es
  deuda que se podre. Si algún día se quiere la puerta, lo que hay que
  decidir primero es qué archivos se parten, no qué severidad se pone.
- **`target="_blank"` interno: excepción razonada.** La regla 5.1 lo prohíbe,
  pero se conserva en cuatro sitios donde quitarlo empeora las cosas: los
  enlaces a términos y privacidad del registro (`RegisterPage.jsx:580,590`),
  porque abrirlos en la misma pestaña tira un formulario a medio llenar; y la
  vista previa de un paquete desde el admin (`PapeleraItemCard.jsx:253`,
  `AdminPackagesPage.jsx:1781`, `PackageLookupPanel.jsx:344`), porque el
  administrador perdería su lista filtrada. Los cuatro llevan
  `rel="noopener noreferrer"` y usan `<Link>`, no `<a href>`.
- **Los duplicados de `styles/animations.css`: cerrados, y debajo había un
  `@keyframes` muerto que la nota no mencionaba.** Lo que decía aquí era que
  `.animate-fade-in` y `.hover-lift:hover` están dos veces "para preservar la
  cascada que tenían `index.css` y `App.css` por separado". El recuento era
  **exacto** —son esos dos y nada más— pero la justificación era falsa:
  **los dos pares fijan la misma propiedad**, así que el bloque de arriba no
  aportaba nada. No había cascada que preservar; había un ganador y un bloque
  muerto. Preservar una cascada requiere que los bloques declaren cosas
  **distintas**.
  Lo que sí era correcto es el comentario de la fusión dentro del propio
  archivo: al traer `App.css` se puso después a propósito para que siguiera
  ganando lo que ya ganaba. Ese comentario aplazaba la limpieza "a la fase 4"
  y la fase 4 no la hizo.
  **Y debajo había algo que la nota no veía**: un segundo `@keyframes fadeIn`,
  **muerto por sombra de nombre**. `index.css` declara otro con el **mismo
  nombre** y **contenido distinto** —opacidad + `translateY(10px)` contra
  opacidad sola—, se evalúa después y gana. Eso no afectaba solo al bloque
  muerto: `fadeIn` tiene **dos consumidores vivos**, `.animate-fadeIn` (el
  diálogo de exportar) y el `animate-[fadeIn_0.6s_ease]` de la ficha de
  paquete, y los dos recibían el de `index.css` sin que nada en
  `animations.css` lo dijera. El comportamiento dependía del orden de los
  archivos, en silencio.
  **Verificado midiendo la hoja viva antes y después**, que es lo único que
  distingue "borré peso muerto" de "cambié el render": antes había 3
  definiciones de fade y 4 bloques duplicados; ahora 2 y 0. Y lo que computa
  es **idéntico** — `.animate-fadeIn` → `fadeIn 0.4s`, `.animate-fade-in` →
  `fade-in 0.8s`, `.hover-lift:hover` → `translateY(-4px)`.
  **Dos avisos sobre cómo medir esto**, los dos sufridos en esta pasada antes
  de acertar: un grep de `^\.nombre` cuenta `.custom-scrollbar` cuatro veces
  porque casa el **prefijo** de `.custom-scrollbar::-webkit-scrollbar`; y
  partir la salida de `grep -n` con `awk -F:` parte también los
  **pseudo-selectores**, así que `.hover-lift:hover` se cuenta como
  `.hover-lift`. Las dos veces el resultado fue "hay cinco duplicados" y la
  nota, que decía dos, tenía razón.
- **El token de verificación se consumía dos veces en desarrollo.**
  `VerifyEmailPage` llama a `verifyEmail(token)` desde un `useEffect` sin
  guarda, y StrictMode invoca los efectos dos veces: **medido en la pestaña
  de red, dos POST a `/usuarios/verify-email`**. Como el token es de un solo
  uso, la segunda llamada devuelve "inválido o expirado" y **un enlace válido
  se veía como error**.
  En producción no hay StrictMode y `verifyEmail` es un `useCallback` con
  dependencias vacías, así que allí ya corría una vez. Lo que esto arregla es
  el desarrollo — que es el **único** sitio donde ese flujo se puede probar,
  porque hace falta un token real de un correo real, y sin la guarda no se
  distingue el fallo de verdad del artefacto.
  La guarda es un ref con el token, no un booleano, para que un enlace
  distinto en la misma página sí se verifique. **Esto no es una infracción de
  la regla 2.1**: consumir un token es una **mutación**, no una lectura
  cacheable, así que no le toca `useQuery`; un efecto que dispara una vez es
  la forma correcta, y lo que faltaba era la guarda.
  Hay tres pruebas, bajo `StrictMode` a propósito: sin él no detectan nada.
  **Medido en los dos sentidos**: sin la guarda el mock se llama **2 veces**.

### Estructura y fronteras

`src` es `app` / `features` / `shared` / `styles`. Los imports usan el alias
`@/`, no cadenas de `../../../`.

- **`app`** puede depender de todo: es la composición (rutas, providers,
  chrome). Ahí viven `AuthContext`, `ProtectedRoute`, `routes.js`, el nav y
  el footer. Un componente que conoce rutas o sesión es chrome, no una
  primitiva compartida.
- **`shared`** solo depende de sí mismo. Lo impone
  `boundaries/dependencies` en **error**.
- **`features`** dependen de `app`, `shared` y otras features.

**La regla 1.3 ("de fuera, solo el index") no está automatizada.**
`boundaries/entry-point` está deprecada en la v7 y rechaza hasta el import
legítimo por el index. Hoy se cumple —cero imports profundos entre
features— pero lo sostiene la revisión. Revisar al actualizar el plugin.

Ojo: `boundaries` necesita el resolver de alias (`import/resolver` →
`typescript`) para clasificar un `@/...`. Sin él **no reporta nada** y
parece estar funcionando.

### TypeScript

`tsconfig.json` en `strict`, con `noUncheckedIndexedAccess` y
`verbatimModuleSyntax`. Ya no hay `allowJs`: `src` es TypeScript entero.
TypeScript 7 retiró `baseUrl`, así que `paths` se resuelve relativo al
tsconfig.

**`noUncheckedIndexedAccess` se cerró con guardas, no con `!`**: `if (!x)
continue`, `?? ""`, destructurado con comprobación en los `TouchList` del
lightbox, un comparador por clave en los tres ordenamientos del panel, y
una tupla solo donde la longitud se sabe de verdad (`useQueries` sobre los
tres tipos de papelera). En las pruebas sí va `!`, porque el
`toHaveLength` de la línea anterior ya garantiza el índice.

**Dos trampas de tipos que ya se pagaron, por si vuelven:**

1. **No hagas `Omit<T, K>` sobre un tipo con firma de índice** —cualquier
   `z.infer` de un `z.looseObject`—. `keyof T` es `string | number`,
   `Exclude<string, "id">` sigue siendo `string`, y **cada propiedad
   nombrada se colapsa a `{}`**. En vez de redeclarar la clave que
   estorba, no la redeclares y modela "ausente" como `undefined`.
2. **Una clave que `z.looseObject` no declara tiene el tipo `{}`**, que no
   es un `ReactNode`. Así se encontraron la mayoría de las lecturas
   muertas de esta fase: `user.nombre` (la clave real es
   `nombre_completo`), `user.email` (es `correo`) y `paquete.codigo` (es
   `codigoUrl`). El `||` de respaldo las tapaba todas.
   Ojo con el alcance: la de `paquete.codigo` **no cambiaba nada en
   pantalla**, porque el respaldo era el parámetro de la ruta y en
   `/paquetes/:url` ese parámetro _es_ el `codigoUrl`. Era una lectura
   muerta, no un mensaje equivocado.

**Lo que la migración encontró y arregló**, que no es poco para un
cambio "sin cambio de comportamiento": un clic en el mapa para poner
origen o destino no hacía nada (`LocationSelector` envolvía el punto en
`{detail:{latLng}}` y el hook leía `latLng.lat` directo); pulsar una
estrella en una tarjeta de hotel reventaba (`StarRating` sin `setRating`,
ahora con variante `readOnly`); el contador de "tipos de producto" de
`/admin/mayoristas` pintaba **0 siempre** y su skeleton nunca salía
(un `useState(null)` que nadie poblaba); `/admin/cola` enseñaba `NaN%`
cuando el backend omitía un estado; los tres CTA de WhatsApp del detalle
de paquete mandaban el slug de la URL en vez del código; y 256 líneas de
código inalcanzable (la integración retirada de Google Places en
`HotelFinder`, `buildPreciseQueries` en `DestinationImageManager`).

### Pruebas y capa de datos

Alcance deliberadamente estrecho: las superficies puras donde un fallo es
silencioso, más las suites de costura donde no hay otra forma de
verificar. Todas las suites viven bajo `src/test/` espejando la estructura de
`src/`. Hoy, **262 pruebas en 27 suites**:

- Conflictos de `cn()` con tokens propios (`src/test/shared/utils/cn.test.ts`).
- Invariante `SITEMAP_ROUTES ⊆ ROUTES` (`src/test/app/routes.test.ts`).
- Validación permisiva `parseResponse`, esquemas Zod en español
  (`PaqueteSchema`, `MayoristaSchema`, `UsuarioSchema`, `ColaEstadoSchema`,
  `ContactoSchema`), `desempaquetarPaginado` y `mensajeDeError`
  (`src/test/shared/api/parseResponse.test.ts`).
- `AuthProvider` sobre `useProfileQuery` + `useAuthSessionStore` (Zustand) bajo
  `StrictMode`: visita anónima sin golpear `/usuarios/profile`, deduplicación,
  login/logout y limpieza ante `401` (`src/test/app/AuthContext.test.tsx`).
- **Los cuatro esquemas de APIs ajenas**
  (`src/test/shared/api/schemas/terceros.test.ts`).
  Existen porque `parseResponse` es permisivo a propósito: si un esquema
  está mal, devuelve el dato crudo y **no se ve**. Y ninguno de los
  cuatro caminos se puede recorrer aquí —tres piden clave de API y el del
  clima vive en la ficha de un paquete, que necesita el backend—. Fijan
  sobre todo los `.catch()`: que un `main` ausente de OpenWeather deje el
  clima en ceros en vez de reventar la ficha, y que `lat`/`lon` de
  Nominatim llegan como **texto**, que es la trampa de esa API.
- **Los dos lectores numéricos del formulario**
  (`packageFormTypes.test.ts`), que fijan el mapeo exacto del `|| 0`:
  vacío y `null` dan 0, un texto no numérico da `NaN`. Es lo que decide
  si un precio sale calculado o sale vacío, y un cambio ahí no se ve en
  pantalla: se ve en el total que el administrador guarda.

- Los esquemas Zod de los nueve formularios, un caso por rama de fallo.
- El formulario de paquete, en los dos sentidos: `packageFormMapper`
  (backend → formulario), `packagePayload` (formulario → backend) y
  `PaqueteFormSchema`.
- `usePackageForm` compuesta bajo `StrictMode`, con la API y Cloudinary
  mockeados: que crear mande el payload que el backend espera y que
  editar mande solo el campo que cambió.
- `AdminPackagesPage` renderizada con los hooks de datos mockeados.
- `AdminUsersPage` en sus dos estados, por el error de carga que no se
  pintaba. El control —sin error, la lista sale— es lo que impide que el
  aviso pase por bueno saliendo **siempre**, que sería peor que no
  tenerlo.
  Y la insignia del filtro de verificación de esa misma página, que fija
  que el par fondo/texto sale **del mismo ternario**: era el último
  superviviente del barrido de contraste, y sobrevivió justo por
  separarlos.
- `VerifyEmailPage` bajo `StrictMode`, por el token de un solo uso que se
  consumía dos veces. Corre con `StrictMode` **a propósito**: sin él las tres
  pruebas pasan igual con el defecto puesto, porque el efecto solo se duplica
  ahí. Es la versión automática de haber contado los POST en la pestaña de
  red.
- `LightboxModal`: con qué se cierra y con qué se amplía, que **pulsar la
  imagen no cierra**, los gestos con los dedos, y el foco: que el ciclo
  envuelve por los dos lados, que vuelve dentro si se escapa, y que al cerrar
  regresa a lo que abrió el visor. Que "atrás" lo cierra va en
  `useFotoAbierta.test.tsx`, contra el router y el historial de verdad.
- **`muelle`** (`spring.test.ts`), que hace dos trabajos: **es** el
  generador de los tokens de movimiento —sus snapshots son los valores del
  `:root`— y fija las invariantes de la curva, porque un `linear()` mal
  formado no revienta: el navegador **descarta la declaración** y la
  animación sale lineal, que es un fallo que no se ve.
- **El `Dialog`** (`Dialog.test.tsx`), la costura del movimiento de
  ventana: que las dos clases de estado llegan al elemento y que una clase
  del consumidor no las pisa. Y dos de `cn()` sobre esas animaciones, con
  su control: fue el control, al fallar, el que destapó que a twMerge le
  faltaba la escala declarada.
- **La salida del visor** (en `LightboxModal.test.tsx`): que al cerrarse se
  ponen las clases de salida y se va cuando acaban, que sale con la foto que
  tenía, que una animación que no acaba se rescata con el plazo, y que al
  volver deslizando se va en el acto. Con una sonda que lo quita de golpe
  fallan cuatro y **pasa** la de las clases de entrada: por eso esa va aparte.
- Los cuatro subformularios del paquete que escriben campos
  (`BasicInfoForm`, `PricingForm`, `MayoristasForm`,
  `UsuariosVisibilidadForm`), montados sobre el mismo React Hook Form
  que les da el hook. El anfitrión está en `src/test/packageFormHarness`
  y no copiado en cada suite: si el `mode` del formulario cambia, las
  pruebas tienen que cambiar con él y eso se ve en un archivo.
- `NewPackagePage` renderizada entera en modo edición. Es la única que
  comprueba el `FormProvider`: si estuviera mal puesto, cada
  subformulario reventaría en `useFormContext()` y no lo vería ni el
  linter, ni `tsc`, ni el build.

**Las de admin existen porque no hay credenciales en este entorno**: el
panel no se puede recorrer a mano, así que montar la página y el hook con
datos falsos es la única verificación que queda. No es cobertura, es la
sustituta de los puntos 8 y 9 del smoke manual. Atraparon cuatro roturas
reales antes de pasar.

`pnpm verify` encadena lint, typecheck, test y build.

**Escribir dos parámetros de URL en el mismo manejador necesita que
pasen por `useUrlState`.** `setSearchParams` no es un `setState`: llama a
`navigate`, y la función que recibe parte de los parámetros _del render_,
no de la escritura anterior. Dos `setX("")` seguidos dejaban solo el
último — por eso "Limpiar filtros" no limpiaba en las tres listas del
panel. El hook ahora compone todas las escrituras de un mismo tick sobre
la misma `URLSearchParams`; si algún día se escribe la query a mano con
`useSearchParams`, el problema vuelve.

**`PaqueteFormSchema` valida el objeto entero en un `superRefine`**, no
da un tipo Zod a cada campo, y es a propósito. Los valores vienen de
`<input>`: un campo puede ser cadena, número, `null` o estar ausente, y
las tres últimas cosas significan "vacío". Con un tipo por campo
—`z.string()`, una unión, incluso `z.unknown()`— una clave ausente falla
en el tipo **antes** de llegar a la comprobación, y el administrador lee
"Invalid input: expected nonoptional" en lugar de "La fecha de inicio es
obligatoria". Y los `.refine()` encadenados corren todos en Zod 4, así
que un precio vacío sacaba tres mensajes donde la validación a mano
sacaba uno. **Si añades un campo, va a la lista de comprobaciones, no al
`z.looseObject({})`.**

### El formulario de paquete en RHF

`usePackageForm` crea el `useForm` con `zodResolver(PaqueteFormSchema)` y
`mode: "onTouched"`, y lo reparte con `FormProvider` desde
`NewPackagePage`. Cada subformulario lo toma con `useFormContext`. Cinco
cosas que conviene saber antes de tocarlo:

1. **Tres de los ocho componentes no registran campos y está bien.**
   `LocationSelector`, `DestinationImageManager` y `HotelFinder` son
   widgets: el mapa, el subidor de Cloudinary y el buscador de hoteles
   escriben por callback (`onMapClick`, `onImagesChange`,
   `onHotelSelect`), no hay un `<input>` por campo que registrar.
   `LocationSelector` sí mira `formState.errors` para enseñar que falta
   elegir el origen o el destino, que antes solo salía en el banner.
2. **El campo que se teclea en precios no es el que se guarda.** El
   administrador escribe el total **antes** de descuento, que se guarda
   en `precio_original`; lo que viaja al backend es `precio_total`, el
   precio **final**. `precio_original` no va en el payload: existe para
   que el formulario no tenga que reconstruirlo al reabrir un paquete, y
   `packageFormMapper` ya lo rellena. La derivación es un efecto de un
   solo sentido en `PricingForm`; antes eran dos `useState` locales
   sincronizados con `formData` **en los dos sentidos**, con guardas de
   igualdad para no entrar en bucle.
3. **Un descuento mayor que el total ya no se recorta por detrás.** Se
   avisa en rojo, el precio final queda vacío y la validación para el
   alta. Antes el valor guardado se recortaba al total mientras el input
   enseñaba lo tecleado; eso era lo que permitía escribir el descuento
   antes del total, y ahora eso funciona sin el recorte. En edición
   `PaqueteEdicionSchema` no exige el precio, así que ahí un PATCH sí
   puede llevar un descuento mayor que el total: es un estado que la
   pantalla marca en rojo.
4. **Qué se marca al salir del campo y qué solo al guardar.** Por campo
   —`titulo`, `fecha_inicio`, `fecha_fin`, `personas`— porque hay un
   input registrado que corresponde 1 a 1 con la comprobación del
   esquema. Solo al guardar: `precio_total` (es derivado; se valida en
   cuanto se toca el total o el descuento) y las cuatro coordenadas (las
   escribe el mapa). `usePackageForm` pinta esos campos desde el mismo
   `validationMap` que alimenta el banner, así que el input y la lista
   nunca dicen cosas distintas.
5. **Los `<input>` llevan `required` y el `<form>` lleva `noValidate`.**
   El atributo se queda por lo que anuncia a un lector de pantalla, pero
   la validación nativa se apaga: si no, el navegador bloquea el envío
   con su propio globo y los mensajes de Zod no llegan a verse nunca.

Los campos de dinero no son un `register` pelado: se enseñan con
separador de miles y se guardan crudos, y eso es `useNumericField`
(`useController` con un formateador por sentido). Estaba copiado cinco
veces entre `formatNumber` y `handleNumericChange`.

Con esto se borraron cinco archivos muertos de la familia del formulario,
sin un solo importador: `PackageForm.jsx` (378 líneas — el predecesor de
los subformularios, no su padre), `UsuariosAutorizadosSelector.jsx` (224,
lo reemplazó `UsuariosVisibilidadForm`), `ItineraryEditor.jsx` (97, lo
reemplazó el itinerario de texto libre), `ImagesSummary.jsx` (69) y
`GooglePlacesSearch.jsx` (3, un reexport de `LocationSearch`).

### El barrido de muertos por importadores

Buscar archivos muertos por nombre no sirve; hay que preguntar **quién los
importa**. Barrido completo de `src`: cada módulo contra las menciones de su
nombre en todo el repo. Salieron **cinco, 253 líneas, con cero menciones** —
ni en un barrel, ni en un `import()` dinámico, ni en todo el repo fuera de sí
mismos:

`AnimatedInput` (78), `AnimatedButton` (70), `AnimatedCard` (56),
`AlphaIndex` (30) y `AnimatedLayout` (19).

Cuatro eran una familia `Animated*` de framer-motion que nunca se cableó, y
`AlphaIndex` un índice A–Z para la página de destinos. Tres cosas que vale la
pena saber:

- **`AnimatedLayout` duplicaba el `AnimatePresence` que `App.tsx` hacía
  entonces.**
  Si alguien lo hubiera encontrado y cableado, habría montado dos
  `AnimatePresence` anidados — exactamente el riesgo que la fase 3 marcó como
  el mayor de todo el plan. (Hoy `App.tsx` ya no monta ninguno: el movimiento
  de página lo hace la transición de vista. Ver "La forma de navegar".)
- **`AnimatedButton` estaba bien escrito**, con un comentario razonando por
  qué sus mapas de variantes van a nivel de módulo. Código muerto bien
  escrito es el más difícil de borrar y el que más engaña: parece
  infraestructura.
- **Borrarlo dejó `easings.ts` a un solo importador** (`PageTransition`), no a
  cero. Comprobado después de borrar, no antes: un barrido de muertos puede
  crear más muertos.

**Los `index.ts` dan falso positivo** en este barrido, porque se importan por
carpeta (`from "@/features/package"`) y no por nombre de archivo. Igual
`test/setup.ts`, que lo nombra la configuración de vitest. Hay que filtrarlos.

`cn()` usa `extendTailwindMerge` con nuestras escalas propias de radio y
sombra. Sin declararlas, `cn("rounded-card", "rounded-full")` devuelve las
dos clases: twMerge no las ve en conflicto. **Si añades un token de una
escala nueva, decláraselo ahí.**

### SEO: cómo está montado

Los metadatos de cada página viven en `src/app/seo.js`, no repartidos por
las páginas, para poder revisar los títulos juntos: compiten entre sí en los
resultados. `usePageSeo(ROUTES.x)` deriva la canónica de la propia ruta.

**Toda página debe llamarlo**, incluidas las que no quieren título propio:
`useSEO` escribe en el `<head>` y no limpia al desmontar, así que una página
que no lo llama se queda con el head de la anterior. Las 11 del panel se
cubren con una sola llamada en `AdminLayout`.

El sitemap deriva de `SITEMAP_ROUTES` en `routes.js` y lo genera
`pnpm build`. No puede desincronizarse del router.

El teléfono real (`+52 618 453 7278`) ya está en el `telephone` del
`TravelAgency` de `index.html` y en el valor por defecto de
`ContactoSchema`. Al tocar ese `@graph`, comprobar que **sigue
parseando**: un JSON-LD roto es peor que uno incompleto, porque Google
descarta el bloque entero.

### Deuda de accesibilidad: cerrada, y eran 11, no 13

**Las once reglas de `jsx-a11y` están ahora en error**, y el linter da
cero. La nota anterior decía "13 avisos" sumando a mano "11 clics + 2
`<label>`"; medido, el total era **11 en 9 sitios**. También listaba la
zona de arrastre de `CloudinaryImageUploader`, que no dispara ninguna
regla. Contar de memoria otra vez.

**Cuatro de los once no eran defectos.** `no-noninteractive-element-interactions`
trae por defecto la familia `image` de `jsx-ast-utils`, es decir `onLoad`
y `onError`. En un `<img>` esas dos no son interacciones: son su ciclo de
carga, la forma nativa de saber si la imagen llegó. La regla lleva ahora
un `handlers` explícito sin esa familia, y eso es lo que le permite subir
a error diciendo lo que de verdad quiere decir. **Se verificó que el caso
sigue sin disparar** y que los otros cuatro sí, con un archivo de prueba
que se borró después.

El resto sí eran gaps, y el patrón del arreglo fue el mismo en todos:
**separar el atajo de ratón de la vía accesible, en vez de añadir un
`onKeyDown` al lado del `onClick`.**

- **`role="presentation"` es la salida que las reglas aceptan**
  —comprobado, no supuesto— y es honesta cuando el clic solo duplica un
  control que ya existe y es alcanzable. Se usa en el fondo del visor
  (`LightboxModal`), en el envoltorio del slide de `ImageCarousel` y en
  las dos superficies de arrastre de `DestinationImageManager`.
- **Nunca sobre el `<img>`**: un elemento presentacional pierde su `alt`.
  El handler sube al envoltorio y la imagen conserva su descripción.
- **Y nunca envolviendo la imagen en un `<button>`**, que es lo que
  pediría la lectura rápida: `react-responsive-carousel` clona los slides
  y los deja todos en el DOM, así que serían cinco paradas de tabulador
  **invisibles**. La vía de teclado ya existía ahí: el botón "Ver a
  pantalla completa", que abre el visor en el slide actual.

Dos sitios no tenían vía de teclado y **hubo que crearla**, porque marcar
presentacional lo que no tiene alternativa es tapar el agujero:

1. **El zoom del visor era solo doble clic.** Ahora hay un botón de
   ampliar/restablecer en la barra, con `aria-pressed`, y el doble clic
   sigue funcionando contra la misma función.
2. **Reordenar las imágenes de un paquete era solo arrastrar.** El orden
   no es decorativo: la primera imagen es la portada. Cada tarjeta lleva
   dos botones de mover, y el reordenado salió de `handleDrop` a un
   `moverImagen(desde, hasta)` que comparten los dos. Las capas de
   controles que solo salían con `group-hover` llevan ahora también
   `group-focus-within`: sin eso los botones nuevos existen, el tabulador
   llega y **no se ven**.

Los dos `<label>` de `HotelFinder` no etiquetaban nada: eran títulos de
campo. Pasan a `<span>`, que es lo que son. El de "Calificación", además,
**decía algo distinto a lo que oía un lector de pantalla** ("Valoración",
el valor por defecto del `<legend>` de `StarRating`); ahora se le pasa
`label="Calificación"` y coinciden.

**El visor se verificó en dos capas**: `LightboxModal.test.tsx` fija el
comportamiento —Escape, el botón Cerrar, que el fondo cierra, que **la imagen
no cierra**, el zoom por botón y por doble clic, y las flechas—; y el apilado
se midió con `elementFromPoint` sobre el DOM real volcado contra el CSS del
build.

**Ese apilado es la parte que no se podía razonar a ojo.** El envoltorio
de la imagen es un hijo flex **estático**, y un estático pinta por debajo
de cualquier posicionado con `z-auto`: el fondo `absolute inset-0` habría
tapado la foto y un clic sobre ella habría cerrado el visor. Funciona
porque **`z-index` sí aplica a un flex item aunque sea `position:
static`**. Y los botones necesitan un `z` por encima del envoltorio, no
por estética: se midió que **solapan** su caja —el de Cerrar en
escritorio, y la barra de navegación móvil a 375 px, donde el envoltorio
llega a 751 px y la barra empieza en 738—. Quedan tres capas explícitas:
fondo `z-0`, imagen `z-10`, controles `z-20`.

Ojo con `label-has-associated-control`: lleva `depth: 4` a propósito. Con
el 2 por defecto marca como "sin texto accesible" etiquetas que sí lo
tienen, solo que dentro de un `<div><span>`.

### El focus trap del visor: cerrado, y el filtro de visibilidad era el truco

Esta nota decía que `LightboxModal` no tiene focus trap ni restituye el
foco. Ya los tiene. Lo que estaba mal no era que faltara una comodidad:
el contenedor declaraba `role="dialog" aria-modal="true"`, y eso es una
**promesa que el comportamiento no cumplía**. `aria-modal` le dice a un
lector de pantalla que lo de fuera es inerte, pero **no hace que Tab se
pare**: se tabulaba del visor a los enlaces de la página de detrás, que
siguen en el DOM. Ninguna regla de `jsx-a11y` lo marca, porque los
atributos están bien puestos.

**Por qué a mano y no con la primitiva `Dialog` de Radix**, que es lo que
dice la excepción razonada 3: convertirlo es reestructurar un widget de
gestos —pinza, arrastre y doble toque—, y lo roto era el foco, no el resto.
Si algún día el visor se lleva a Radix, ese efecto se borra entero.

**Los gestos sí se pueden probar aquí**, y esta nota decía que no: con la API
simulada, y dedos emulados por CDP (`Input.dispatchTouchEvent`). Así salieron
cuatro defectos que con el ratón no se ven: deslizar a la foto anterior era
además el "atrás" del navegador; juntar dos dedos pasaba de foto, porque el
primero ya contaba como deslizar; ampliar en un teléfono partía del tamaño real
de la foto (×9,4 con una de 1.600 px, en vez de ×2); y el doble toque se
deshacía solo, con el `dblclick` que llega detrás.

**Y lo que no se podía razonar leyendo: el filtro de visibilidad.** Las
flechas están **duplicadas** —una pareja `hidden md:flex` y otra
`md:hidden`—, así que a cualquier ancho hay dos botones en el DOM con
`display: none`. Un trap que no los filtre pone paradas de tabulador en
controles invisibles, que es el defecto que esta misma sección describe
para el carrusel.

La primera versión filtraba mirando el estilo del **propio botón**, y
**medido en el navegador, eso no funciona**: `getComputedStyle` de un
hijo dentro de un padre con `display: none` devuelve el display **propio
del hijo** —`flex`, no `none`—. Las dos flechas ocultas pasaban el
filtro. Hay que **recorrer los ancestros**.
`offsetParent === null` también lo resolvería en el navegador, pero en
jsdom es **siempre** `null`: dejaría la lista vacía y las pruebas
del trap pasarían sin comprobar nada. El recorrido vale en los dos sitios
— sin CSS cargado nada está oculto, así que en las pruebas pasan todos.

**Verificado en los dos lados del breakpoint**, contra el build: 6 botones
en el DOM y **4 paradas** a 1024 px (las dos móviles fuera) y **4** a
375 px (las dos de escritorio fuera). Nunca una invisible.
Las pruebas del foco fijan el ciclo —envuelve por los dos lados, devuelve el
foco si se escapa fuera, y lo restituye a lo que abrió el visor— y
**fallan todas** con el trap quitado; las demás del visor pasan en los dos
casos.

### La regla 2.5, medida: cero derivados en `useState`

Es la única regla de la sección 2 que ningún linter ve. Medida buscando
efectos cuyo cuerpo es **solo** llamadas a `setX`, que es la forma del
anti-patrón: seis candidatos, **ninguno** es un derivado. Hoy ya no son efectos:
los tres de búsqueda usan `useDeferredValue` y el resto ajusta el estado en el
render.

- Dos cierran menús al navegar (`UnifiedNav`) y uno vacía una lista al
  cambiar de destino (`HotelFinder`): son **efectos secundarios**, no
  valores calculables en el render.
- Tres sincronizan una búsqueda **diferida** con el backend
  (`usePackageFilters`, `AdminMayoristasPage`, `MayoristasForm`). Un valor
  retrasado no se puede derivar en el render: el retraso _es_ el estado.
- `LocationSelector` espeja un prop en estado local porque el marcador
  **también** se mueve arrastrando. Es el patrón que React documenta para
  "estado que se reinicia al cambiar un prop".

Un detalle que salió de paso y **no** se tocó: los tres de búsqueda no son
tres copias de lo mismo. Dos usan `useDeferredValue` de React y
`MayoristasForm` escribe un temporizador de 400 ms a mano. **No es un
duplicado, es un compromiso**: un debounce ahorra peticiones al backend y
`useDeferredValue` no las limita, solo despriotiza el render. Unificarlos
cambia cuántas peticiones salen, y eso no se puede medir aquí sin API.

### La puerta de la fase 4 no estaba cerrada (resuelto en la fase 9)

La fase 4 declaró "cero usos de `indigo`, `purple` y `gray`" y no era
cierto: la medición fue sobre los atributos `className`, y eso deja fuera
los degradados guardados en **mapas de datos** (`gradient: "from-blue-500
to-indigo-600"` en `TrustBar`, `DestinationsPage`, `VerifyEmailPage`) y
las paradas en **estado** (`hover:from-indigo-700`). Quedaban 97 usos.

Al cerrarlo salieron tres defectos que el barrido había creado:

1. **67 clases con doble opacidad** (`bg-accent/10/80`, de
   `bg-emerald-100/80`). Tailwind no parsea el doble modificador y
   **descarta la clase entera**: esos elementos perdieron fondo, borde o
   anillo de foco.
2. **145 paradas de degradado huérfanas**: se quitó el `bg-gradient-to-*`
   y se dejaron los `hover:from-*`. No pintan nada y generaban 14,5 kb de
   CSS.
3. **Directivas de degradado sin ninguna parada**, porque el campo
   interpolado quedó en `""`. `VerifyEmailPage` tenía dos botones sin
   fondo con texto blanco, y `PapeleraItemCard` tarjetas sin fondo.

Y un patrón de modo oscuro: `from-white via-gray-50 to-white`. `white` es
un literal, no un token, así que ~20 superficies del panel salían
**blancas en oscuro**. Lo mismo la onda del pie, con tres hex claros fijos.

**Al medir una puerta de color, mide también los mapas de datos y los
prefijos de estado, no solo los `className` literales.**

### Las rampas crudas: cerradas, y la nota estaba mal en tres de cuatro

Esta nota decía "quedan degradados vivos con colores fuera de paleta
(`emerald`, `fuchsia`, `cyan`, `amber`)". **Medido: no hay ni un
`fuchsia`, ni un `cyan`, ni un `amber` en todo `src`.** Había un
`emerald`. El total real eran **8 usos en 4 sitios**, no una familia
abierta. Otra nota escrita de impresión y no de medición, como el
recuento de `jsx-a11y` y la puerta de color de la fase 4.

Ojo al medir esto: `lime`, `rose` y `gray` daban positivo y los tres eran
**subcadenas** — "a**lime**ntos", "max-p**rose**", "**gray**scale". Hay
que anclar el grep al prefijo de utilidad (`from-`, `bg-`, `text-`…) y al
número de la rampa.

**Hoy quedan cero rampas crudas fuera de paleta.** El único literal de
rampa que sigue vivo es deliberado: `from-slate-900/70
via-slate-800/30 mix-blend-multiply` en `DestinationImageManager`, que es
un **velo oscuro sobre una foto** para que se lea el texto encima. `slate`
es el neutro sancionado, y es el caso espejo de las `bg-white/<=30` sobre
foto o video que ya estaban anotadas como intencionales.

#### El último superviviente del barrido de contraste

Uno de los cuatro sitios no era decorativo: la insignia del filtro de
verificación de `/admin/usuarios` era `text-white` sobre
`from-yellow-500 to-orange-600` / `from-green-500 to-emerald-600`.
**Medido contra el CSS del build: 1,92:1** en el arranque del amarillo y
**2,28:1** en el verde. Con los tokens pareados, **7,78:1 y 7,31:1**,
iguales en los dos temas.

**Por qué sobrevivió, que es lo interesante**: el fondo se elegía en un
**ternario dentro de un template literal** —el constructo exacto que la
regla 4.1 prohíbe— y `text-white` estaba en una clase suelta al lado. Un
grep que busca fondo y texto en la misma línea no lo ve. Y su hermana de
dos líneas arriba, la insignia de rol, **ya estaba bien**
(`bg-warning-bg` + `text-warning-fg`): el arreglo era parecerse a su
vecina.

Dos cosas más que deja claras:

- **Un degradado hace que el contraste dependa de dónde cae el texto.** No
  se puede ni enunciar como un número. Es otra razón, además de la
  planitud de Adwaita, para no usarlo detrás de texto.
- **Verificado en el navegador, no leyendo hex del fuente.** La pantalla
  no se puede abrir sin credenciales, así que se inyectaron los cuatro
  pares sobre `bg-window` contra el CSS del build y se midió el valor
  **computado**, con el par retirado en la misma pasada como control
  (2,16:1, así que el aprobado no es un aprobado falso). Eso descarta
  además el modo de fallo de la fase 4: ninguna de las clases se
  **descarta**. El divisor de la ficha de paquete pasa a `via-border-subtle`
  y se comprobó que invierte solo —negro 15% en claro, blanco 15% en
  oscuro—, que es justo lo que un `blue-200` fijo no hacía.
  Y hay tres pruebas que fijan que **las dos clases del par salen del
  mismo ternario**, que es lo que impide que vuelvan a separarse.

### El modo oscuro se mide sobre el DOM, no por grep

Cerrar lo anterior dejó claro que buscar clases sospechosas no sirve como
medición: encuentra lo que ya sospechabas y calla sobre lo demás. El
método que sí funciona es **un detector de luminancia recorriendo el DOM
real con el tema oscuro puesto**, ruta por ruta y contra un build de
producción. Da una lista verificable en vez de una lista de corazonadas,
y además **confirma lo que ya está bien**, que es la mitad del valor.

Cinco trampas del detector, las cinco sufridas:

- **Ignorar el alfa da falsos positivos.** `bg-card` en oscuro es
  `rgba(255,255,255,.08)`; medido sin componer contra el fondo sale
  luminancia 1,00, es decir blanco puro. Hay que componer.
- **Un contenedor claro tapado por un `<video>` o una foto no es un
  defecto.** El buzón del héroe es el caso. Cada hallazgo se confirma
  leyendo el código antes de tocarlo. En el detector eso es: si la
  cadena de ancestros no llega a un fondo **opaco**, no se cuenta.
- **Parsear solo `rgb()`/`rgba()` deja ciego al alfa de Tailwind 4.**
  `bg-success-bg/90` se computa como `oklab(0.72 -0.14 0.06 / 0.9)`, no
  como `rgba(...)`. Un parser de `rgba` devuelve `null`, el detector lo
  toma por "sin fondo" y compone contra el ancestro: falso pase o falso
  fallo, en silencio. **La salida es pintar en un `<canvas>` 1×1**: el
  canvas parsea `oklab`, `color-mix` y lo que venga, y hace el
  compositing exacto sin matemáticas propias.
- **`html`, `body` y `#root` son transparentes en esta app.** El fondo
  oscuro lo pinta un envoltorio interno, así que un detector que empieza
  la pila en blanco mide todo el tema oscuro contra blanco. Para medir un
  par aislado hay que montarlo sobre `bg-window`, que sí es opaco en los
  dos temas (`#fafafa` / `#242424`).
- **Medir a mitad de una animación da `cr = 1` en masa.** Con
  `AnimatePresence` en transición —lo había al medirlo; las rutas ya no lo
  usan, pero `AnimatedSection` sí sigue— o con un `AnimatedSection` que aún
  no ha entrado, un ancestro está a `opacity: 0`: el primer plano compone
  exactamente al fondo y salen decenas de "fallos" con `fg === bg`. Hay
  que acumular la opacidad de **todos** los ancestros y saltar lo que no
  esté a 1, saltar lo que tenga `animationName`, y recorrer la página en
  scroll antes de medir para que los reveals hayan entrado. Y no vale
  navegar con `pushState` + `popstate`: las rutas con chunk perezoso
  quedan a medio montar y se miden 0 elementos sin que se note.

**Y la medición no cubre todo lo que parece.** Sin backend, `/paquetes`
cae en su estado de error: las insignias "Activo" no se pintan, así que
ahí el detector mide 31 elementos y ninguna insignia. Cuando el DOM no
se puede alcanzar, la verificación que queda es medir **los pares que el
código compone** contra el CSS del build —con los pares retirados en la
misma pasada, como control— y comprobar por lectura que cada sitio usa
el par. Eso sí cubre el panel de admin, que no tiene credenciales aquí.

Lo que encontró, ya corregido: cinco páginas enteras blancas en oscuro
por un envoltorio `from-slate-50 via-white to-blue-50`
(`DestinationsPage`, `MyPackagesPage`, `PackageViewPage`,
`NewPackagePage`, `RecommendedPackages`); 60 superficies de vidrio
`bg-white/50`–`/95` con `backdrop-blur`, que pasan a `bg-card` (se
conservan las `bg-white/<=30` sobre foto o video, donde el velo claro es
intencional); 16 paradas de degradado en `white` literal; 9 `bg-fg` con
`text-white` encima; 3 hex fijos; y 9 clases `drop-` truncadas que el
barrido scriptado de la fase 4 había dejado a medias.

**Verificado en los dos temas**: `/`, `/paquetes`, detalle de paquete,
`/contacto`, `/preguntas-frecuentes`, `/terminos`, `/privacidad`,
`/iniciar-sesion`, `/registro`.

Re-corrido al cerrar la fase 9, contra `pnpm preview`, con el detector
compuesto y su espejo (superficie oscura con texto oscuro en claro): las
nueve rutas más `/cookies` y una URL inventada salen limpias en oscuro.
Las tres superficies claras de `/` son píldoras blancas con texto
`#242424` —botones invertidos a propósito—, y la única de la ficha de
paquete es el contenedor de Leaflet, que ya estaba anotado. En claro
salió lo de los pares fondo/texto sobre superficie sólida, **ya
cerrado** (ver arriba).

El espejo en claro, además, se había corrido solo a un ancho. Los
paneles laterales de auth son `md:flex`: por debajo de 768 px están en
`display: none` y el detector los salta, que es por lo que los tres
textos invisibles de `/iniciar-sesion` no salieron en su día. **Medir en
los dos temas no basta: hay que medir también en los dos lados de cada
breakpoint que esconde superficie.**

Verificado de paso: una visita anónima con el almacenamiento limpio hace
**cero** llamadas a `/usuarios/profile`. Los 401 que aparecen en consola
vienen de un marcador de sesión viejo en `localStorage`, y son la
limpieza funcionando, no una regresión.

**Sin verificar, a propósito**: el panel de admin, porque no hay
credenciales en este entorno. Sus archivos entraron en el barrido de
tokens, pero eso es la corrección, no la comprobación. Y el fondo de los
mosaicos de Leaflet sigue claro en oscuro (`rgb(221,221,221)`): lo pinta
la librería, no es una clase de Tailwind.

### Nota sobre el barrido de la fase 4

El barrido fue scriptado y verificado con build, lint y revisión visual en
los dos temas, pero hay un residuo que conviene mirar con ojo humano: el
naranja original se mapeó a **aviso**, y en algún sitio eso puede quedar
semánticamente raro (ya se corrigió el CTA de WhatsApp de la página de
términos, que había quedado en ámbar). `bg-warning-bg` aparece en 21
archivos y la mayoría son avisos legítimos.

**El serif de la home ya no está**, y no era solo el `<h1>` del héroe:
eran **seis titulares** (`Hero` ×3, `GetStartedSection`, `GrowthSection`,
`Reviews`). `font-serif` no está declarado en el `@theme`, así que
resolvía al de Tailwind —`ui-serif, Georgia, Cambria, "Times New Roman"`—
y metía una segunda tipografía en silencio, tres líneas debajo del
comentario que dice "una sola familia, sin serif de display". Al quitar
la clase heredan `--default-font-family`, que es Inter.
Se comprobó en el DOM que los ocho titulares de 28 px para arriba
computan a `Inter` y que `document.fonts.check` da verdadero para la
combinación exacta de peso y tamaño —es decir, Inter se está usando de
verdad, no es un respaldo silencioso—, en claro, en oscuro y a 375 px,
sin desbordes. El `-tracking-[2.7px]` del héroe estaba afinado para el
serif y en Inter sigue leyéndose bien, así que no se tocó.
**La regla la sostiene ahora el linter**, no la revisión:
`no-restricted-syntax` marca `font-serif` en un literal o en una
plantilla, en **error**. Se verificó que dispara reintroduciendo la clase
en `Reviews` antes de dar el cambio por bueno. Si algún día se quiere un
serif de display, se declara el token y se quita esa regla: una decisión
deliberada, no un descuido.
