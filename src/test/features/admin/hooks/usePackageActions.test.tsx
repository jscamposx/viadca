import type { ReactNode } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { act, renderHook, waitFor } from "@testing-library/react";
import { expect, it, vi } from "vite-plus/test";

import { usePackageActions } from "@/features/admin/hooks/usePackageActions";
import { usePaginatedPackages } from "@/features/package";

let enServidor = Array.from({ length: 7 }, (_, i) => ({ id: `p${i + 1}` }));

vi.mock("@/shared/api", () => ({
  default: {
    packages: {
      getPaquetes: (pagina: number, limite: number) =>
        Promise.resolve({
          data: enServidor.slice((pagina - 1) * limite, pagina * limite),
          pagination: {
            totalItems: enServidor.length,
            totalPages: Math.ceil(enServidor.length / limite),
          },
        }),
      deletePaquete: (id: string) => {
        enServidor = enServidor.filter((p) => p.id !== id);
        return Promise.resolve();
      },
    },
  },
}));

const notify = { operation: (accion: () => Promise<unknown>) => accion() };
vi.mock("@/features/admin/hooks/useNotifications", () => ({
  useNotifications: () => ({ notify }),
}));

/**
 * El séptimo paquete está solo en la página 2. Al borrarlo no queda página en la
 * que seguir, y la 1 tiene que contar los que hay, no los que había.
 */
it("borrar lo único de la última página deja en la anterior, al día", async () => {
  const cliente = new QueryClient({
    defaultOptions: { queries: { staleTime: 60_000 } },
  });
  const { result } = renderHook(
    () => {
      const lista = usePaginatedPackages(1, 6);
      return { lista, acciones: usePackageActions(lista) };
    },
    {
      wrapper: ({ children }: { children: ReactNode }) => (
        <QueryClientProvider client={cliente}>{children}</QueryClientProvider>
      ),
    },
  );
  await waitFor(() => expect(result.current.lista.totalPages).toBe(2));
  act(() => result.current.lista.goToPage(2));
  await waitFor(() =>
    expect(result.current.lista.paquetes).toEqual([{ id: "p7" }]),
  );

  act(() => result.current.acciones.pedirBorrado("p7", "Lima"));
  await act(() => result.current.acciones.confirmarBorrado());

  await waitFor(() => expect(result.current.lista.page).toBe(1));
  await waitFor(() => expect(result.current.lista.totalItems).toBe(6));
  expect(result.current.lista.totalPages).toBe(1);
  expect(result.current.lista.paquetes).toHaveLength(6);
});
