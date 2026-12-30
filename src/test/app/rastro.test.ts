import { NavigationType } from "react-router-dom";
import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from "vite-plus/test";

/**
 * El rastro lee `history.state` una sola vez, al importarse: eso es una
 * recarga. Por eso cada caso vuelve a importar el módulo, y las entradas se
 * escriben con la misma forma con la que las escribe React Router.
 */
const importar = async () => {
  vi.resetModules();
  return import("@/app/rastro");
};

type Rastro = Awaited<ReturnType<typeof importar>>;

const { Pop, Push, Replace } = NavigationType;

const estado = (idx: number, key: string) => ({ usr: null, key, idx });

/** Abre una pestaña en `url`: sin estado, y el router le pone un 0. */
const abrir = async (url: string) => {
  window.history.pushState(null, "", url);
  const rastro = await importar();
  window.history.replaceState({ idx: 0 }, "");
  rastro.registrar(Pop);
  return rastro;
};

/** Pide otra página sin haber llegado a ver la de ahora. */
const pedir = (rastro: Rastro, url: string, idx: number) => {
  window.history.pushState(estado(idx, `clave-${idx}`), "", url);
  return rastro.registrar(Push);
};

/** Sale de una página que se estaba viendo, que es cuando se anota su scroll. */
const ir = (rastro: Rastro, url: string, idx: number) => {
  if (rastro.scrollDe(idx - 1) === undefined) {
    rastro.anotarScroll(idx - 1, window.location.pathname, 0);
  }
  return pedir(rastro, url, idx);
};

/** El historial ya está en otra entrada, como tras pulsar atrás. */
const volverA = (rastro: Rastro, url: string, idx: number) => {
  window.history.replaceState(estado(idx, `clave-${idx}`), "", url);
  return rastro.registrar(Pop);
};

const rutas = (rastro: Rastro, indice: number) =>
  rastro.previasDe(indice).map(({ ruta }) => ruta);

beforeEach(() => {
  window.sessionStorage.clear();
});

afterEach(() => {
  vi.restoreAllMocks();
});

