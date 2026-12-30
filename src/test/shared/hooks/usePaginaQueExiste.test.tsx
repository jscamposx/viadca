import { renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vite-plus/test";

import { usePaginaQueExiste } from "@/shared/hooks/usePaginaQueExiste";

const LLEGADA = { isFetching: false, isPlaceholderData: false };

const irDesde = (
  page: number,
  totalPages: number | undefined,
  estado: Partial<typeof LLEGADA> = {},
) => {
  const irA = vi.fn();
  const data = totalPages === undefined ? undefined : { totalPages };
  renderHook(() =>
    usePaginaQueExiste(page, irA, { data, ...LLEGADA, ...estado }),
  );
  return irA.mock.calls;
};

describe("usePaginaQueExiste", () => {
  it("de una página que no existe se va a la última que sí", () => {
    expect(irDesde(9, 4)).toEqual([[4]]);
    // Sin nada en la lista, a la primera.
    expect(irDesde(2, 0)).toEqual([[1]]);
  });

  it("en una que existe se queda", () => {
    expect(irDesde(4, 4)).toEqual([]);
    expect(irDesde(1, 0)).toEqual([]);
  });

  it("no se fía de lo que aún no ha contestado el servidor", () => {
    expect(irDesde(2, undefined)).toEqual([]);
    // Lo de la página anterior, mientras llega esta.
    expect(irDesde(2, 1, { isPlaceholderData: true })).toEqual([]);
    // Lo guardado de cuando estaba vacía, mientras se vuelve a pedir.
    expect(irDesde(2, 1, { isFetching: true })).toEqual([]);
  });
});
