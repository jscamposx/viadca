import { Suspense, type ComponentType } from "react";
import { act, fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vite-plus/test";

import { conPrecarga } from "@/shared/utils/conPrecarga";

type Props = { titulo: string };

const Pagina = ({ titulo }: Props) => <input aria-label={titulo} />;

/** Un `import()` falso: `cargar` cuenta las peticiones y `llegar` las resuelve. */
const modulo = () => {
  let llegar = () => {};
  const listo = new Promise<{ default: ComponentType<Props> }>((resolver) => {
    llegar = () => resolver({ default: Pagina });
  });
  return { cargar: vi.fn(() => listo), llegar: () => llegar() };
};

const pintar = (Componente: ComponentType<Props>, titulo = "uno") => (
  <Suspense fallback={<p>cargando</p>}>
    <Componente titulo={titulo} />
  </Suspense>
);

describe("conPrecarga", () => {
  it("con el módulo ya cargado no pasa por el fallback", async () => {
    const { cargar, llegar } = modulo();
    const { Componente, precargar, cargado } = conPrecarga(cargar);
    expect(cargado()).toBe(false);
    llegar();
    await precargar();
    expect(cargado()).toBe(true);

    render(pintar(Componente));

    // Sin esperar: `lazy` habría suspendido aunque el módulo esté en memoria.
    expect(screen.getByLabelText("uno")).toBeInTheDocument();
    expect(screen.queryByText("cargando")).toBeNull();
  });

  it("sin precargar se comporta como `lazy`", async () => {
    const { cargar, llegar } = modulo();
    const { Componente } = conPrecarga(cargar);

    render(pintar(Componente));
    expect(screen.getByText("cargando")).toBeInTheDocument();

    llegar();
    expect(await screen.findByLabelText("uno")).toBeInTheDocument();
  });

  it("no desmonta la página si la precarga acaba con ella puesta", async () => {
    // Regresión: se elegía entre `lazy` y el módulo en cada render, así que la
    // primera tecla del buscador de /paquetes tras la precarga ociosa montaba
    // otra página y se llevaba el foco y lo escrito.
    const { cargar, llegar } = modulo();
    const { Componente, precargar } = conPrecarga(cargar);
    const { rerender } = render(pintar(Componente));
    llegar();
    const antes = await screen.findByLabelText("uno");
    antes.focus();
    fireEvent.change(antes, { target: { value: "can" } });

    await act(precargar);
    rerender(pintar(Componente, "dos"));

    const despues = screen.getByLabelText("dos");
    expect(despues).toBe(antes);
    expect(despues).toHaveFocus();
    expect(despues).toHaveValue("can");
  });

  it("pide el módulo una vez, y otra solo si la primera falló", async () => {
    const cargar = vi
      .fn<() => Promise<{ default: ComponentType<Props> }>>()
      .mockRejectedValueOnce(new Error("sin red"))
      .mockResolvedValue({ default: Pagina });
    const { precargar } = conPrecarga(cargar);

    await Promise.all([precargar(), precargar()]);
    expect(cargar).toHaveBeenCalledTimes(1);

    await precargar();
    await precargar();
    expect(cargar).toHaveBeenCalledTimes(2);
  });
});
