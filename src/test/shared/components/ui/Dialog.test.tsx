import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vite-plus/test";

import { Dialog, DialogContent } from "@/shared/components/ui/Dialog";
import { cn } from "@/shared/utils/cn";

/**
 * El movimiento de ventana del diálogo se engancha por `data-state`, el
 * atributo que pone Radix. Lo que estas pruebas fijan es la costura, que es
 * lo único que depende de nosotros: que las dos clases —entrar y salir—
 * lleguen al elemento.
 *
 * Que la animación **se vea** no se puede comprobar aquí: jsdom no ejecuta
 * CSS, así que `animationName` es siempre `"none"` y el `Presence` de Radix
 * desmonta al instante. Eso se verificó en el navegador (las cuatro clases
 * corren con el `linear()` parseado) y leyendo la fuente de
 * `@radix-ui/react-presence`, que escucha `animationend` antes de desmontar.
 */
describe("DialogContent: el movimiento de ventana", () => {
  it("lleva las dos clases de estado, entrar y salir", () => {
    render(
      <Dialog open>
        <DialogContent title="Prueba">contenido</DialogContent>
      </Dialog>,
    );
    const dialogo = screen.getByRole("dialog");
    expect(dialogo.className).toContain(
      "data-[state=open]:animate-ventana-entra",
    );
    expect(dialogo.className).toContain(
      "data-[state=closed]:animate-ventana-sale",
    );
  });

  it("Radix marca el estado abierto, que es lo que dispara la clase", () => {
    render(
      <Dialog open>
        <DialogContent title="Prueba">contenido</DialogContent>
      </Dialog>,
    );
    expect(screen.getByRole("dialog")).toHaveAttribute("data-state", "open");
  });

  it("una clase del consumidor no pisa la animación", () => {
    render(
      <Dialog open>
        <DialogContent title="Prueba" className="max-w-2xl">
          contenido
        </DialogContent>
      </Dialog>,
    );
    const dialogo = screen.getByRole("dialog");
    expect(dialogo.className).toContain("max-w-2xl");
    expect(dialogo.className).toContain(
      "data-[state=open]:animate-ventana-entra",
    );
  });
});

describe("cn() con las animaciones de ventana", () => {
  /**
   * Esto salió de que el control de abajo **falló la primera vez**, y por
   * la razón que `CLAUDE.md` avisa: twMerge solo conoce los cinco valores
   * de fábrica de `animate-*`, así que `animate-ventana-entra` no entraba
   * en ningún grupo y dejaba las dos clases puestas sin verlas en
   * conflicto. Mi premisa —"sobreviven por las variantes"— era falsa: no
   * sobrevivían por eso, sobrevivían porque twMerge no las conocía.
   *
   * Ya están declaradas en `cn.ts`. Con eso las dos cosas son ciertas y
   * por el motivo correcto: con la **misma** variante la última gana, y
   * con variantes **distintas** —que es como van entrar y salir—
   * sobreviven las dos, porque twMerge trata cada variante como su propio
   * ámbito.
   */
  it("entrar y salir conviven, porque sus variantes son distintas", () => {
    const salida = cn(
      "data-[state=open]:animate-ventana-entra",
      "data-[state=closed]:animate-ventana-sale",
    );
    expect(salida).toContain("data-[state=open]:animate-ventana-entra");
    expect(salida).toContain("data-[state=closed]:animate-ventana-sale");
  });

  it("y sin variante sí se pisan, que es la razón de la prueba de arriba", () => {
    const salida = cn("animate-ventana-entra", "animate-ventana-sale");
    expect(salida).toBe("animate-ventana-sale");
  });
});
