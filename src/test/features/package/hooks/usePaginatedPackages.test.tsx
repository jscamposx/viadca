import type { ReactNode } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { act, renderHook, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vite-plus/test";

import { usePaginatedPackages } from "@/features/package";

/** Lo mismo que `useUsers.test.tsx`, para la lista de paquetes del panel. */

const pedirPagina = vi.fn<(pagina: number) => void>();

vi.mock("@/shared/api", () => ({
  default: {
    packages: {
      getPaquetes: (pagina: number) => {
        pedirPagina(pagina);
        return Promise.resolve({
          data: {
            data: [],
            pagination: { totalItems: 30, totalPages: 5 },
          },
        });
      },
    },
  },
}));

const montar = (controlada?: Parameters<typeof usePaginatedPackages>[2]) => {
  const cliente = new QueryClient();
  return renderHook(() => usePaginatedPackages(1, 6, controlada), {
    wrapper: ({ children }: { children: ReactNode }) => (
      <QueryClientProvider client={cliente}>{children}</QueryClientProvider>
    ),
  });
};

beforeEach(() => vi.clearAllMocks());

describe("usePaginatedPackages", () => {
  it("con la página por fuera pide esa, y cambiarla avisa a quien la lleva", async () => {
    const onPageChange = vi.fn();
    const { result } = montar({ page: 3, onPageChange });
    await waitFor(() => expect(result.current.totalPages).toBe(5));
    expect(pedirPagina.mock.calls).toEqual([[3]]);

    act(() => result.current.prevPage());
    act(() => result.current.setItemsPerPage(12));
    expect(onPageChange.mock.calls).toEqual([[2], [1]]);
    expect(result.current.page).toBe(3);
  });

  it("sin nadie que la lleve, la lleva él", async () => {
    const { result } = montar();
    await waitFor(() => expect(result.current.totalPages).toBe(5));
    act(() => result.current.goToPage(2));
    await waitFor(() => expect(pedirPagina.mock.lastCall).toEqual([2]));
    expect(result.current.page).toBe(2);
  });
});
