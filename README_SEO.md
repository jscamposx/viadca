# 🌎 Documentación de SEO - Viadca Viajes

Este documento detalla la estrategia de SEO del frontend de Viadca. **Todo el SEO se resuelve en el cliente**: no hay ningún middleware de servidor delante. Lo que sigue describe lo que hay desplegado, no lo que se planeó.

## 🏗️ Arquitectura de SEO

### 1. Navegación de Usuarios (SPA)

Para usuarios normales y crawlers modernos (Googlebot, Bingbot), el SEO se maneja dinámicamente en el cliente usando React.

- **Hook Principal:** `useSEO.js`
- **Funcionamiento:** Actualiza el `<head>` del documento en tiempo real cuando el usuario cambia de ruta.
- **Elementos gestionados:**
  - `<title>` dinámico.
  - `<meta name="description">`.
  - Canonical URLs.
  - JSON-LD (Datos estructurados).
  - Open Graph y Twitter Cards (para actualizaciones en caliente).

### 2. Previsualización en Redes Sociales — limitación conocida

Los scrapers de Facebook, WhatsApp, Twitter y LinkedIn **no ejecutan
JavaScript**, así que las etiquetas que escribe `useSEO` les son
invisibles. **Hoy un enlace a un paquete compartido en WhatsApp enseña la
tarjeta genérica de la home**, no la del paquete.

Hubo un `server-og.js` (middleware de Express que detectaba el
`User-Agent` y pre-renderizaba los Open Graph del paquete) y este
documento lo describía como activo. **No lo estaba, y no podía estarlo**:
importaba `express` y `node-fetch` sin declararlos como dependencia y no
había script `start`. Comprobado además contra producción —
`curl -sL -A facebookexternalhit https://viadca.app/paquetes/<codigo>` —
que lo que se sirve es el `index.html` estático con los OG genéricos.
El archivo se borró en vez de cablearlo porque no hay dónde correr un
proceso de Node en este despliegue.

**Corrección sobre quién sirve el sitio**, porque esto estaba mal y
cambia la recomendación de abajo. Lo que decía aquí era "delante hay
Cloudflare sirviendo estáticos". **Medido en las cabeceras: el origen es
Render.** Las respuestas de `https://viadca.app` llevan `rndr-id`, que es
el identificador de petición de Render, tanto en la home como en una URL
inventada. Cloudflare está **delante** como CDN (`server: cloudflare`,
`cf-cache-status`) y es quien hace el 301 de `www` al apex — ese redirect
**no** lleva `rndr-id`, así que lo resuelve el borde y no el origen.

Si se quiere recuperar la vista previa por paquete, las vías que encajan
con este despliegue son:

1. **Un Worker de Cloudflare** que haga lo mismo en el borde. Esto sigue
   siendo válido: un Worker corre sobre la zona, y la zona está proxied
   por Cloudflare aunque el origen sea Render.
   **Una Pages Function no**, y es el error que tenía este documento: las
   Pages Functions necesitan que el sitio esté alojado en Cloudflare
   Pages, y no lo está.
2. **Pre-renderizar los paquetes en el build**, emitiendo un HTML por
   paquete con sus OG. Esta es la que no depende del host.

Las dos son un proyecto aparte, no un arreglo. Lo que **no** hay que
hacer es resucitar el Express: su `og:url` apuntaba al host `www`, del
que producción redirige; pedía la lista entera de paquetes públicos en
cada petición de bot; e interpolaba el título del paquete dentro de un
atributo `content="…"` sin escapar, así que un título con comillas se
salía del atributo.

## 📍 SEO Local (Durango)

La estrategia principal es posicionar a Viadca como la agencia líder en Durango.

- **Keywords Específicas:** "Agencia de viajes en Durango", "Tours desde Durango", "Viajes Durango".
- **Geo Tags:** Implementados en `index.html` y JSON-LD.
  - Region: `MX-DUR`
  - Coordenadas: `24.0277, -104.6532`
- **Schema LocalBusiness:** Define claramente la ubicación física y área de servicio en Durango.

## 🔑 Estrategia de Keywords

El sitio utiliza una combinación de keywords estáticas (generales) y dinámicas (específicas del producto).

### 1. Keywords Estáticas (Globales)

Definidas en `index.html`, enfocadas en capturar tráfico local de alta intención:

- "agencia de viajes en Durango"
- "agencia de viajes Durango"
- "viajes Durango"
- "tours desde Durango"
- "paquetes vacacionales Durango"
- "viajes económicos Durango"
- "agencia viajes Durango Dgo"
- "viajes todo incluido Durango"
- "tours nacionales Durango"
- "viajes internacionales Durango"
- "mejores agencias de viajes Durango"
- "viajes baratos Durango"
- "cruceros desde Durango"
- "viajes a Europa desde Durango"
- "viajes a Cancún desde Durango"
- "tours organizados Durango"

