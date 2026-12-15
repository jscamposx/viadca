import { beforeEach, describe, expect, it } from "vite-plus/test";

import {
  aplicarTema,
  leerPreferenciaGuardada,
  useThemeStore,
} from "@/app/themeStore";
import {
  centroDelElemento,
  fijarOrigenDelRevelado,
} from "@/shared/utils/viewTransition";

/**
 * jsdom no implementa `startViewTransition`, así que aquí se recorre
 * **siempre** la rama degradada: el tema se aplica sin transición. Eso no es
 * una limitación de las pruebas, es la mitad que importa — un navegador sin
 * soporte, o un usuario con `prefers-reduced-motion`, toman este mismo
 * camino, y lo que no puede pasar es que el tema no cambie.
 *
 * El revelado en sí se verificó en el navegador: `revelado-circular` corriendo
 * en `::view-transition-new(root)` con el origen en el centro del botón.
 */
describe("themeStore", () => {
  beforeEach(() => {
    localStorage.clear();
    delete document.documentElement.dataset.theme;
    useThemeStore.setState({ preferencia: "sistema" });
  });

  it("sin nada guardado, la preferencia es seguir al sistema", () => {
    expect(leerPreferenciaGuardada()).toBe("sistema");
  });

  it("un valor basura en el almacenamiento no se cuela como preferencia", () => {
    localStorage.setItem("viadca_tema", "fucsia");
    expect(leerPreferenciaGuardada()).toBe("sistema");
  });

  it("`sistema` borra el atributo, que es lo que devuelve el control al CSS", () => {
    document.documentElement.dataset.theme = "dark";
    aplicarTema("sistema");
    // Sin atributo, `theme.css` cae a `prefers-color-scheme`. Escribir un
    // tercer valor habría obligado a tocar el CSS.
    expect(document.documentElement.dataset.theme).toBeUndefined();
  });

  it("traduce al vocabulario que lee el CSS, que es en inglés", () => {
    aplicarTema("oscuro");
    expect(document.documentElement.dataset.theme).toBe("dark");
    aplicarTema("claro");
    expect(document.documentElement.dataset.theme).toBe("light");
  });

  it("cambiar de tema aplica y recuerda, aun sin transiciones de vista", () => {
    useThemeStore.getState().cambiarTema("oscuro");
    expect(document.documentElement.dataset.theme).toBe("dark");
    expect(localStorage.getItem("viadca_tema")).toBe("oscuro");
    expect(useThemeStore.getState().preferencia).toBe("oscuro");
  });

  it("volver a `sistema` olvida la elección en vez de guardarla", () => {
    useThemeStore.getState().cambiarTema("claro");
    useThemeStore.getState().cambiarTema("sistema");
    // Guardar "sistema" sería guardar "no he elegido", y entonces el día que
    // cambie el valor por defecto esta gente se quedaría anclada al viejo.
    expect(localStorage.getItem("viadca_tema")).toBeNull();
    expect(document.documentElement.dataset.theme).toBeUndefined();
  });
});

describe("el origen del revelado", () => {
  it("un elemento sin caja no da origen, y por eso devuelve undefined", () => {
    // Medido en el navegador: un elemento con `display: none` —el selector de
    // escritorio por debajo de `lg`— devuelve un rect de **ceros**, no null.
    // Sin este guard el revelado salía de la esquina superior izquierda.
    const oculto = document.createElement("div");
    document.body.appendChild(oculto);
    expect(centroDelElemento(oculto)).toBeUndefined();
    oculto.remove();
  });

  it("el radio llega a la esquina más lejana, no a la mitad de la pantalla", () => {
    fijarOrigenDelRevelado({ x: 0, y: 0 });
    const radio = Number.parseFloat(
      document.documentElement.style.getPropertyValue("--revelado-radio"),
    );
    // Desde una esquina, la más lejana es la diagonal entera. Si el radio se
    // quedara corto, el círculo acabaría dejando una franja del tema viejo.
    const diagonal = Math.hypot(window.innerWidth, window.innerHeight);
    expect(radio).toBeCloseTo(diagonal, 5);
  });

  it("la duración sale del radio y va acotada por los dos lados", () => {
    fijarOrigenDelRevelado({ x: 0, y: 0 });
    const grande =
      document.documentElement.style.getPropertyValue("--motion-revelado");
    // Un revelado corto no puede dar un latigazo ni uno largo arrastrarse: a
    // velocidad fija pasaría lo uno o lo otro.
    expect(Number.parseInt(grande, 10)).toBeGreaterThanOrEqual(420);
    expect(Number.parseInt(grande, 10)).toBeLessThanOrEqual(720);
  });
});
