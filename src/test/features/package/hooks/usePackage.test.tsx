import type { ReactNode } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { act, renderHook, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vite-plus/test";

import {
  useMisPaquetes,
  usePackage,
  usePublicPackages,
} from "@/features/package";

const responder = vi.fn<() => Promise<unknown>>();

vi.mock("@/shared/api", () => ({
  default: {
    packages: {
      getPaqueteByUrl: () => responder(),
      getListadoPublico: () => responder(),
      getMisPaquetes: () => responder(),
    },
  },
}));

const falloCon = (status: number) =>
  Object.assign(new Error(`Falló con ${status}`), { response: { status } });
const sinRed = new Error("Network Error");

const montar = <T,>(hook: () => T) => {
  const cliente = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  return renderHook(hook, {
    wrapper: ({ children }: { children: ReactNode }) => (
      <QueryClientProvider client={cliente}>{children}</QueryClientProvider>
    ),
  });
};

/** Query avisa a los componentes en un `setTimeout`: hay que dejarlo pasar. */
const refrescar = (refetch: () => Promise<unknown>) =>
  act(async () => {
    await refetch();
    await new Promise((seguir) => setTimeout(seguir));
  });

const cancun = { id: 1, titulo: "Cancún", codigoUrl: "cancun" };

beforeEach(() => vi.resetAllMocks());

describe("Un refresco de fondo que falla", () => {
  it.each([
    ["sin red", sinRed],
    ["con el servidor caído", falloCon(500)],
  ])("no quita la ficha que ya se veía, %s", async (_caso, fallo) => {
    responder.mockResolvedValueOnce(cancun).mockRejectedValueOnce(fallo);
    const { result } = montar(() => usePackage("cancun"));
    await waitFor(() => expect(result.current.paquete).not.toBeNull());

    await refrescar(result.current.refetch);

    expect(responder).toHaveBeenCalledTimes(2);
    expect(result.current.error).toBeNull();
    expect(result.current.paquete?.titulo).toBe("Cancún");
  });

  it("sí la quita si la respuesta es que ya no se puede ver", async () => {
    responder.mockResolvedValueOnce(cancun);
    const { result } = montar(() => usePackage("cancun"));
    await waitFor(() => expect(result.current.paquete).not.toBeNull());

    responder.mockRejectedValueOnce(falloCon(404));
    await refrescar(result.current.refetch);
    expect(result.current.error).toBe("Falló con 404");

    responder.mockRejectedValueOnce(falloCon(403));
    await refrescar(result.current.refetch);
    expect(result.current.accessDenied).toBe(true);
  });

  it.each([
    ["el catálogo", () => usePublicPackages()],
    ["mis paquetes", () => useMisPaquetes()],
  ])("no vacía %s", async (_caso, hook) => {
    responder.mockResolvedValueOnce([cancun]).mockRejectedValueOnce(sinRed);
    const { result } = montar(hook);
    await waitFor(() => expect(result.current.paquetes).toHaveLength(1));

    await refrescar(result.current.refetch);

    expect(responder).toHaveBeenCalledTimes(2);
    expect(result.current.error).toBeNull();
    expect(result.current.paquetes).toHaveLength(1);
  });

  it("sin nada en memoria, el error se enseña", async () => {
    responder.mockRejectedValue(sinRed);
    const { result } = montar(() => usePackage("cancun"));
    await waitFor(() => expect(result.current.error).toBe("Network Error"));
  });
});
