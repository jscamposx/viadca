import type { ReactNode } from "react";
import { describe, expect, it } from "vite-plus/test";
import { act, renderHook } from "@testing-library/react";
import { MemoryRouter, useLocation } from "react-router-dom";
import {
  useUrlFilterObject,
  useUrlFilters,
  useUrlPage,
  useUrlParam,
} from "@/shared/hooks/useUrlState";

const envolver = (inicial = "/") =>
  function Wrapper({ children }: { children?: ReactNode }) {
    return <MemoryRouter initialEntries={[inicial]}>{children}</MemoryRouter>;
  };

describe("useUrlParam", () => {
  it("lee el valor por defecto cuando la query esta vacia", () => {
    const { result } = renderHook(() => useUrlParam("page", 1), {
      wrapper: envolver(),
    });
    expect(result.current[0]).toBe(1);
  });

  it("lee y convierte el tipo del valor por defecto", () => {
    const { result } = renderHook(() => useUrlParam("page", 1), {
      wrapper: envolver("/?page=4"),
    });
    expect(result.current[0]).toBe(4);
  });

  it("cae al valor por defecto si el numero no es valido", () => {
    const { result } = renderHook(() => useUrlParam("page", 1), {
      wrapper: envolver("/?page=abc"),
    });
    expect(result.current[0]).toBe(1);
  });

  it("lee booleanos", () => {
    const { result } = renderHook(() => useUrlParam("favoritos", false), {
      wrapper: envolver("/?favoritos=true"),
    });
    expect(result.current[0]).toBe(true);
  });

  it("al volver un booleano a false lo quita de la URL", () => {
    const { result } = renderHook(
      () => ({ param: useUrlParam("favoritos", false), loc: useLocation() }),
      { wrapper: envolver("/?favoritos=true") },
    );
    act(() => result.current.param[1](false));
    expect(result.current.loc.search).toBe("");
  });

  it("escribe en la URL", () => {
    const { result } = renderHook(
      () => ({ param: useUrlParam("q", ""), loc: useLocation() }),
      { wrapper: envolver() },
    );
    act(() => result.current.param[1]("cancun"));
    expect(result.current.loc.search).toBe("?q=cancun");
  });

  it("dos escrituras en el mismo manejador sobreviven las dos", () => {
    // Regresion: `setSearchParams` resuelve su funcion contra los params
    // del render, no contra la escritura anterior, asi que la primera se
    // perdia. Rompia "Limpiar filtros" en las tres listas del panel.
    const { result } = renderHook(
      () => ({
        a: useUrlParam("a", ""),
        b: useUrlParam("b", ""),
        loc: useLocation(),
      }),
      { wrapper: envolver() },
    );
    act(() => {
      result.current.a[1]("uno");
      result.current.b[1]("dos");
    });
    expect(result.current.loc.search).toBe("?a=uno&b=dos");
  });

  it("limpiar varios a la vez los quita todos", () => {
    const { result } = renderHook(
      () => ({
        a: useUrlParam("a", ""),
        b: useUrlParam("b", ""),
        c: useUrlParam("c", ""),
        loc: useLocation(),
      }),
      { wrapper: envolver("/?a=1&b=2&c=3") },
    );
    act(() => {
      result.current.a[1]("");
      result.current.b[1]("");
      result.current.c[1]("");
    });
    expect(result.current.loc.search).toBe("");
  });

  it("NO escribe el valor por defecto, para no tener dos URLs por vista", () => {
    const { result } = renderHook(
      () => ({ param: useUrlParam("page", 1), loc: useLocation() }),
      { wrapper: envolver("/?page=3") },
    );
    act(() => result.current.param[1](1));
    expect(result.current.loc.search).toBe("");
  });
});

