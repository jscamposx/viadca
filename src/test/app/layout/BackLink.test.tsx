import {
  act,
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react";
import { useState } from "react";
import { BrowserRouter, Link, Route, Routes } from "react-router-dom";
import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from "vite-plus/test";

/**
 * Contra el router, el historial y `useNavegacionAnimada` de verdad: lo que
 * fallaba no era el enlace, era que cada página decidía a dónde "volver" sin
 * saber de dónde venía la persona.
 *
 * El rastro tiene estado de módulo, así que cada caso abre su propia pestaña.
 */
let posicion = 0;

/** Lo que lee una página al montarse. La portada decide con eso cómo entra. */
const AlNacer = () => {
  const [altura] = useState(() => window.scrollY);
  return <p>nace a {altura}</p>;
};

const abrir = async (url: string, { sesion = false } = {}) => {
  window.history.pushState(null, "", url);
  vi.resetModules();
  const [
    { default: BackLink },
    { default: useNavegacionAnimada },
    { default: HistorialProvider },
    { useRecordado },
    { useAuthSessionStore },
    { perezosa },
    { ENCIMA },
  ] = await Promise.all([
    import("@/app/layout/BackLink"),
    import("@/app/useNavegacionAnimada"),
    import("@/app/providers/HistorialProvider"),
    import("@/shared/hooks/useRecordado"),
    import("@/app/authSessionStore"),
    import("@/app/perezosa"),
    import("@/app/rastro"),
  ]);
  useAuthSessionStore.setState({ hasSession: sesion });

  const Tarjetas = () => {
    const [cuantas, setCuantas] = useRecordado("tarjetas", 12);
    return (
      <button onClick={() => setCuantas((antes) => antes + 12)}>
        {cuantas} tarjetas
      </button>
    );
  };

  const Paginas = () => {
    const { ubicacion, previas, recuerdos } = useNavegacionAnimada();
    return (
      <HistorialProvider previas={previas} recuerdos={recuerdos}>
        <Routes location={ubicacion}>
          <Route
            path="/"
            element={
              <>
                <Link to="/paquetes">lista</Link>
                <AlNacer />
              </>
            }
          />
          <Route
            path="/paquetes"
            element={
              <>
                <Link to="/paquetes?q=europa" replace>
                  filtrar
                </Link>
                <Link to="/paquetes/abc">ver</Link>
                <Link to="/paquetes/xyz">otro</Link>
                <Tarjetas />
                <BackLink />
              </>
            }
          />
          <Route
            path="/paquetes/:url"
            element={
              <>
                <BackLink respaldo="/paquetes" />
                <Link to="?foto=1" state={{ [ENCIMA]: true }}>
                  una foto
                </Link>
                <Link to="?dia=2">otra parte</Link>
                <AlNacer />
              </>
            }
          />
          <Route path="/perfil" element={<Link to="/terminos">legal</Link>} />
          <Route path="/terminos" element={<BackLink respaldo="/" />} />
        </Routes>
      </HistorialProvider>
    );
  };
  render(
    <BrowserRouter useTransitions={false}>
      <Paginas />
    </BrowserRouter>,
  );
  return {
    cerrarSesion: () => useAuthSessionStore.setState({ hasSession: false }),
    /** A partir de aquí `ruta` no se pinta hasta llamar a lo que devuelve. */
    retrasar: (ruta: string) => {
      let llegar = () => {};
      const pagina = new Promise<{ default: () => null }>((resolver) => {
        llegar = () => resolver({ default: () => null });
      });
      perezosa(ruta, () => pagina);
      return () => llegar();
    },
    /** El archivo de `ruta` no está en el servidor, o no llega durante `ms`. */
    perder: (ruta: string, ms = Infinity) => {
      const vuelve = Date.now() + ms;
      perezosa(ruta, () =>
        Date.now() < vuelve
          ? Promise.reject(new Error("404"))
          : Promise.resolve({ default: () => null }),
      );
    },
  };
};

/** El `location` de jsdom es inmutable: se le pone otro delante. */
const espiarRecarga = () => {
  const real = window.location;
  const recargar = vi.fn();
  vi.stubGlobal(
    "location",
    new Proxy(
      {},
      {
        get: (_, clave): unknown =>
          clave === "reload" ? recargar : Reflect.get(real, clave),
      },
    ),
  );
  return recargar;
};

const pulsar = async (texto: string) =>
  fireEvent.click(await screen.findByText(texto));
const donde = () => window.location.pathname + window.location.search;
const acabarEn = (url: string) => waitFor(() => expect(donde()).toBe(url));

/** jsdom no las tiene: esto lo deja como estaba. */
const sinTransiciones = () =>
  Reflect.deleteProperty(document, "startViewTransition");

const ponerTransiciones = (alEmpezar: (actualizar: () => void) => void) => {
  const nunca = new Promise<void>(() => {});
  document.startViewTransition = ((actualizar: () => void) => {
    alEmpezar(actualizar);
    return { ready: nunca, finished: nunca, updateCallbackDone: nunca };
  }) as unknown as typeof document.startViewTransition;
};

/** La foto de cada transición no acaba hasta llamar a lo que devuelve. */
const retrasarFotos = () => {
  const pendientes: (() => void)[] = [];
  ponerTransiciones((actualizar) => pendientes.push(actualizar));
  return () => {
    sinTransiciones();
    act(() => pendientes.forEach((actualizar) => actualizar()));
  };
};

beforeEach(() => {
  posicion = 0;
  window.sessionStorage.clear();
  vi.spyOn(window, "scrollY", "get").mockImplementation(() => posicion);
  vi.spyOn(window, "scrollTo").mockImplementation(
    (opciones?: ScrollToOptions | number) => {
      if (typeof opciones === "object") posicion = opciones.top ?? 0;
    },
  );
});

/** Si el navegador ya enseñó la vuelta con su gesto. jsdom no lo dice. */
const alVolverDice = (hasUAVisualTransition: boolean) =>
  Object.defineProperty(PopStateEvent.prototype, "hasUAVisualTransition", {
    configurable: true,
    value: hasUAVisualTransition,
  });

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  sinTransiciones();
  Reflect.deleteProperty(PopStateEvent.prototype, "hasUAVisualTransition");
});

