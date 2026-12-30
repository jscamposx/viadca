import { act, fireEvent, render, screen } from "@testing-library/react";
import { BrowserRouter } from "react-router-dom";
import { afterEach, describe, expect, it, vi } from "vite-plus/test";

import { useFotoAbierta } from "@/features/package/hooks/useFotoAbierta";

const Ficha = () => {
  const { abrir, visor } = useFotoAbierta("foto", 3);
  return (
    <>
      <button onClick={() => abrir(1)}>ampliar</button>
      <button onClick={() => visor.onIndexChange(2)}>siguiente</button>
      <button onClick={visor.onClose}>cerrar</button>
      <output>
        {visor.isOpen ? `foto ${visor.startIndex + 1}` : "ninguna"}
      </output>
      <p>{visor.instantaneo ? "de golpe" : "animada"}</p>
    </>
  );
};

/** Llega a la ficha desde la lista, con el historial de verdad. */
const llegar = (url = "/paquetes/uno") => {
  window.history.pushState(null, "", "/paquetes");
  window.history.pushState({ idx: 1 }, "", url);
  render(
    <BrowserRouter useTransitions={false}>
      <Ficha />
    </BrowserRouter>,
  );
};

const boton = (name: string) => screen.getByRole("button", { name });
const pulsar = (name: string) => fireEvent.click(boton(name));
const abierta = () => screen.getByRole("status").textContent;
const direccion = () => window.location.pathname + window.location.search;

/** Hace algo que mueve el historial, que no se mueve en el acto. */
const moverse = async (hacer: () => void) => {
  const llego = new Promise((listo) => {
    window.addEventListener("popstate", listo, { once: true });
  });
  hacer();
  await act(() => llego);
};

/** Si el navegador ya enseñó el cambio con su gesto de deslizar. jsdom no lo dice. */
const elNavegadorDice = (hasUAVisualTransition?: boolean) =>
  Object.defineProperty(PopStateEvent.prototype, "hasUAVisualTransition", {
    configurable: true,
    value: hasUAVisualTransition,
  });

afterEach(() => {
  vi.restoreAllMocks();
  Reflect.deleteProperty(PopStateEvent.prototype, "hasUAVisualTransition");
});

describe("La foto abierta en el historial", () => {
  it("«atrás» la cierra y se queda en la ficha, y «adelante» la reabre", async () => {
    llegar();
    pulsar("ampliar");
    expect(direccion()).toBe("/paquetes/uno?foto=2");
    expect(abierta()).toBe("foto 2");

    await moverse(() => window.history.back());
    expect(direccion()).toBe("/paquetes/uno");
    expect(abierta()).toBe("ninguna");

    await moverse(() => window.history.forward());
    expect(abierta()).toBe("foto 2");
  });

  it("cerrada con la X, «adelante» la reabre y el siguiente «atrás» es la lista", async () => {
    llegar();
    pulsar("ampliar");
    await moverse(() => pulsar("cerrar"));
    expect(direccion()).toBe("/paquetes/uno");

    await moverse(() => window.history.forward());
    expect(abierta()).toBe("foto 2");
    await moverse(() => pulsar("cerrar"));

    await moverse(() => window.history.back());
    expect(direccion()).toBe("/paquetes");
  });

  it("la X la cierra en el acto, y pulsarla dos veces no retrocede dos", async () => {
    llegar();
    pulsar("ampliar");
    // jsdom junta dos retrocesos seguidos en uno: se cuentan las llamadas.
    const retroceder = vi.spyOn(window.history, "go");
    await moverse(() => {
      pulsar("cerrar");
      expect(abierta()).toBe("ninguna");
      pulsar("cerrar");
    });
    expect(retroceder).toHaveBeenCalledExactlyOnceWith(-1);
    expect(direccion()).toBe("/paquetes/uno");
  });

  it("pasar a otra foto reescribe la entrada, no añade", async () => {
    llegar();
    pulsar("ampliar");
    const entradas = window.history.length;
    pulsar("siguiente");
    expect(direccion()).toBe("/paquetes/uno?foto=3");
    expect(window.history.length).toBe(entradas);

    await moverse(() => pulsar("cerrar"));
    expect(direccion()).toBe("/paquetes/uno");
  });

  it("un doble clic en la foto la abre una vez", () => {
    llegar();
    const entradas = window.history.length;
    // Los dos antes de que React pinte el primero.
    act(() => {
      boton("ampliar").click();
      boton("ampliar").click();
    });
    expect(abierta()).toBe("foto 2");
    expect(window.history.length).toBe(entradas + 1);
  });

  it.each([
    ["ampliar", "ninguna"],
    ["siguiente", "foto 2"],
    ["cerrar", "ninguna"],
  ])("con otra página en camino, «%s» no la toca", (accion, queda) => {
    llegar();
    if (accion !== "ampliar") pulsar("ampliar");
    // La app espera el archivo de la que viene: la ficha aún se ve.
    window.history.pushState(null, "", "/contacto");
    const retroceder = vi.spyOn(window.history, "go");
    pulsar(accion);
    expect(abierta()).toBe(queda);
    expect(direccion()).toBe("/contacto");
    expect(retroceder).not.toHaveBeenCalled();
  });
});

describe("Con el gesto de deslizar del navegador", () => {
  it.each([
    ["ya enseñado: de golpe", true, "de golpe"],
    ["sin saber si se enseñó: también", undefined, "de golpe"],
    ["con los botones: animada", false, "animada"],
  ])("«atrás» y «adelante», %s", async (_, dice, como) => {
    llegar();
    pulsar("ampliar");
    elNavegadorDice(dice);
    await moverse(() => window.history.back());
    expect(abierta()).toBe("ninguna");
    expect(screen.getByText(como)).toBeInTheDocument();

    await moverse(() => window.history.forward());
    expect(abierta()).toBe("foto 2");
    expect(screen.getByText(como)).toBeInTheDocument();
  });

  it("la X se anima aunque a la foto se llegara deslizando", async () => {
    llegar();
    pulsar("ampliar");
    elNavegadorDice(true);
    await moverse(() => window.history.back());
    await moverse(() => window.history.forward());
    pulsar("cerrar");
    expect(abierta()).toBe("ninguna");
    expect(screen.getByText("animada")).toBeInTheDocument();
  });
});

describe("Con un enlace que ya trae la foto", () => {
  it("se abre, y cerrarla solo la quita de la dirección", () => {
    llegar("/paquetes/uno?utm_source=wa&foto=2");
    expect(abierta()).toBe("foto 2");

    pulsar("cerrar");
    expect(abierta()).toBe("ninguna");
    expect(direccion()).toBe("/paquetes/uno?utm_source=wa");
    expect(window.history.state).toMatchObject({ idx: 1 });
  });

  it("se cierra aunque Safari no deje escribir: corta a las cien veces en diez segundos", () => {
    llegar("/paquetes/uno?foto=2");
    vi.spyOn(window.history, "replaceState").mockImplementation(() => {
      throw new DOMException("", "SecurityError");
    });
    window.addEventListener("error", (e) => e.preventDefault(), { once: true });
    pulsar("cerrar");
    expect(abierta()).toBe("ninguna");
  });

  it.each(["0", "4", "-1", "1.5", "abc", ""])(
    "la foto «%s» no existe: no se abre nada",
    (foto) => {
      llegar(`/paquetes/uno?foto=${foto}`);
      expect(abierta()).toBe("ninguna");
    },
  );
});
