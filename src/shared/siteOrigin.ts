/**
 * El origen público del sitio. **Una sola fuente, a propósito.**
 *
 * Estaba escrito a mano en 16 sitios de `index.html`, 13 de `seoUtils`, el
 * generador de sitemap y `robots.txt`, con dos constantes (`SITE_URL` y
 * `SITE_ORIGIN`) que ya existían y que nadie usaba del todo. El resultado
 * fue que todo el sitio publicaba canónicas, `og:url` y sitemap en
 * `https://www.viadca.app` mientras producción devolvía **301** a
 * `https://viadca.app`: cada URL declarada apuntaba a una redirección.
 *
 * Este archivo no importa nada aposta: así lo puede leer también
 * `scripts/generateSitemap.js`, que corre en Node pelado (quita los tipos
 * de serie) y no puede cargar `seoUtils` ni `import.meta.env`.
 *
 * Lo que **no** cubre, porque no es JavaScript: `index.html`,
 * `public/robots.txt` y el `homepage` de `package.json`. Si el host
 * cambia, esos tres van a mano.
 */
export const SITE_ORIGIN = "https://viadca.app";