describe("BackLink", () => {
  it("vuelve a la lista con sus filtros y donde se quedó", async () => {
    await abrir("/");
    await pulsar("lista");
    await pulsar("filtrar");
    await acabarEn("/paquetes?q=europa");
    posicion = 420;
    await pulsar("ver");
    await screen.findByText("Volver a paquetes");
    expect(posicion).toBe(0);

    await pulsar("Volver a paquetes");
    await screen.findByText("filtrar");
    expect(donde()).toBe("/paquetes?q=europa");
    expect(posicion).toBe(420);
  });

  it("vuelve a la lista como se dejó, y entrar de nuevo empieza de cero", async () => {
    await abrir("/");
    await pulsar("lista");
    await pulsar("12 tarjetas");
    await pulsar("filtrar");
    await pulsar("ver");
    await pulsar("Volver a paquetes");
    expect(await screen.findByText("24 tarjetas")).toBeInTheDocument();

    await pulsar("Volver al inicio");
    await pulsar("lista");
    expect(await screen.findByText("12 tarjetas")).toBeInTheDocument();
  });

  it("la página que empieza arriba no nace a la altura de la anterior", async () => {
    await abrir("/");
    await pulsar("lista");
    await screen.findByText("ver");
    posicion = 420;
    await pulsar("ver");
    expect(await screen.findByText(/^nace a/)).toHaveTextContent("nace a 0");

    await pulsar("Volver a paquetes");
    await screen.findByText("ver");
    expect(posicion).toBe(420);
    await pulsar("Volver al inicio");
    expect(await screen.findByText(/^nace a/)).toHaveTextContent("nace a 0");
  });

  it("volver dos veces deshace el camino, no rebota entre dos páginas", async () => {
    await abrir("/");
    await pulsar("lista");
    await pulsar("ver");
    await pulsar("Volver a paquetes");
    await pulsar("Volver al inicio");
    await acabarEn("/");
  });

  it("sin página detrás no dice «Volver»: lleva al respaldo", async () => {
    await abrir("/paquetes/abc");
    expect(screen.queryByText(/^Volver/)).toBeNull();
    await pulsar("Ir a paquetes");
    await acabarEn("/paquetes");
  });

  it("sin página detrás ni respaldo no se pinta", async () => {
    await abrir("/paquetes");
    await screen.findByText("ver");
    expect(screen.queryByText(/^(Volver|Ir) /)).toBeNull();
  });

  // Se cuentan los retrocesos y no a dónde se llega: jsdom junta dos seguidos
  // en uno, así que mirando la URL esta prueba pasaría también con el defecto.
  it("un doble clic retrocede una sola vez", async () => {
    await abrir("/");
    await pulsar("lista");
    await pulsar("ver");
    const volver = await screen.findByText("Volver a paquetes");
    const retroceder = vi.spyOn(window.history, "go");
    fireEvent.click(volver, { detail: 1 });
    fireEvent.click(volver, { detail: 2 });
    await screen.findByText("Volver al inicio");
    expect(retroceder).toHaveBeenCalledExactlyOnceWith(-1);
  });

  it("insistir mientras la página de vuelta tarda no retrocede de más", async () => {
    const { retrasar } = await abrir("/");
    await pulsar("lista");
    await pulsar("ver");
    const volver = await screen.findByText("Volver a paquetes");
    const llegar = retrasar("/paquetes");
    const retroceder = vi.spyOn(window.history, "go");
    fireEvent.click(volver, { detail: 1 });
    await acabarEn("/paquetes");
    expect(volver).toBeInTheDocument();
    fireEvent.click(volver, { detail: 1 });
    llegar();
    await screen.findByText("Volver al inicio");
    expect(retroceder).toHaveBeenCalledOnce();
  });

  // Al publicar una versión desaparecen los archivos de la anterior, y a quien
  // tenga la web abierta le salía "Ha ocurrido un error" en vez de la lista.
  it("si el archivo de la página ya no existe, la pide al servidor", async () => {
    const { perder } = await abrir("/");
    await pulsar("lista");
    await pulsar("ver");
    const volver = await screen.findByText("Volver a paquetes");
    perder("/paquetes");
    const recargar = espiarRecarga();
    fireEvent.click(volver);
    await waitFor(() => expect(recargar).toHaveBeenCalledOnce());
    // Ya en la dirección nueva, y con la página de antes puesta mientras llega.
    expect(donde()).toBe("/paquetes");
    expect(volver).toBeInTheDocument();
  });

  it("un corte de un momento no recarga: lo pide otra vez", async () => {
    const { perder } = await abrir("/");
    await pulsar("lista");
    await pulsar("ver");
    perder("/paquetes", 300);
    const recargar = espiarRecarga();
    await pulsar("Volver a paquetes");
    await screen.findByText("filtrar");
    expect(recargar).not.toHaveBeenCalled();
  });

  it("con la red lenta no ofrece la página que se pidió y no llegó a verse", async () => {
    const { retrasar } = await abrir("/");
    await pulsar("lista");
    const llegar = retrasar("/paquetes/:url");
    await pulsar("ver");
    await pulsar("otro");
    llegar();
    await pulsar("Volver a paquetes");
    await screen.findByText("ver");
    expect(donde()).toBe("/paquetes");
  });

  it("un segundo toque durante la foto no cambia dónde se quedó la lista", async () => {
    await abrir("/");
    await pulsar("lista");
    await screen.findByText("ver");
    const acabarFotos = retrasarFotos();
    posicion = 420;
    await pulsar("ver");
    await act(async () => {});
    await pulsar("ver");
    await act(async () => {});
    acabarFotos();
    await pulsar("Volver a paquetes");
    await screen.findByText("ver");
    expect(posicion).toBe(420);
  });

  it("tras cerrar sesión salta la página privada", async () => {
    const { cerrarSesion } = await abrir("/paquetes", { sesion: true });
    window.history.pushState({ usr: null, key: "p", idx: 1 }, "", "/perfil");
    window.dispatchEvent(new PopStateEvent("popstate"));
    await pulsar("legal");
    await screen.findByText("Volver a mi perfil");

    cerrarSesion();
    await pulsar("Volver a paquetes");
    await acabarEn("/paquetes");
  });

  it("un clic con modificador lo resuelve el navegador, en otra pestaña", async () => {
    await abrir("/");
    await pulsar("lista");
    await pulsar("ver");
    const volver = await screen.findByText("Volver a paquetes");
    let interceptado = true;
    window.addEventListener(
      "click",
      (evento) => {
        interceptado = evento.defaultPrevented;
        evento.preventDefault();
      },
      { once: true },
    );
    fireEvent.click(volver, { ctrlKey: true });
    expect(interceptado).toBe(false);
    expect(donde()).toBe("/paquetes/abc");
  });
});

