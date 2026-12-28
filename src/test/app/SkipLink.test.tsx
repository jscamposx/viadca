import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vite-plus/test";

import SkipLink from "@/app/SkipLink";

describe("SkipLink", () => {
  it("lleva al contenido sin añadir una entrada al historial", () => {
    render(
      <>
        <SkipLink />
        <main id="main-content" />
      </>,
    );
    const contenido = screen.getByRole("main");
    contenido.scrollIntoView = vi.fn();
    window.history.replaceState({ idx: 3 }, "");
    const { length } = window.history;

    fireEvent.click(screen.getByText("Saltar al contenido"));
    expect(contenido).toHaveFocus();
    expect(window.history).toHaveLength(length);
    expect(window.history.state).toEqual({ idx: 3 });
  });
});
