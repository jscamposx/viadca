import { describe, expect, it } from "vite-plus/test";
import { ROUTES, SITEMAP_ROUTES, toPackage } from "@/app/routes";

describe("routes", () => {
  it("el sitemap solo publica rutas que existen", () => {
    // Antes publicaba /destinos y /aviso-privacidad, dos rutas inventadas.
    const declaradas = new Set(Object.values(ROUTES));
    for (const ruta of SITEMAP_ROUTES) {
      expect(declaradas, `${ruta} no esta en ROUTES`).toContain(ruta);
    }
  });

  it("el sitemap no publica nada privado", () => {
    const privadas = [
      ROUTES.login,
      ROUTES.register,
      ROUTES.profile,
      ROUTES.admin,
      ROUTES.myPackages,
    ];
    for (const ruta of privadas) {
      expect(SITEMAP_ROUTES).not.toContain(ruta);
    }
  });

  it("construye la ruta de un paquete", () => {
    expect(toPackage("cancun-5d")).toBe("/paquetes/cancun-5d");
  });

  it("conserva las rutas acentuadas tal cual", () => {
    // Hay correos de recuperacion ya enviados con estas URLs.
    expect(ROUTES.forgotPassword).toBe("/recuperar-contraseña");
    expect(ROUTES.resetPassword).toBe("/restablecer-contraseña");
  });
});
