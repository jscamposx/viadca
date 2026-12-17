import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from "vite-plus/test";

import {
  aplicarMovimiento,
  leerMovimientoGuardado,
  reducedMotionDe,
  useMotionStore,
} from "@/app/motionStore";
import { prefiereMovimientoReducido } from "@/shared/utils/viewTransition";

describe("motionStore", () => {
  const matchMediaOriginal = window.matchMedia;

  beforeEach(() => {
    localStorage.clear();
    delete document.documentElement.dataset.movimiento;
    useMotionStore.setState({ preferencia: "sistema" });
  });

  afterEach(() => {
    window.matchMedia = matchMediaOriginal;
  });

  it("sin nada guardado, la preferencia es seguir al sistema", () => {
    expect(leerMovimientoGuardado()).toBe("sistema");
  });

  it("un valor inválido en el almacenamiento cae a sistema", () => {
    localStorage.setItem("viadca_movimiento", "invalido");
    expect(leerMovimientoGuardado()).toBe("sistema");
  });

  it("aplicarMovimiento escribe reducido/normal y sistema borra el atributo", () => {
    aplicarMovimiento("reducido");
    expect(document.documentElement.dataset.movimiento).toBe("reducido");

    aplicarMovimiento("normal");
    expect(document.documentElement.dataset.movimiento).toBe("normal");

    aplicarMovimiento("sistema");
    expect(document.documentElement.dataset.movimiento).toBeUndefined();
  });

  it("cambiarMovimiento persiste en localStorage y volver a sistema lo elimina", () => {
    useMotionStore.getState().cambiarMovimiento("reducido");
    expect(localStorage.getItem("viadca_movimiento")).toBe("reducido");
    expect(document.documentElement.dataset.movimiento).toBe("reducido");
    expect(useMotionStore.getState().preferencia).toBe("reducido");

    useMotionStore.getState().cambiarMovimiento("sistema");
    expect(localStorage.getItem("viadca_movimiento")).toBeNull();
    expect(document.documentElement.dataset.movimiento).toBeUndefined();
    expect(useMotionStore.getState().preferencia).toBe("sistema");
  });

  it("reducedMotionDe traduce al valor esperado por MotionConfig", () => {
    expect(reducedMotionDe("reducido")).toBe("always");
    expect(reducedMotionDe("normal")).toBe("never");
    expect(reducedMotionDe("sistema")).toBe("user");
  });

  it("prefiereMovimientoReducido prioriza data-movimiento sobre matchMedia", () => {
    const simularSistema = (matches: boolean) => {
      window.matchMedia = vi.fn().mockReturnValue({
        matches,
        media: "(prefers-reduced-motion: reduce)",
        onchange: null,
        addListener: vi.fn(),
        removeListener: vi.fn(),
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
        dispatchEvent: vi.fn(),
      });
    };

    simularSistema(false);
    document.documentElement.dataset.movimiento = "reducido";
    expect(prefiereMovimientoReducido()).toBe(true);

    simularSistema(true);
    document.documentElement.dataset.movimiento = "normal";
    expect(prefiereMovimientoReducido()).toBe(false);

    delete document.documentElement.dataset.movimiento;
    simularSistema(true);
    expect(prefiereMovimientoReducido()).toBe(true);

    simularSistema(false);
    expect(prefiereMovimientoReducido()).toBe(false);
  });
});
