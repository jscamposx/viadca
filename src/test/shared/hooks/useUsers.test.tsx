import type { ReactNode } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { act, renderHook, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vite-plus/test";

import { useUsers } from "@/shared/hooks/useUsers";

/**
 * Quién manda en la página de la lista. En `/admin/usuarios` va en la URL; donde
 * nadie la lleva por fuera, la guarda el propio gancho.
 */

const pedirPagina = vi.fn<(pagina: number) => void>();

vi.mock("@/shared/api/authService", () => ({
  default: {
    getAllUsers: ({ page }: { page: number }) => {
      pedirPagina(page);
      return Promise.resolve({
        data: [],
        pagination: { totalItems: 45, totalPages: 5 },
      });
    },
    getUserStats: () => Promise.resolve({ total: 45 }),
  },
}));

const montar = (paginacion?: Parameters<typeof useUsers>[3]) => {
  const cliente = new QueryClient();
  return renderHook(() => useUsers(1, 10, "", paginacion), {
    wrapper: ({ children }: { children: ReactNode }) => (
      <QueryClientProvider client={cliente}>{children}</QueryClientProvider>
    ),
  });
};

beforeEach(() => vi.clearAllMocks());

describe("useUsers", () => {
  it("con la página por fuera pide esa, y cambiarla avisa a quien la lleva", async () => {
    const onPageChange = vi.fn();
    const { result } = montar({ page: 3, onPageChange });
    await waitFor(() => expect(result.current.totalPages).toBe(5));
    expect(pedirPagina.mock.calls).toEqual([[3]]);

    act(() => result.current.nextPage());
    act(() => result.current.setItemsPerPage(25));
    expect(onPageChange.mock.calls).toEqual([[4], [1]]);
    expect(result.current.page).toBe(3);
  });

  it("si la dirección pide una que no existe, avisa de la última", async () => {
    const onPageChange = vi.fn();
    montar({ page: 9, onPageChange });
    await waitFor(() =>
      expect(onPageChange).toHaveBeenCalledExactlyOnceWith(5),
    );
  });

  it("sin nadie que la lleve, la lleva él", async () => {
    const { result } = montar();
    await waitFor(() => expect(result.current.totalPages).toBe(5));
    act(() => result.current.goToPage(2));
    await waitFor(() => expect(pedirPagina.mock.lastCall).toEqual([2]));
    expect(result.current.page).toBe(2);
  });
});
