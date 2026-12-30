import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from "vite-plus/test";

import { enRatoLibre } from "@/shared/utils/enRatoLibre";

beforeEach(() => {
  vi.useFakeTimers();
});
afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

describe("enRatoLibre", () => {
  it("espera a que el navegador esté libre, tres segundos como mucho", () => {
    const pedir = vi.fn((_tarea: () => void, _opciones: object) => 7);
    vi.stubGlobal("requestIdleCallback", pedir);
    const tarea = vi.fn();

    enRatoLibre(tarea);

    expect(tarea).not.toHaveBeenCalled();
    expect(pedir.mock.calls[0]![1]).toEqual({ timeout: 3000 });
    pedir.mock.calls[0]![0]();
    expect(tarea).toHaveBeenCalledOnce();
  });

  it("se puede cancelar antes de que corra", () => {
    const cancelar = vi.fn();
    vi.stubGlobal("requestIdleCallback", () => 7);
    vi.stubGlobal("cancelIdleCallback", cancelar);

    enRatoLibre(vi.fn())();

    expect(cancelar).toHaveBeenCalledWith(7);
  });

  it("sin `requestIdleCallback`, como en Safari, corre al poco", () => {
    vi.stubGlobal("requestIdleCallback", undefined);
    const corre = vi.fn();
    const cancelada = vi.fn();

    enRatoLibre(corre);
    enRatoLibre(cancelada)();

    expect(corre).not.toHaveBeenCalled();
    vi.advanceTimersByTime(1000);
    expect(corre).toHaveBeenCalledOnce();
    expect(cancelada).not.toHaveBeenCalled();
  });
});