describe("Volver con el gesto del navegador", () => {
  it.each([
    ["deslizando no se anima, que ya se ha visto", true, 0],
    ["con el botón sí", false, 1],
  ])("%s", async (_, yaSeVio, veces) => {
    await abrir("/");
    await pulsar("lista");
    await screen.findByText("ver");
    const animar = vi.fn((actualizar: () => void) => actualizar());
    ponerTransiciones(animar);
    alVolverDice(yaSeVio);
    window.history.back();
    await screen.findByText("lista");
    expect(animar).toHaveBeenCalledTimes(veces);
  });
});

describe("Cerrar con «atrás» lo que se abrió en la misma página", () => {
  it.each([
    ["una foto va encima: la página no se mueve", "una foto", 300],
    ["control: otra parte de la página recupera su altura", "otra parte", 420],
  ])("%s", async (_, enlace, altura) => {
    await abrir("/paquetes/abc");
    await screen.findByText(enlace);
    posicion = 420;
    await pulsar(enlace);
    // Lo que hace girar el teléfono: la misma sección queda a otra altura.
    posicion = 300;
    window.history.back();
    await acabarEn("/paquetes/abc");
    await act(async () => {});
    expect(posicion).toBe(altura);
  });

  it("reabrir la foto con «adelante» tampoco la mueve", async () => {
    await abrir("/paquetes/abc");
    await pulsar("una foto");
    posicion = 420;
    window.history.back();
    await acabarEn("/paquetes/abc");
    await act(async () => {});
    posicion = 300;
    window.history.forward();
    await acabarEn("/paquetes/abc?foto=1");
    await act(async () => {});
    expect(posicion).toBe(300);
  });

  it("saltar desde la foto a otra visita más atrás sí recupera la suya", async () => {
    await abrir("/paquetes/abc");
    await screen.findByText("otra parte");
    posicion = 420;
    await pulsar("otra parte");
    posicion = 300;
    await pulsar("una foto");
    window.history.go(-2);
    await acabarEn("/paquetes/abc");
    await act(async () => {});
    expect(posicion).toBe(420);
  });
});

