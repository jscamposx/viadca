import { describe, expect, it } from "vite-plus/test";
import { ProfileFormSchema } from "@/features/profile/schemas";

describe("ProfileFormSchema", () => {
  it("acepta nombre y correo", () => {
    expect(
      ProfileFormSchema.safeParse({ nombre: "Ana", correo: "ana@ejemplo.mx" })
        .success,
    ).toBe(true);
  });

  it("deja vaciar el nombre a proposito", () => {
    // Antes no habia validacion ninguna y vaciarlo era posible; se
    // conserva. Si algun dia el backend lo exige, el mensaje va aqui.
    expect(
      ProfileFormSchema.safeParse({ nombre: "", correo: "ana@ejemplo.mx" })
        .success,
    ).toBe(true);
  });

  it("exige un correo valido, que antes no se validaba", () => {
    const vacio = ProfileFormSchema.safeParse({ nombre: "Ana", correo: "" });
    expect(vacio.success).toBe(false);
    if (!vacio.success) {
      expect(vacio.error.issues[0]?.message).toBe("El email es requerido");
    }
    const malo = ProfileFormSchema.safeParse({ nombre: "Ana", correo: "ana@" });
    expect(malo.success).toBe(false);
    if (!malo.success) {
      expect(malo.error.issues[0]?.message).toBe("El email no es válido");
    }
  });

  it("recorta los dos campos", () => {
    const r = ProfileFormSchema.safeParse({
      nombre: "  Ana Ruiz  ",
      correo: "  ana@ejemplo.mx  ",
    });
    expect(r.success).toBe(true);
    if (r.success) {
      expect(r.data.nombre).toBe("Ana Ruiz");
      expect(r.data.correo).toBe("ana@ejemplo.mx");
    }
  });
});
