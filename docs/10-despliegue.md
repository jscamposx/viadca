# 10. Despliegue e infraestructura

## Topología

```mermaid
flowchart LR
  V["Visitante"] --> CF["Cloudflare<br/><small>CDN · 301 de www al apex</small>"]
  CF --> R["Render<br/><small>sitio estático: dist/</small>"]
  V -. "XHR" .-> API["api.viadca.app"]
  V -. "subida directa" .-> CL["Cloudinary"]
  V -. "clima, teselas, geocodificación" .-> T["OpenWeather · MapTiler/OSM · Nominatim"]
```

- **Origen: Render.** Las respuestas llevan `rndr-id`, su identificador de
  petición. El servicio se creó desde el panel de Render: **no hay
  `render.yaml`** en el repositorio.
- **Delante: Cloudflare**, como CDN. Es quien hace el 301 de
  `https://www.viadca.app` al apex (esa respuesta no lleva `rndr-id`).
- **No hay nginx** en el camino de ninguna petición (ver abajo).
- **No hay proceso de Node** en producción: el sitio es estático.

## Qué se publica

`pnpm build` produce `dist/` con:

- `index.html` y los chunks con hash en `dist/assets/`.
- Versiones `.gz` y `.br` de cada archivo de más de 1 KB.
- `sitemap.xml` y `robots.txt` regenerados (ver [doc 8](08-seo.md)).
- **Sourcemaps** (`.map`), porque `build.sourcemap` es `true`.

El build necesita la URL de la API en el entorno (`VITE_API_URL` o
`VITE_API_BASE_URL`) por dos motivos: Vite la incrusta en el bundle y el
generador de sitemap la usa para listar los paquetes.

Como es una SPA con `BrowserRouter`, el servidor tiene que devolver
`index.html` para cualquier ruta que no sea un archivo (reescritura a
`/index.html`). Una URL inventada la resuelve la app con su `NotFoundPage`.

### Estado del despliegue

Medido el 20 de diciembre de 2026: producción responde con
`last-modified: 18 de diciembre de 2026` y ya publica el teléfono real en el
JSON-LD. Es decir, **el `main` actual está desplegado**, incluidas las nueve
fases de la reforma. El aviso de `CLAUDE.md` §10 ("nada de esto está
desplegado") describe un estado anterior.

## Pendiente del lado del servidor

Nada de esto se arregla desde el código: hay que hacerlo en el panel de Render
(o en Cloudflare, donde se indica).

### Cabeceras de seguridad

`nginx.conf` es una **plantilla que nunca se desplegó** (su `server_name`
lleva `https://`, que nginx no acepta; los certificados están comentados; el
`root` apunta a un proyecto viejo). Se conserva porque es **la única
especificación de la política de cabeceras** que existe en el repositorio.
Medido contra producción:

| Cabecera que pide `nginx.conf`    | ¿Llega? |
| --------------------------------- | ------- |
| `X-Content-Type-Options: nosniff` | sí      |
| `X-Frame-Options: DENY`           | no      |
| `Strict-Transport-Security`       | no      |
| `Referrer-Policy`                 | no      |
| `X-XSS-Protection`                | no      |
| `Content-Security-Policy`         | no      |

Render permite declarar cabeceras por ruta en la configuración del sitio
estático. Antes de activar la `Content-Security-Policy`, conviene listar todos
los orígenes externos que usa la app para no romper ninguno: la API,
Cloudinary (subida e imágenes servidas desde `res.cloudinary.com`), OpenWeather,
MapTiler u OpenStreetMap (teselas), Nominatim, Pexels y Google Fonts (Inter).
Los videos del héroe se sirven desde el propio sitio (`public/videos`).

### Caché de los assets con hash

Los archivos de `dist/assets/` llevan un hash en el nombre: son inmutables por
construcción. Hoy se sirven con `public, max-age=0, s-maxage=300`, así que el
visitante que vuelve **revalida cada archivo** en vez de tenerlo en caché un
año. Lo correcto, en Render:

```
/assets/*   Cache-Control: public, max-age=31536000, immutable
/index.html Cache-Control: no-cache
```

`index.html` sí debe revalidarse siempre, porque es el que apunta a los
nombres con hash nuevos.

### Sourcemaps públicos

Los `.map` se sirven en producción (comprobado: `GET /assets/index-*.js.map`
responde 200). Con ellos cualquiera puede leer el **código fuente completo**,
comentarios incluidos. No contiene secretos (las claves `VITE_*` ya viajan en
el bundle de todas formas, como en cualquier SPA), pero sí toda la lógica.

Opciones, de menos a más trabajo:

1. `build.sourcemap: "hidden"`: se generan pero el `.js` no los referencia.
   Siguen descargables si se sabe la URL.
2. No subirlos (`sourcemap: false`, o borrarlos de `dist/` antes de publicar).
3. Subirlos solo a un servicio de errores, si algún día se añade uno.

### Las claves `VITE_*` son públicas

Todo lo que empieza por `VITE_` se incrusta en el JavaScript que descarga el
visitante. Las claves de OpenWeather, Pexels y MapTiler, y el preset de
Cloudinary, **son visibles para cualquiera**. Es aceptable si cada clave está
restringida en su proveedor (por dominio de referencia, por cuota, preset sin
firma limitado a una carpeta). Revisar esas restricciones es parte del
despliegue.

## Prerenderizado de Open Graph

No existe. Ver [doc 8](08-seo.md#lo-que-ve-un-crawler-social) para las dos
vías posibles (Worker de Cloudflare o prerenderizar en el build).

## Comprobaciones rápidas contra producción

```bash
curl -sI https://viadca.app | grep -iE "last-modified|cache-control|rndr-id"
```

```bash
curl -sI https://www.viadca.app | head -1
```

```bash
curl -sL -A facebookexternalhit https://viadca.app/paquetes/<codigo> | grep "og:"
```
