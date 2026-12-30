# 2. Arquitectura

## Las cuatro carpetas de `src`

```
src/
├── main.tsx          arranque: StrictMode → BrowserRouter → ErrorBoundary → App
├── App.tsx           providers + tabla de rutas
├── index.css         Tailwind, capa base, estilos globales
├── app/              composición: rutas, sesión, SEO, navegación, chrome
├── features/         un dominio por carpeta (home, package, admin, …)
├── shared/           piezas sin dominio: API, UI base, hooks, utilidades
├── styles/           theme.css (tokens) y animations.css
└── test/             todas las pruebas, espejando la estructura de src/
```

### Quién puede importar a quién

```mermaid
flowchart LR
  app["app<br/><small>composición y chrome</small>"]
  features["features/*<br/><small>dominios</small>"]
  shared["shared<br/><small>sin dominio</small>"]
  test["test"]

  app --> features
  app --> shared
  features --> app
  features --> features
  features --> shared
  test --> app & features & shared
```

`shared` **no importa nada de fuera de sí mismo**. Lo impone la regla
`boundaries/dependencies` del linter, en error, con política
`default: "disallow"` (configurada en `vite.config.js`). Se comprobó con una
sonda: un `import` de `@/features/home` dentro de `src/shared` da

```
error boundaries(dependencies): There is no policy allowing dependencies from
elements of type "shared" to elements of type "feature"
```

La regla necesita el resolver de alias (`import/resolver` → `typescript`) para
clasificar un `@/...`. Sin él no reporta nada y parece que funciona.

### `app`: la composición

Todo lo que **conoce rutas o sesión** es chrome y vive en `app`, aunque lo use
más de una feature:

| Archivo                                                                                      | Responsabilidad                                                        |
| -------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------- |
| `routes.ts`                                                                                  | **Única** fuente de rutas, builders (`toPackage`, …), `SITEMAP_ROUTES` |
| `AuthContext.tsx`, `authSessionStore.ts`, `useProfileQuery.ts`, `ProtectedRoute.tsx`         | Sesión ([doc 4](04-autenticacion.md))                                  |
| `perezosa.tsx`, `useNavegacionAnimada.ts`, `navegacionAnimada.ts`, `usePrecargaAlApuntar.ts` | Navegación ([doc 6](06-navegacion-y-rendimiento.md))                   |
| `rastro.ts`, `destinos.ts`, `scrollDePagina.ts`                                              | "Volver" y scroll ([doc 6](06-navegacion-y-rendimiento.md))            |
| `seo.ts`, `usePageSeo.ts`                                                                    | Metadatos por ruta ([doc 8](08-seo.md))                                |
| `themeStore.ts`, `motionStore.ts`                                                            | Preferencias de tema, acento y movimiento                              |
| `layout/`                                                                                    | Cabecera, pie, selector de tema, "Volver" y botón de subir             |
| `providers/`                                                                                 | `QueryProvider`, la fábrica del `QueryClient` y `HistorialProvider`    |
| `NotFoundPage.tsx`, `SkipLink.tsx`                                                           | 404 y enlace "saltar al contenido"                                     |

### `features`: un dominio por carpeta

| Feature        | Rutas que atiende                                                                                                           | Qué contiene                                                                                                                                      |
| -------------- | --------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------- |
| `home`         | `/`                                                                                                                         | Héroe con video, carrusel, reseñas, logos de partners                                                                                             |
| `destinations` | `/paquetes`                                                                                                                 | Listado público; búsqueda, categoría, orden y filtros en la URL                                                                                   |
| `package`      | `/paquetes/:url`                                                                                                            | Ficha: galería, itinerario, mapa de ruta, clima, hoteles, recomendados. **Además exporta los hooks de datos de paquetes** que usan otras features |
| `my-packages`  | `/mis-paquetes`                                                                                                             | Paquetes visibles para el usuario autenticado                                                                                                     |
| `contact`      | `/contacto`                                                                                                                 | Formulario y canales de contacto                                                                                                                  |
| `help`         | `/preguntas-frecuentes`                                                                                                     | FAQ por categorías                                                                                                                                |
| `legal`        | `/privacidad`, `/terminos`, `/cookies`                                                                                      | Avisos legales                                                                                                                                    |
| `auth`         | `/iniciar-sesion`, `/registro`, `/verificar-correo`, recuperación y restablecimiento de contraseña, `/aprobacion-pendiente` | Páginas de sesión y sus esquemas Zod                                                                                                              |
| `profile`      | `/perfil`                                                                                                                   | Perfil del usuario; su esquema lo reutiliza el panel                                                                                              |
| `admin`        | `/admin/**`                                                                                                                 | Panel completo: paquetes, mayoristas, usuarios, cola, papelera, perfil, configuración                                                             |

