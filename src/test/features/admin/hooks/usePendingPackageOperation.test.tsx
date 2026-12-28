import { renderHook } from "@testing-library/react";
import { BrowserRouter } from "react-router-dom";
import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from "vite-plus/test";

const success = vi.fn();
const notify = { success };

vi.mock("@/features/admin/hooks/useNotifications", () => ({
  useNotifications: () => ({ notify }),
}));

import { usePendingPackageOperation } from "@/features/admin/hooks/usePendingPackageOperation";

beforeEach(() => {
  vi.useFakeTimers();
  success.mockReset();
});
afterEach(() => {
  vi.useRealTimers();
});

describe("usePendingPackageOperation", () => {
  it("borra el aviso del historial sin que el router pierda la cuenta", () => {
    window.history.pushState(
      {
        usr: {
          showNotification: true,
          notificationType: "success",
          notificationMessage: "Paquete creado",
        },
        key: "k3",
        idx: 3,
      },
      "",
      "/admin/paquetes",
    );
    renderHook(() => usePendingPackageOperation(() => Promise.resolve()), {
      wrapper: BrowserRouter,
    });
    expect(success).toHaveBeenCalledWith("Paquete creado");

    vi.advanceTimersByTime(100);
    // Antes escribía `{}`: sin `idx`, un "Volver" desde aquí contaba mal.
    expect(window.history.state).toEqual({ usr: null, key: "k3", idx: 3 });
  });
});