### 2. Keywords Dinámicas (Por Paquete)

Generadas en `seoUtils.js` (`generatePackageKeywords`) para cada viaje específico:

**Generales:**

- "viajes", "viaje a medida", "tour organizado", "vacaciones", "turismo"

**Locales Reforzadas:**

- "Viadca Durango", "agencia de viajes en Durango centro", "agencia viajes confiable Durango"

**Transaccionales (Intención de Compra):**

- "cotizar viaje Durango", "reservar viaje Durango", "comprar paquete viaje Durango"

**Específicas del Producto (Variables):**

- **Destinos:** "viaje a Mazatlán", "tour Mazatlán desde Durango"
- **Duración:** "viaje 5 días"
- **Precio:** "viaje 5000 pesos", "oferta 5000 MXN"
- **Actividades:** Se extraen automáticamente del texto (ej: "cenotes", "playa", "senderismo", "all inclusive").
- **Hotel:** Nombre y categoría (ej: "Hotel Riu 5 estrellas").

## 🧬 Datos Estructurados (Schema.org)

Se inyectan scripts JSON-LD para ayudar a Google a entender el contenido.

| Tipo de Schema     | Uso                                                                                                          |
| ------------------ | ------------------------------------------------------------------------------------------------------------ |
| **TravelAgency**   | Schema principal de la organización. Define logo, dirección, teléfono y redes sociales.                      |
| **LocalBusiness**  | Refuerza la presencia local con horarios y ubicación.                                                        |
| **Product**        | Utilizado en páginas de Paquetes. Define precio, disponibilidad, imagen y rating.                            |
| **TourPackage**    | Específico para viajes. Define itinerario, duración y destinos. En prueba (Google a veces prefiere Product). |
| **BreadcrumbList** | Indica la jerarquía de navegación (Inicio > Viajes > Paquete).                                               |
| **WebSite**        | Para la caja de búsqueda de Google (Sitelinks Search Box).                                                   |
| **FAQPage**        | Preguntas frecuentes para obtener resultados enriquecidos en la SERP.                                        |

## 🛠️ Archivos Clave

### `src/hooks/useSEO.js`

El motor del SEO en cliente. Recibe un objeto de configuración (título, descripción, imagen, etc.) e inyecta o actualiza las etiquetas en el DOM. Soporta limpieza automática al desmontar componentes.

### `src/utils/seoUtils.js`

Contiene la lógica de negocio para generar el contenido SEO:

- **`generatePackageKeywords`**: Crea keywords long-tail basadas en el destino, duración y precio.
- **`generateSEOTitle` / `generateSEODescription`**: Crea textos persuasivos con emojis y CTAs para mejorar el CTR.
- **`generatePackageJsonLd`**: Construye los objetos JSON complejos para Schema.org.
- **`resolveImageUrlForSEO`**: Asegura que las imágenes siempre tengan una URL absoluta válida (maneja Cloudinary y fallbacks).

### `public/robots.txt`

Configuración de rastreo optimizada:

- **Permisos:** Acceso total a Googlebot.
- **Restricciones:** Bloqueo de áreas administrativas (`/admin`, `/perfil`, `/api`).
- **Sitemaps:** Referencia a `sitemap.xml`.

### `index.html`

Base del SEO estático. Incluye:

- Meta tags por defecto (viewport, charset).
- DNS Prefetch y Preconnect para rendimiento.
- Verificación de propiedad de Google.
- Favicons y configuración PWA.

## 📱 Meta Tags Sociales (Open Graph / Twitter)

Se configuran automáticamente para cada vista.

- **og:image**: Se selecciona inteligentemente (primera imagen del paquete, imagen subida o fallback).
- **product:price:amount**: Para etiquetas de productos en Facebook/Instagram.
- **twitter:card**: Configurado como `summary_large_image` para máximo impacto visual.

## 🚀 Performance y Core Web Vitals

El SEO técnico también incluye optimizaciones de velocidad:

- **Imágenes:** Uso de formatos AVIF/WebP y atributos `srcset` (vía Cloudinary).
- **Carga Diferida:** `DNS-prefetch` a dominios críticos.
- **Sitemap Dinámico:** Se genera en el build para incluir todas las URLs de paquetes activos.

## 📝 Checklist para nuevo contenido

Al crear una nueva página o feature, asegurar:

1.  Llamar a `useSEO()` con título y descripción únicos.
2.  Si es una página pública importante, agregarla a `sitemap.xml`.
3.  Verificar que las imágenes tengan `alt` text descriptivo.