Estructura interna de una feature:

```
features/<dominio>/
├── index.ts          API pública: lo único que se importa desde fuera
├── pages/            ensamblan componentes; sin lógica ni HTTP
├── components/
├── hooks/            datos (TanStack Query) y lógica de UI
├── schemas.ts        esquemas Zod de formularios
├── utils/            módulos puros
└── <dominio>Types.ts tipos derivados de los esquemas
```

**Regla de la API pública:** desde fuera de una feature solo se importa su
`index.ts`. Esta regla **no la automatiza el linter** (`boundaries/entry-point`
está deprecada en la versión 7 del plugin); hoy se cumple y la sostiene la
revisión.

Hay **una excepción deliberada**: `App.tsx` importa cada página por su ruta
interna (`./features/package/pages/PackageViewPage`). Lo hace porque cada
`import()` dinámico es un chunk aparte; pasar por el `index.ts` metería todas
las páginas de la feature en el mismo chunk. El `index.ts` de `package` lo dice
en su comentario.

**Regla de las páginas:** una página en `pages/` solo ensambla. La única lógica
permitida es llamar a `useSEO`/`usePageSeo`, porque los metadatos de una
página pertenecen a la página.

### `shared`: sin dominio

| Carpeta          | Contenido                                                                                                                                                                                                                                |
| ---------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `api/`           | Cliente axios, servicios por recurso, esquemas Zod de las respuestas, `queryKeys`, `parseResponse`                                                                                                                                       |
| `components/ui/` | `Button`, `Card`, `Badge`, `Input`, `Dialog`, `BoxedList`, `Pagination`, `LightboxModal`, `OptimizedImage`, `ErrorScreen`/`ErrorState`, …                                                                                                |
| `components/`    | `ErrorBoundary`, `MontajeEscalonado` (monta sus hijos por tandas, una por fotograma), y en `dev/` la página `/__design`                                                                                                                  |
| `hooks/`         | `useUrlState`, `useRecordado`, `useEnVista` (si un elemento se ve), `useSEO`, `useDebouncedValue`, `useMediaQuery`, `useCierreAnimado`, `useBodyScrollLock`, …                                                                           |
| `services/`      | Servicios que no hablan con la API propia: `cloudinaryService`, `geocodingService` (Nominatim)                                                                                                                                           |
| `utils/`         | `cn`, `spring` (muelles), `conPrecarga` (un `lazy` que deja de suspender cuando su módulo ya está), `patchHelper`, lectores que estrechan `unknown` (`aTexto`, `esRegistro`, `jsonSeguro`, `estadoDeRuta`), `seoUtils`, fechas y precios |
| `siteOrigin.ts`  | El origen público del sitio. No importa nada, para que lo pueda leer también un script de Node                                                                                                                                           |

## Árbol de arranque y providers

```mermaid
flowchart TD
  A["StrictMode"] --> B["BrowserRouter"]
  B --> C["ErrorBoundary"]
  C --> D["QueryProvider<br/><small>QueryClient + devtools en desarrollo</small>"]
  D --> E["AuthProvider<br/><small>useAuth()</small>"]
  E --> F["AppRoutes"]
  F --> G["SkipLink"]
  F --> J["ScrollTopButton"]
  F --> H["Suspense fallback={null}"]
  H --> I["Routes location={mostrada}"]
```

