import { useRef } from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from "vite-plus/test";

import {
  RecuerdosContext,
  useFilaRecordada,
  useRecordado,
} from "@/shared/hooks/useRecordado";
import type { Recuerdos } from "@/shared/hooks/useRecordado";

const Contador = () => {
  const [dias, setDias] = useRecordado("dias", 3);
  return <button onClick={() => setDias((d) => d + 3)}>{dias}</button>;
};

const Fila = () => {
  const ref = useRef<HTMLUListElement>(null);
  useFilaRecordada(ref, "ofertas");
  return <ul ref={ref} />;
};

/**
 * Monta la página como si se llegara a ella; `irse` la desmonta. `saltarA` la deja
 * montada, que es lo que hace elegir otra visita suya en la lista de «atrás».
 */
const visitar = (pagina: React.ReactElement, recuerdos?: Recuerdos) => {
  const con = (de?: Recuerdos) => (
    <RecuerdosContext.Provider value={de}>{pagina}</RecuerdosContext.Provider>
  );
  const { rerender, unmount } = render(con(recuerdos));
  return { irse: unmount, saltarA: (de: Recuerdos) => rerender(con(de)) };
};

const desplegado = () => screen.getByRole("button").textContent;

describe("useRecordado", () => {
  it("al volver sigue como se dejó", () => {
    const recuerdos: Recuerdos = {};
    const visita = visitar(<Contador />, recuerdos);
    fireEvent.click(screen.getByRole("button"));
    visita.irse();
    visitar(<Contador />, recuerdos);
    expect(desplegado()).toBe("6");
  });

  it("en otra visita empieza como siempre", () => {
    const visita = visitar(<Contador />, {});
    fireEvent.click(screen.getByRole("button"));
    visita.irse();
    visitar(<Contador />, {});
    expect(desplegado()).toBe("3");
  });

  it("saltar a otra visita de la misma página trae lo de esa", () => {
    const primera: Recuerdos = { dias: 9 };
    const segunda: Recuerdos = {};
    const { saltarA } = visitar(<Contador />, segunda);
    expect(desplegado()).toBe("3");
    saltarA(primera);
    expect(desplegado()).toBe("9");
    saltarA(segunda);
    expect(desplegado()).toBe("3");
    expect(primera).toEqual({ dias: 9 });
  });

  it("sin nadie que recuerde es un estado normal", () => {
    visitar(<Contador />);
    fireEvent.click(screen.getByRole("button"));
    expect(desplegado()).toBe("6");
  });

  it("lo guardado con otra forma no cuenta", () => {
    visitar(<Contador />, { dias: "nueve" });
    expect(desplegado()).toBe("3");
  });
});

describe("useFilaRecordada", () => {
  // jsdom no tiene `scrollTo` en los elementos.
  const irA = vi.fn(function (this: HTMLElement, { left }: { left: number }) {
    this.scrollLeft = left;
  });
  beforeEach(() => {
    irA.mockClear();
    HTMLElement.prototype.scrollTo = irA as unknown as HTMLElement["scrollTo"];
  });
  afterEach(() => {
    Reflect.deleteProperty(HTMLElement.prototype, "scrollTo");
  });

  it("al volver deja la fila en la tarjeta en la que estaba", () => {
    const recuerdos: Recuerdos = {};

    const visita = visitar(<Fila />, recuerdos);
    expect(irA).not.toHaveBeenCalled();
    screen.getByRole("list").scrollLeft = 640;
    visita.irse();

    visitar(<Fila />, recuerdos);
    expect(irA).toHaveBeenCalledExactlyOnceWith({
      left: 640,
      behavior: "instant",
    });
  });

  it("al saltar a otra visita va a donde se dejó en esa, también al principio", () => {
    const primera: Recuerdos = { ofertas: 0 };
    const segunda: Recuerdos = {};
    const { irse, saltarA } = visitar(<Fila />, segunda);
    const fila = screen.getByRole("list");
    fila.scrollLeft = 640;
    saltarA(primera);
    expect(fila.scrollLeft).toBe(0);
    irse();
    expect([primera, segunda]).toEqual([{ ofertas: 0 }, { ofertas: 640 }]);
  });
});