describe("rastro", () => {
  it("da las páginas de detrás, la más cercana primero", async () => {
    const rastro = await abrir("/");
    ir(rastro, "/paquetes", 1);
    const indice = ir(rastro, "/paquetes/abc", 2);
    expect(rastro.previasDe(indice)).toEqual([
      { ruta: "/paquetes", indice: 1 },
      { ruta: "/", indice: 0 },
    ]);
  });

  it("no cuenta una página que se pidió y no llegó a verse", async () => {
    const rastro = await abrir("/paquetes");
    ir(rastro, "/paquetes/abc", 1);
    expect(rutas(rastro, pedir(rastro, "/paquetes/xyz", 2))).toEqual([
      "/paquetes",
    ]);
  });

  it("no cuenta las que el navegador ya ha tirado del historial", async () => {
    const rastro = await abrir("/");
    ir(rastro, "/paquetes", 1);
    const indice = ir(rastro, "/paquetes/abc", 2);
    vi.spyOn(window.history, "length", "get").mockReturnValue(2);
    expect(rutas(rastro, indice)).toEqual(["/paquetes"]);
  });

  it("navegar después de volver abre otro camino", async () => {
    const rastro = await abrir("/");
    ir(rastro, "/paquetes", 1);
    ir(rastro, "/paquetes/abc", 2);
    volverA(rastro, "/", 0);
    ir(rastro, "/terminos", 1);
    expect(rutas(rastro, ir(rastro, "/cookies", 2))).toEqual([
      "/terminos",
      "/",
    ]);
  });

  it("entrar otra vez en una página no hereda el scroll de la visita descartada", async () => {
    const rastro = await abrir("/");
    ir(rastro, "/paquetes", 1);
    rastro.anotarScroll(1, "/paquetes", 420);
    volverA(rastro, "/", 0);
    ir(rastro, "/paquetes", 1);
    expect(rastro.scrollDe(1)).toBeUndefined();
  });

  it("no apunta el scroll de una página en la entrada de otra", async () => {
    const rastro = await abrir("/");
    ir(rastro, "/iniciar-sesion", 1);
    window.history.replaceState(estado(1, "b"), "", "/paquetes");
    rastro.registrar(Replace);
    rastro.anotarScroll(1, "/iniciar-sesion", 420);
    expect(rastro.scrollDe(1)).toBeUndefined();
    rastro.anotarScroll(1, "/paquetes", 300);
    expect(rastro.scrollDe(1)).toBe(300);
  });

  it("volver no pierde lo de delante: se puede ir adelante otra vez", async () => {
    const rastro = await abrir("/");
    ir(rastro, "/paquetes", 1);
    ir(rastro, "/paquetes/abc", 2);
    volverA(rastro, "/paquetes", 1);
    expect(rutas(rastro, volverA(rastro, "/paquetes/abc", 2))).toEqual([
      "/paquetes",
      "/",
    ]);
  });

  it("lo que el navegador enseñó al volver no cuenta para lo que se abra después", async () => {
    const rastro = await abrir("/");
    ir(rastro, "/paquetes", 1);
    const aviso = new PopStateEvent("popstate");
    window.dispatchEvent(Object.assign(aviso, { hasUAVisualTransition: true }));
    volverA(rastro, "/", 0);
    expect(rastro.yaSeVio()).toBe(true);
    ir(rastro, "/paquetes", 1);
    expect(rastro.yaSeVio()).toBe(false);
  });

  it("un ancla nativa recupera su sitio en el historial", async () => {
    const rastro = await abrir("/preguntas-frecuentes");
    // El navegador crea la entrada sin estado; el router la numeraría con 1.
    ir(rastro, "/terminos", 1);
    window.history.pushState(null, "", "/terminos#main-content");
    expect(rastro.registrar(Pop)).toBe(2);
    expect(window.history.state).toMatchObject({ idx: 2 });
    // Pulsarla otra vez reemplaza la entrada: no suma.
    window.history.replaceState(null, "", "/terminos#main-content");
    expect(rastro.registrar(Pop)).toBe(2);
  });

  it("un ancla nativa no hereda el scroll de la entrada que sustituye", async () => {
    const rastro = await abrir("/terminos");
    ir(rastro, "/terminos#pagos", 1);
    rastro.anotarScroll(1, "/terminos", 900);
    volverA(rastro, "/terminos", 0);
    window.history.pushState(null, "", "/terminos#main-content");
    expect(rastro.registrar(Pop)).toBe(1);
    expect(rastro.scrollDe(1)).toBeUndefined();
  });

  it("recargar conserva el rastro y dónde se quedó cada página", async () => {
    const antes = await abrir("/paquetes");
    antes.anotarScroll(0, "/paquetes", 420);
    ir(antes, "/paquetes/abc", 1);
    antes.guardarRastro();

    const despues = await importar();
    const indice = despues.registrar(Pop);
    expect(rutas(despues, indice)).toEqual(["/paquetes"]);
    expect(despues.scrollDe(0)).toBe(420);
  });

  it("abrir otra vez la misma dirección es entrar de nuevo, sin perder lo de detrás", async () => {
    const antes = await abrir("/paquetes");
    ir(antes, "/paquetes/abc", 1);
    antes.anotarScroll(1, "/paquetes/abc", 1200);
    antes.recuerdosDe(1)!.dias = [2];
    antes.guardarRastro();
    vi.spyOn(window.performance, "getEntriesByType").mockReturnValue([
      { type: "navigate" } as PerformanceNavigationTiming,
    ]);

    const despues = await importar();
    expect(despues.registrar(Pop)).toBe(1);
    expect(despues.scrollDe(1)).toBeUndefined();
    expect(despues.recuerdosDe(1)).toEqual({});
    expect(rutas(despues, 1)).toEqual(["/paquetes"]);
  });

  it("no hereda el rastro de otro historial con el mismo número", async () => {
    const antes = await abrir("/admin");
    ir(antes, "/admin/usuarios", 1);
    antes.guardarRastro();

    window.history.pushState(estado(1, "otra"), "", "/paquetes");
    const despues = await importar();
    expect(rutas(despues, despues.registrar(Pop))).toEqual([]);
  });

  it("una visita nueva en la misma pestaña empieza de cero", async () => {
    const antes = await abrir("/admin");
    antes.anotarScroll(0, "/admin", 900);
    antes.guardarRastro();

    const despues = await abrir("/admin");
    expect(despues.scrollDe(0)).toBeUndefined();
  });

  it("cada página recuerda lo suyo, también tras recargar", async () => {
    const antes = await abrir("/paquetes/abc");
    antes.recuerdosDe(0)!.dias = 6;
    ir(antes, "/paquetes/xyz", 1);
    expect(antes.recuerdosDe(1)).toEqual({});
    antes.guardarRastro();

    const despues = await importar();
    despues.registrar(Pop);
    expect(despues.recuerdosDe(0)).toEqual({ dias: 6 });
  });

  it("la primera página recuerda desde antes de quedar registrada", async () => {
    window.history.pushState(null, "", "/paquetes");
    const rastro = await importar();
    const alPintar = rastro.recuerdosDe(0);
    window.history.replaceState({ idx: 0 }, "");
    rastro.registrar(Pop);
    expect(alPintar).toBeDefined();
    expect(rastro.recuerdosDe(0)).toBe(alPintar);
  });

  it("la página que sigue en pantalla conserva los suyos al cambiar de entrada", async () => {
    const rastro = await abrir("/preguntas-frecuentes");
    const recuerdos = rastro.recuerdosDe(0);
    window.history.replaceState(estado(0, "a"), "", "?q=pagos");
    rastro.registrar(Replace, recuerdos);
    expect(rastro.recuerdosDe(0)).toBe(recuerdos);
    // Un ancla, tocada mientras llegaba otra página.
    pedir(rastro, "/contacto", 1);
    window.history.pushState(estado(2, "b"), "", "/preguntas-frecuentes#pagos");
    rastro.registrar(Push, recuerdos);
    expect(rastro.recuerdosDe(2)).toBe(recuerdos);
  });

  it("saltar a otra visita de la misma página trae los de esa", async () => {
    const rastro = await abrir("/preguntas-frecuentes");
    const primera = rastro.recuerdosDe(0);
    ir(rastro, "/contacto", 1);
    ir(rastro, "/preguntas-frecuentes", 2);
    window.history.replaceState(estado(0, "a"), "", "/preguntas-frecuentes");
    rastro.registrar(Pop, rastro.recuerdosDe(2));
    expect(rastro.recuerdosDe(0)).toBe(primera);
  });

  it("entrar otra vez en una página no hereda los de la visita descartada", async () => {
    const rastro = await abrir("/");
    ir(rastro, "/paquetes", 1);
    rastro.recuerdosDe(1)!.tarjetas = 36;
    volverA(rastro, "/", 0);
    ir(rastro, "/paquetes", 1);
    expect(rastro.recuerdosDe(1)).toEqual({});
  });

  it("nunca guarda la búsqueda, que puede llevar un token", async () => {
    const rastro = await abrir("/verificar-correo?token=secreto");
    ir(rastro, "/paquetes?q=europa", 1);
    rastro.guardarRastro();
    const guardado = JSON.stringify({ ...window.sessionStorage });
    expect(guardado).toContain("/verificar-correo");
    expect(guardado).not.toContain("secreto");
    expect(guardado).not.toContain("europa");
  });

  it("un almacenamiento ilegible cuenta como vacío", async () => {
    window.sessionStorage.setItem("viadca_rastro", "{no es json");
    window.history.pushState(estado(3, "x"), "", "/paquetes");
    const rastro = await importar();
    expect(rutas(rastro, rastro.registrar(Pop))).toEqual([]);
  });

  it("filtrar conserva el scroll de la entrada; reemplazarla por otra página, no", async () => {
    const rastro = await abrir("/paquetes");
    rastro.anotarScroll(0, "/paquetes", 420);
    window.history.replaceState(estado(0, "a"), "", "/paquetes?q=europa");
    rastro.registrar(Replace);
    expect(rastro.scrollDe(0)).toBe(420);

    window.history.replaceState(estado(0, "b"), "", "/iniciar-sesion");
    rastro.registrar(Replace);
    expect(rastro.scrollDe(0)).toBeUndefined();
  });
});
