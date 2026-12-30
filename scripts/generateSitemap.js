import fs from "fs";
import path from "path";
// La lista sale de routes.ts para que no pueda desincronizarse del router:
// antes publicaba /destinos y /aviso-privacidad, dos rutas que no existian.
// Se importa el .ts directamente: Node >= 23.6 quita los tipos de serie
// (>= 22.6 con --experimental-strip-types). `routes.ts` no exporta tipos,
// asi que no hace falta nada mas.
import { ROUTES, SITEMAP_ROUTES } from "../src/app/routes.ts";
// Mismo motivo para el origen: estaba escrito aqui a mano y acabo en `www`,
// que produccion redirige al apex. `siteOrigin.ts` no importa nada, asi que
// Node lo carga igual que `routes.ts`.
import { SITE_ORIGIN } from "../src/shared/siteOrigin.ts";

/**
 * Script para generar sitemap.xml dinámico con paquetes
 * Ejecutar en build time: node scripts/generateSitemap.js
 */

const DOMAIN = SITE_ORIGIN;
const API_URL = (
  process.env.VITE_API_URL ||
  process.env.VITE_API_BASE_URL ||
  "http://localhost:3000"
).replace(/\/$/, "");

async function fetchPackages() {
  try {
    const response = await fetch(`${API_URL}/paquetes/listado?limit=1000`);
    const data = await response.json();
    return Array.isArray(data) ? data : data.data || [];
  } catch (error) {
    console.error("Error fetching packages:", error);
    return [];
  }
}

/**
 * Escapa un valor para meterlo en el texto de un elemento XML.
 *
 * Sin esto, un título como "Cancún & Riviera" —o la query de una URL de
 * imagen, que lleva `&`— deja el sitemap mal formado, y un sitemap mal
 * formado no da error en el build: se publica y Google lo descarta entero.
 */
const ESCAPES_XML = {
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&apos;",
};

function escaparXml(valor) {
  return String(valor ?? "").replace(/[&<>"']/g, (c) => ESCAPES_XML[c]);
}

function formatDate(date) {
  return new Date(date || Date.now()).toISOString().split("T")[0];
}

function generateSitemap(packages = []) {
  // Prioridad por profundidad: la home manda, el listado va detras y lo
  // legal cierra. Las rutas vienen de SITEMAP_ROUTES, que solo incluye
  // paginas publicas e indexables.
  const PRIORIDAD = {
    "/": { priority: "1.0", changefreq: "daily" },
    "/paquetes": { priority: "0.9", changefreq: "daily" },
    "/preguntas-frecuentes": { priority: "0.7", changefreq: "weekly" },
    "/contacto": { priority: "0.6", changefreq: "monthly" },
  };
  const staticUrls = SITEMAP_ROUTES.map((ruta) => ({
    loc: ruta === "/" ? "" : ruta,
    ...(PRIORIDAD[ruta] ?? { priority: "0.3", changefreq: "yearly" }),
  }));

  const urls = [
    // Static pages
    ...staticUrls.map(
      (page) => `  <url>
    <loc>${DOMAIN}${page.loc}</loc>
    <lastmod>${formatDate()}</lastmod>
    <changefreq>${page.changefreq}</changefreq>
    <priority>${page.priority}</priority>
  </url>`,
    ),

    // Package pages
    ...packages
      .filter((pkg) => pkg.activo && pkg.codigoUrl)
      .map((pkg) => {
        const imageTag = pkg.primera_imagen
          ? `
    <image:image>
      <image:loc>${escaparXml(pkg.primera_imagen)}</image:loc>
      <image:title>${escaparXml(pkg.titulo)}</image:title>
      <image:caption>${escaparXml(`Paquete de ${pkg.duracion_dias} días - ${pkg.titulo}`)}</image:caption>
    </image:image>`
          : "";

        return `  <url>
    <loc>${escaparXml(`${DOMAIN}/paquetes/${pkg.codigoUrl}`)}</loc>
    <lastmod>${formatDate(pkg.fecha_modificacion || pkg.fecha_creacion)}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>0.8</priority>${imageTag}
  </url>`;
      }),
  ];

  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
${urls.join("\n")}
</urlset>`;
}

/**
 * El robots.txt, derivado de `ROUTES` como el sitemap.
 *
 * Antes era una plantilla escrita a mano que bloqueaba `/login` y
 * `/dashboard` y permitía `/destinos`: tres rutas que esta app no tiene.
 *
 * Solo se bloquea el panel. Las páginas de sesión y de cuenta **no** van
 * aquí a propósito: ya llevan `noindex`, y un `Disallow` impediría que el
 * buscador las rastree y lea ese `noindex`, así que un enlace externo a
 * ellas podría acabar indexado como URL sin contenido.
 */
function generateRobots() {
  return `User-agent: *
Allow: /
Disallow: ${ROUTES.admin}

Sitemap: ${DOMAIN}/sitemap.xml
`;
}

async function main() {
  console.log("🗺️ Generando sitemap dinámico...");

  try {
    const packages = await fetchPackages();
    console.log(`📦 ${packages.length} paquetes encontrados`);

    const sitemap = generateSitemap(packages);
    const outputPath = path.join(process.cwd(), "public", "sitemap.xml");

    fs.writeFileSync(outputPath, sitemap, "utf-8");
    console.log(`✅ Sitemap generado: ${outputPath}`);

    // Generar robots.txt mejorado
    const robotsTxt = generateRobots();

    const robotsPath = path.join(process.cwd(), "public", "robots.txt");
    fs.writeFileSync(robotsPath, robotsTxt, "utf-8");
    console.log(`🤖 robots.txt actualizado: ${robotsPath}`);
  } catch (error) {
    console.error("❌ Error generando sitemap:", error);
    process.exit(1);
  }
}

if (import.meta.url === `file://${process.argv[1]}`) {
  main();
}

export { generateSitemap, generateRobots, fetchPackages };
