import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it, vi } from "vite-plus/test";

import Footer from "@/app/layout/Footer";
import { CONTACTO_POR_DEFECTO } from "@/shared/api/contactoPorDefecto";

vi.mock("@/shared/api/contactService", () => ({
  default: { getContacto: () => new Promise(() => {}) },
}));

const pie = (direccion: string) => (
  <QueryClientProvider client={new QueryClient()}>
    <MemoryRouter>
      <Footer contactInfo={{ ...CONTACTO_POR_DEFECTO, direccion }} />
    </MemoryRouter>
  </QueryClientProvider>
);

describe("Footer", () => {
  // Cambiar el `src` de un iframe vivo añade una entrada al historial, y el
  // primer "Volver" deshacía el mapa sin salir de la página. jsdom no lleva esa
  // cuenta: lo que se fija es que el mapa nuevo es otro elemento.
  it("cuando llega otra dirección monta otro mapa, no navega el que hay", () => {
    const { rerender } = render(pie("Calle Uno"));
    const antes = screen.getByTitle("Mapa de ubicación");
    expect(antes).toHaveAttribute(
      "src",
      expect.stringContaining("Calle%20Uno"),
    );

    rerender(pie("Calle Dos"));
    const despues = screen.getByTitle("Mapa de ubicación");
    expect(despues).toHaveAttribute(
      "src",
      expect.stringContaining("Calle%20Dos"),
    );
    expect(despues).not.toBe(antes);
    expect(antes).toHaveAttribute(
      "src",
      expect.stringContaining("Calle%20Uno"),
    );
  });
});
