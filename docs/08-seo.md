# 8. SEO

## Cómo llegan los metadatos al `<head>`

La app es una SPA sin prerenderizado: los metadatos los escribe el cliente con
`useSEO` (`src/shared/hooks/useSEO.ts`), que manipula el `<head>` en un
efecto: título, descripción, canónica, `robots`, Open Graph, Twitter, JSON-LD y
`theme-color`.

```mermaid
flowchart LR
  R["ROUTES.x"] --> PS["usePageSeo(ROUTES.x, overrides)"]
  T["PAGE_SEO<br/><small>app/seo.ts</small>"] --> PS
  PS -->|"canonical = SITE_ORIGIN + ruta"| U["useSEO(config)"]
  U --> H["&lt;head&gt;"]
```

| Pieza                  | Archivo                    | Papel                                                             |
| ---------------------- | -------------------------- | ----------------------------------------------------------------- |
| `SITE_ORIGIN`          | `shared/siteOrigin.ts`     | `https://viadca.app`. **Única fuente** del origen                 |
| `PAGE_SEO`             | `app/seo.ts`               | Título, descripción y `noindex` de cada ruta, todos juntos        |
| `ADMIN_SEO`            | `app/seo.ts`               | Lo mismo para todo el panel, aplicado una vez en `AdminLayout`    |
| `usePageSeo(ruta)`     | `app/usePageSeo.ts`        | Deriva la canónica de la ruta y aplica `PAGE_SEO`                 |
| `useSEO(config)`       | `shared/hooks/useSEO.ts`   | Escribe el `<head>`                                               |
| Generadores de paquete | `shared/utils/seoUtils.ts` | Título, descripción, keywords, JSON-LD, OG y Twitter de una ficha |

Los títulos están todos en `app/seo.ts` y no repartidos por las páginas porque
**compiten entre sí en los resultados**, y eso solo se ve mirándolos juntos.

### Reglas

- **Toda página llama a `usePageSeo` (o `useSEO`)**, incluso las que no
  quieren título propio. `useSEO` no limpia al desmontar: una página que no lo
  llama se queda con el `<head>` de la anterior.
- Las páginas de **auth, cuenta y admin van `noindex`**.
- `useSEO` depende del **contenido** de `config` (serializado), no de su
  identidad: cada página pasa un objeto literal nuevo en cada render.

### Ficha de paquete

`PackageViewPage` construye su SEO con los generadores de `seoUtils`
(`generateSEOTitle`, `generateSEODescription`, `generatePackageJsonLd`,
`generatePackageOG`, `generatePackageTwitter`) a partir de los datos del
paquete.

## `index.html`

Contiene los metadatos por defecto (los de la home) y un JSON-LD `@graph` de
`TravelAgency` con el teléfono real `+52 618 453 7278`. **Al tocar ese bloque,
comprobar que sigue siendo JSON válido**: un JSON-LD roto es peor que uno
incompleto, porque Google descarta el bloque entero.

`index.html`, `public/robots.txt` y el `homepage` de `package.json` no son
JavaScript y no leen `SITE_ORIGIN`: si el host cambia, van a mano.

## Sitemap y `robots.txt`

`pnpm build` ejecuta primero `scripts/generateSitemap.js`, que escribe
`public/sitemap.xml` **y** `public/robots.txt`:

- Las páginas estáticas salen de `SITEMAP_ROUTES` en `app/routes.ts`, así que
  el sitemap no puede desincronizarse del router. Una prueba fija que
  `SITEMAP_ROUTES ⊆ ROUTES`.
- Las fichas de paquete salen de `GET /paquetes/listado?limit=1000` (los
  activos con `codigoUrl`), con su primera imagen. Si la API no responde, el
  sitemap sale solo con las estáticas y el build **no falla**.
- **Todo valor interpolado pasa por `escaparXml`.** No es teórico: las URL de
  imagen de Pexels llevan `&` en la query, y hasta el 20 de diciembre de 2026
  el sitemap de producción era XML inválido por eso (3 de los 4 paquetes
  publicados). Un sitemap mal formado no rompe el build: se publica y Google
  lo descarta entero. `src/test/scripts/generateSitemap.test.ts` lo comprueba
  parseando el XML, no buscando texto.
- **`robots.txt` se deriva de `ROUTES`** y solo bloquea `/admin`. Las páginas
  de sesión y cuenta no se bloquean a propósito: llevan `noindex`, y un
  `Disallow` impediría que el buscador lo leyera. `public/robots.txt` no se
  edita a mano: el script lo sobrescribe en cada build.

## Lo que ve un crawler social

**No hay prerenderer.** Un bot que no ejecuta JavaScript (WhatsApp, Facebook,
X) recibe el `index.html` estático, así que un enlace a un paquete compartido
enseña la tarjeta **genérica de la home**. Se comprueba así (el `-L` importa,
porque `www` redirige):

```bash
curl -sL -A facebookexternalhit https://viadca.app/paquetes/<codigo> | grep "og:"
```

Las dos vías reales para arreglarlo, las dos son un proyecto aparte:

1. Un **Worker de Cloudflare** que reescriba los `og:*` de `/paquetes/:url`
   pidiendo el paquete a la API. Vale aunque el origen sea Render, porque la
   zona pasa por Cloudflare.
2. **Prerenderizar las fichas en el build**.

Una Pages Function de Cloudflare no sirve: exige que el sitio esté alojado en
Cloudflare Pages.

## Observaciones abiertas

Sin resolver:

- **Dos desacuerdos de datos sin resolver** entre los valores por defecto y lo
  que publica el SEO: el correo (`contacto.ts` frente al JSON-LD de
  `index.html`) y los nombres de usuario de Facebook e Instagram (`contacto.ts`
  frente a `seoUtils.ts`). Solo los puede cerrar quien sepa cuáles son los
  reales.