describe("useUrlPage", () => {
  const abrir = (ruta: string) =>
    renderHook(
      () => ({
        pagina: useUrlPage(),
        q: useUrlParam("q", ""),
        rol: useUrlParam("rol", "", { conservaPagina: true }),
        loc: useLocation(),
      }),
      { wrapper: envolver(ruta) },
    ).result;

  it("lo que no sea una página se arregla", () => {
    expect(abrir("/").current.pagina.page).toBe(1);
    expect(abrir("/?page=0").current.pagina.page).toBe(1);
    expect(abrir("/?page=-4").current.pagina.page).toBe(1);
    expect(abrir("/?page=2.7").current.pagina.page).toBe(2);
    expect(abrir("/?page=tres").current.pagina.page).toBe(1);
  });

  it("cambiar de página conserva los filtros; filtrar, no la página", () => {
    const vista = abrir("/?q=playa");
    act(() => vista.current.pagina.onPageChange(4));
    expect(vista.current.loc.search).toBe("?q=playa&page=4");
    act(() => vista.current.q[1]("nieve"));
    expect(vista.current.loc.search).toBe("?q=nieve");
    expect(vista.current.pagina.page).toBe(1);
  });

  it("lo que solo filtra la página cargada se queda en ella", () => {
    const vista = abrir("/?page=3");
    act(() => vista.current.rol[1]("admin"));
    expect(vista.current.loc.search).toBe("?page=3&rol=admin");
    act(() => vista.current.rol[1](""));
    expect(vista.current.loc.search).toBe("?page=3");
  });
});

describe("useUrlFilters", () => {
  const CLAVES = ["estado", "mayorista"];

  it("solo devuelve los filtros puestos", () => {
    const { result } = renderHook(() => useUrlFilters(CLAVES), {
      wrapper: envolver("/?estado=activo&otro=x"),
    });
    expect(result.current.filtros).toEqual({ estado: "activo" });
    expect(result.current.numeroDeFiltros).toBe(1);
    expect(result.current.hayFiltros).toBe(true);
  });

  it("cambiar un filtro vuelve a la primera pagina", () => {
    const { result } = renderHook(
      () => ({ f: useUrlFilters(CLAVES), loc: useLocation() }),
      { wrapper: envolver("/?page=7") },
    );
    act(() => result.current.f.asignarFiltro("estado", "activo"));
    expect(result.current.loc.search).toContain("estado=activo");
    expect(result.current.loc.search).not.toContain("page");
  });

  it("limpiar quita solo sus claves y deja las ajenas", () => {
    const { result } = renderHook(
      () => ({ f: useUrlFilters(CLAVES), loc: useLocation() }),
      { wrapper: envolver("/?estado=activo&mayorista=abc&q=playa") },
    );
    act(() => result.current.f.limpiarFiltros());
    expect(result.current.loc.search).toBe("?q=playa");
    expect(result.current.f.hayFiltros).toBe(false);
  });
});

describe("useUrlFilterObject", () => {
  const ESQUEMA = {
    tipos: "lista",
    continentes: "lista",
    minPrecio: "numero",
  } as const;

  it("lee listas separadas por comas y numeros", () => {
    const { result } = renderHook(() => useUrlFilterObject(ESQUEMA), {
      wrapper: envolver("/?tipos=playa,crucero&minPrecio=5000"),
    });
    expect(result.current[0]).toEqual({
      tipos: ["playa", "crucero"],
      minPrecio: 5000,
    });
  });

  it("omite las claves vacias en vez de escribirlas", () => {
    const { result } = renderHook(
      () => ({ f: useUrlFilterObject(ESQUEMA), loc: useLocation() }),
      { wrapper: envolver() },
    );
    act(() => result.current.f[1]({ tipos: [], minPrecio: null }));
    expect(result.current.loc.search).toBe("");
  });

  it("serializa un array como lista separada por comas", () => {
    const { result } = renderHook(
      () => ({ f: useUrlFilterObject(ESQUEMA), loc: useLocation() }),
      { wrapper: envolver() },
    );
    act(() => result.current.f[1]({ tipos: ["playa", "crucero"] }));
    expect(decodeURIComponent(result.current.loc.search)).toContain(
      "tipos=playa,crucero",
    );
  });
});
