import { describe, expect, it } from "vite-plus/test";
import {
  generateRobots,
  generateSitemap,
} from "../../../scripts/generateSitemap.js";
import { ROUTES, SITEMAP_ROUTES } from "@/app/routes";

/**
 * Un XML mal formado no da error en el build: se publica, y Google descarta
 * el sitemap entero. Por eso se comprueba parseándolo, no buscando texto.
 */
const parsear = (xml: string) =>
  new DOMParser().parseFromString(xml, "application/xml");

const errorDeXml = (xml: string) =>
  parsear(xml).getElementsByTagName("parsererror").length > 0;

const paquete = (titulo: string) => ({
  activo: true,
  codigoUrl: "WMYv0",
  titulo,
  duracion_dias: 5,
  primera_imagen: "https://res.cloudinary.com/x/image/upload/a.jpg?w=1&h=2",
});

describe("generateSitemap", () => {
  it("es XML válido con las páginas estáticas solas", () => {
    expect(errorDeXml(generateSitemap([]))).toBe(false);
  });

  it("sigue siendo XML válido con & y < en el título del paquete", () => {
    const xml = generateSitemap([paquete("Cancún & Riviera <Maya>")]);

    expect(errorDeXml(xml)).toBe(false);
    const titulo = parsear(xml).getElementsByTagName("image:title")[0];
    expect(titulo?.textContent).toBe("Cancún & Riviera <Maya>");
  });

  it("escapa también el & de la query de la imagen", () => {
    const xml = generateSitemap([paquete("Mazatlán")]);

    expect(errorDeXml(xml)).toBe(false);
    const loc = parsear(xml).getElementsByTagName("image:loc")[0];
    expect(loc?.textContent).toBe(
      "https://res.cloudinary.com/x/image/upload/a.jpg?w=1&h=2",
    );
  });

  it("publica cada ruta de SITEMAP_ROUTES y el paquete activo", () => {
    const xml = generateSitemap([paquete("Mazatlán")]);
    const locs = [...parsear(xml).getElementsByTagName("loc")].map(
      (n) => n.textContent,
    );

    expect(locs).toHaveLength(SITEMAP_ROUTES.length + 1);
    expect(locs).toContain("https://viadca.app/paquetes/WMYv0");
  });
});

describe("generateRobots", () => {
  const robots = generateRobots();
  const rutasDe = (directiva: string) =>
    robots
      .split("\n")
      .filter((l) => l.startsWith(`${directiva}:`))
      .map((l) => l.slice(directiva.length + 1).trim());

  it("bloquea el panel", () => {
    expect(rutasDe("Disallow")).toContain(ROUTES.admin);
  });

  it("no nombra rutas que la app no tiene", () => {
    const existentes = Object.values(ROUTES);
    for (const ruta of [...rutasDe("Disallow"), ...rutasDe("Allow")]) {
      if (ruta === "/") continue;
      expect(existentes).toContain(ruta);
    }
  });

  it("apunta al sitemap del apex", () => {
    expect(rutasDe("Sitemap")).toEqual(["https://viadca.app/sitemap.xml"]);
  });
});
