import { describe, expect, it } from "vitest";
import { cn } from "./cn";

describe("cn", () => {
  it("resuelve clases en conflicto quedandose con la ultima", () => {
    // Es la razon de existir del helper: sin twMerge, cual gana depende del
    // orden en que Tailwind las emitio, no del orden en que se escribieron.
    expect(cn("px-2", "px-4")).toBe("px-4");
    expect(cn("bg-card", "bg-window")).toBe("bg-window");
  });

  it("deja pasar el className de fuera por encima del propio", () => {
    expect(cn("rounded-control p-4", "rounded-full")).toBe("p-4 rounded-full");
  });

  it("ignora valores falsos", () => {
    const oculto = false;
    expect(cn("p-4", oculto && "hidden", null, undefined)).toBe("p-4");
  });

  it("respeta variantes y utilidades no relacionadas", () => {
    expect(cn("text-fg hover:bg-divider", "text-accent")).toBe(
      "hover:bg-divider text-accent",
    );
  });
});
