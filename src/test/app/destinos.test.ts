import { describe, expect, it } from "vite-plus/test";

import { destinoDeVuelta, nombreDeDestino } from "@/app/destinos";
import { ASCII_ALIASES, ROUTES, toPackage } from "@/app/routes";

/** A dónde no vuelve nadie, y el porqué está en `destinos.ts`. */
const NUNCA = [
  ROUTES.verifyEmail,
  ROUTES.resetPassword,
  ROUTES.pendingApproval,
  ROUTES.adminPackageNew,
  ROUTES.adminPackageEdit,
  ROUTES.adminWholesalerNew,
  ROUTES.adminWholesalerEdit,
];

const concreta = (patron: string) => patron.replace(/:\w+/, "abc");

/** Las rutas de detrás, la más cercana primero, como las da el rastro. */
const previas = (...rutas: string[]) =>
  rutas.map((ruta, i) => ({ ruta, indice: rutas.length - 1 - i }));

describe("nombreDeDestino", () => {
  it("cada ruta de la app tiene nombre o está descartada a propósito", () => {
    for (const patron of Object.values(ROUTES)) {
      const nombre = nombreDeDestino(concreta(patron));
      if (NUNCA.includes(patron)) expect(nombre, patron).toBeUndefined();
      else expect(nombre, `${patron}: falta en DESTINOS`).toBeTruthy();
    }
  });

  it("reconoce la tilde como la escribe el navegador, y el alias sin ella", () => {
    const [alias] = Object.keys(ASCII_ALIASES);
    expect(nombreDeDestino(encodeURI(ROUTES.forgotPassword))).toBe(
      "a la recuperación de contraseña",
    );
    expect(nombreDeDestino(alias!)).toBe("a la recuperación de contraseña");
  });

  it("una dirección inventada no tiene nombre", () => {
    expect(nombreDeDestino("/no-existe")).toBeUndefined();
  });
});

describe("destinoDeVuelta", () => {
  it("es la página anterior", () => {
    expect(
      destinoDeVuelta(previas("/paquetes", "/"), toPackage("abc"), false),
    ).toEqual({ ruta: "/paquetes", indice: 1, nombre: "a paquetes" });
  });

  it("con una barra al final sigue siendo la misma página", () => {
    expect(
      destinoDeVuelta(previas("/paquetes/", "/"), "/paquetes", false),
    ).toMatchObject({ ruta: "/" });
    expect(nombreDeDestino("/")).toBe("al inicio");
  });

  it("salta las entradas de la misma página", () => {
    const destino = destinoDeVuelta(
      previas("/paquetes", "/paquetes", "/"),
      "/paquetes",
      false,
    );
    expect(destino).toMatchObject({ ruta: "/", indice: 0 });
  });

  it("dos paquetes distintos son dos páginas", () => {
    const destino = destinoDeVuelta(
      previas(toPackage("xyz"), "/paquetes"),
      toPackage("abc"),
      false,
    );
    expect(destino).toMatchObject({
      ruta: toPackage("xyz"),
      nombre: "al paquete",
    });
  });

  it("no vuelve a un enlace gastado ni a una dirección inventada", () => {
    const destino = destinoDeVuelta(
      previas(ROUTES.verifyEmail, "/no-existe", "/paquetes"),
      ROUTES.home,
      false,
    );
    expect(destino).toMatchObject({ ruta: "/paquetes" });
  });

  it("sin sesión salta las páginas privadas; con sesión, las de entrar", () => {
    const detras = previas(ROUTES.login, ROUTES.admin, ROUTES.faq);
    expect(destinoDeVuelta(detras, "/", false)).toMatchObject({
      ruta: ROUTES.login,
    });
    expect(destinoDeVuelta(detras, "/", true)).toMatchObject({
      ruta: ROUTES.admin,
    });
    expect(
      destinoDeVuelta(previas(ROUTES.admin, ROUTES.faq), "/", false),
    ).toMatchObject({ ruta: ROUTES.faq });
  });

  it("sin nada a lo que volver no hay destino", () => {
    expect(destinoDeVuelta([], "/paquetes", false)).toBeNull();
    expect(
      destinoDeVuelta(previas(ROUTES.verifyEmail), "/paquetes", false),
    ).toBeNull();
  });
});
