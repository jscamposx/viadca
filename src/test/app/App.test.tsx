import { useState } from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import { BrowserRouter, Link, useParams } from "react-router-dom";
import { describe, expect, it, vi } from "vite-plus/test";

import App from "@/App";
import { toPackage } from "@/app/routes";

vi.mock("@/features/package/pages/PackageViewPage", () => ({
  default: function Ficha() {
    const { url } = useParams();
    const [marcado, setMarcado] = useState(false);
    return (
      <>
        <h1>{url}</h1>
        <button aria-pressed={marcado} onClick={() => setMarcado(true)}>
          favorito
        </button>
        <Link to={toPackage(url === "uno" ? "dos" : "tres")}>otro</Link>
      </>
    );
  },
}));

// Lo demás que se importa por el camino, vacío: a `/paquetes/x` también le casa
// la lista, y la navegación espera a que llegue.
vi.mock("@/features/destinations/pages/DestinationsPage", () => ({
  default: () => null,
}));
vi.mock("@/features/home/pages/HomePage", () => ({ default: () => null }));

const favorito = () => screen.getByRole("button", { name: "favorito" });

describe("De un paquete a otro", () => {
  it("cada uno monta su propia ficha", async () => {
    // Es la misma ruta, así que sin `key` React reutiliza la página: el segundo
    // salía ya marcado como favorito, y con el visor de fotos abierto.
    window.history.pushState(null, "", toPackage("uno"));
    render(
      <BrowserRouter useTransitions={false}>
        <App />
      </BrowserRouter>,
    );

    for (const siguiente of ["dos", "tres"]) {
      fireEvent.click(await screen.findByRole("button", { name: "favorito" }));
      expect(favorito()).toHaveAttribute("aria-pressed", "true");
      fireEvent.click(screen.getByRole("link", { name: "otro" }));
      await screen.findByRole("heading", { name: siguiente });
      expect(favorito()).toHaveAttribute("aria-pressed", "false");
    }
  });
});