/**
 * Al salir a otra web, el navegador guarda la página en memoria. Safari la
 * devuelve arriba del todo, porque aquí el scroll lo coloca la app.
 */
describe("Salir a otra web y volver con «atrás»", () => {
  const oculta = (si: boolean) => {
    vi.spyOn(document, "hidden", "get").mockReturnValue(si);
    document.dispatchEvent(new Event("visibilitychange"));
  };
  const avisar = (tipo: "pagehide" | "pageshow", persisted: boolean) =>
    window.dispatchEvent(new PageTransitionEvent(tipo, { persisted }));

  /** En el orden del navegador: al volver, primero avisa de que ya se ve. */
  const salirYVolver = ({ enMemoria = true } = {}) => {
    avisar("pagehide", enMemoria);
    oculta(true);
    posicion = 0;
    oculta(false);
    avisar("pageshow", enMemoria);
  };

  it("la página sigue donde estaba", async () => {
    await abrir("/");
    await pulsar("lista");
    await screen.findByText("ver");
    posicion = 420;
    salirYVolver();
    expect(posicion).toBe(420);
  });

  it("control: una que no viene de memoria no se mueve", async () => {
    await abrir("/paquetes");
    await screen.findByText("ver");
    posicion = 420;
    salirYVolver({ enMemoria: false });
    expect(posicion).toBe(0);
  });
});
