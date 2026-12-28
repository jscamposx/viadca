import { act, fireEvent, screen } from "@testing-library/react";
import { Link, Route, Routes } from "react-router-dom";
import { beforeAll, describe, expect, it, vi } from "vite-plus/test";

import { perezosa } from "@/app/perezosa";
import HistorialProvider from "@/app/providers/HistorialProvider";
import { ROUTES } from "@/app/routes";
import useNavegacionAnimada from "@/app/useNavegacionAnimada";
import { useRecordado } from "@/shared/hooks/useRecordado";
import { useUrlParam } from "@/shared/hooks/useUrlState";

// Una página que no llega nunca: lo que se ve al pulsar su enlace con la red lenta.
perezosa(ROUTES.contact, () => new Promise(() => {}));

const Lista = () => {
  const [busqueda, setBusqueda] = useUrlParam("q", "");
  const [orden, setOrden] = useRecordado("orden", "por nombre");
  return (
    <>
      <input
        type="search"
        value={busqueda}
        onChange={(e) => setBusqueda(e.target.value)}
      />
      <button onClick={() => setOrden("por rol")}>{orden}</button>
      <Link to={ROUTES.contact}>Contacto</Link>
    </>
  );
};

function Paginas() {
  const { ubicacion, ...historial } = useNavegacionAnimada();
  return (
    <HistorialProvider {...historial}>
      <Routes location={ubicacion}>
        <Route path="*" element={<Lista />} />
      </Routes>
    </HistorialProvider>
  );
}

vi.mock("@/App", () => ({ default: Paginas }));

/** Como el navegador: escribe la letra, deja el cursor detrás y luego avisa. */
const teclear = (valor: string, cursor: number) => {
  const campo = screen.getByRole<HTMLInputElement>("searchbox");
  campo.addEventListener(
    "input",
    () => campo.setSelectionRange(cursor, cursor),
    { once: true },
  );
  fireEvent.input(campo, { target: { value: valor } });
  return campo;
};

describe("Un buscador ligado a la dirección", () => {
  // Con el arranque de verdad: cómo navega el router se decide ahí.
  beforeAll(async () => {
    document.body.innerHTML = '<div id="root"></div>';
    await act(() => import("@/main"));
  });

  it("corregir en medio del texto no lleva el cursor al final", () => {
    teclear("brrado", 6);
    const campo = teclear("borrado", 2);

    expect(campo).toHaveValue("borrado");
    expect(campo.selectionStart).toBe(2);
    expect(window.location.search).toBe("?q=borrado");
  });

  it("filtrar mientras llega otra página no deshace lo elegido en esta", () => {
    fireEvent.click(screen.getByRole("button", { name: "por nombre" }));
    fireEvent.click(screen.getByRole("link", { name: "Contacto" }));
    expect(window.location.pathname).toBe(ROUTES.contact);

    teclear("ana", 3);
    expect(window.location.pathname).toBe("/");
    expect(screen.getByRole("button")).toHaveTextContent("por rol");
  });
});