Tres detalles de `AppRoutes` (`src/App.tsx`):

- `<Routes>` no recibe la ubicación del router sino **`mostrada`**, que va un
  paso por detrás: `useNavegacionAnimada` espera el chunk de la ruta que viene
  y corre la transición antes de dejarla pasar.
- Todo va dentro de `HistorialProvider`: qué páginas hay detrás de la que se ve
  (lo lee `BackLink`) y cómo se dejó esta (lo lee `useRecordado`).
- El `Suspense` tiene `fallback={null}`. No hay pantallas de carga al navegar
  (ver [doc 6](06-navegacion-y-rendimiento.md)).

## Mapa de rutas

Todas salen de `ROUTES` en `src/app/routes.ts`. Escribir un literal
`to="/..."` o `navigate("/...")` en otro sitio está prohibido.

| Ruta                                               | Página                        | Acceso          | Precarga ociosa                              |
| -------------------------------------------------- | ----------------------------- | --------------- | -------------------------------------------- |
| `/`                                                | `HomePage` (estática)         | público         | — (va en el bundle inicial)                  |
| `/paquetes`                                        | `DestinationsPage`            | público         | sí                                           |
| `/paquetes/:url`                                   | `PackageViewPage`             | público         | no (pesa: Leaflet y carrusel); sí al apuntar |
| `/contacto`                                        | `ContactPage`                 | público         | sí                                           |
| `/preguntas-frecuentes`                            | `FaqPage`                     | público         | sí                                           |
| `/privacidad`, `/terminos`, `/cookies`             | páginas legales               | público         | no                                           |
| `/iniciar-sesion`, `/registro`                     | auth                          | público         | no                                           |
| `/verificar-correo`                                | `VerifyEmailPage`             | público         | no                                           |
| `/recuperar-contraseña`, `/restablecer-contraseña` | auth                          | público         | no                                           |
| `/recuperar-contrasena`, `/restablecer-contrasena` | alias ASCII de las anteriores | público         | no                                           |
| `/aprobacion-pendiente`                            | `PendingApprovalPage`         | público         | no                                           |
| `/perfil`, `/mis-paquetes`                         | perfil, mis paquetes          | sesión          | no                                           |
| `/admin` y sus hijas                               | `AdminLayout` + `Outlet`      | **rol `admin`** | no                                           |
| `/__design`                                        | sistema de diseño             | solo `DEV`      | no                                           |
| `*`                                                | `NotFoundPage`                | público         | —                                            |

Rutas hijas de `/admin`: `paquetes`, `paquetes/nuevo`, `paquetes/editar/:id`,
`mayoristas`, `mayoristas/nuevo`, `mayoristas/editar/:id`, `usuarios`, `cola`,
`papelera`, `perfil`, `configuracion`. Se derivan de `ROUTES` con
`adminChildPath()` para que no puedan desincronizarse.

### Las dos rutas con tilde

`/recuperar-contraseña` y `/restablecer-contraseña` **no se renombran**: hay
correos de recuperación ya enviados con esas URL. Se guardan acentuadas (React
Router las codifica bien) y se montan además los alias ASCII de
`ASCII_ALIASES`, porque los clientes de correo codifican la `ñ` de forma
inconsistente. La canónica es siempre la acentuada y los alias no entran en el
sitemap.

### Enlaces con parámetros

Se construyen con los builders de `routes.ts`, nunca a mano:

```ts
import { toPackage, toAdminPackageEdit } from "@/app/routes";

<Link to={toPackage(paquete.codigoUrl)}>…</Link>
void navigate(toAdminPackageEdit(id));
```

## Excepciones razonadas

Varias reglas tienen excepciones escritas en `CLAUDE.md` §7 (por ejemplo,
`target="_blank"` en los enlaces legales del registro, o los diálogos de
confirmación fuera de la URL). **Son decisiones, no deuda**: no se "arreglan"
sin leer el motivo.
