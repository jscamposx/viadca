import { describe, expect, it } from "vitest";
import type { ZodType } from "zod";
import {
  ForgotPasswordSchema,
  LoginSchema,
  ResetPasswordSchema,
} from "./schemas";

/** Un test por rama de fallo: es lo que sustituye a los validadores a mano. */

/** El mensaje de error de un campo, o null si el dato es valido. */
const errorDe = (
  schema: ZodType,
  datos: unknown,
  campo: string,
): string | null => {
  const r = schema.safeParse(datos);
  if (r.success) return null;
  return r.error.issues.find((i) => i.path[0] === campo)?.message ?? null;
};

describe("LoginSchema", () => {
  it("acepta credenciales completas", () => {
    expect(
      LoginSchema.safeParse({ usuario: "ana", contrasena: "secreta" }).success,
    ).toBe(true);
  });

  it("rechaza usuario vacio o solo espacios", () => {
    expect(
      errorDe(LoginSchema, { usuario: "", contrasena: "x" }, "usuario"),
    ).toBe("El usuario es requerido");
    expect(
      errorDe(LoginSchema, { usuario: "   ", contrasena: "x" }, "usuario"),
    ).toBe("El usuario es requerido");
  });

  it("rechaza contrasena vacia", () => {
    expect(
      errorDe(LoginSchema, { usuario: "ana", contrasena: "" }, "contrasena"),
    ).toBe("La contraseña es requerida");
  });
});

describe("ForgotPasswordSchema", () => {
  it("acepta un correo valido", () => {
    expect(ForgotPasswordSchema.safeParse({ email: "a@b.mx" }).success).toBe(
      true,
    );
  });

  it("rechaza vacio y mal formado por separado", () => {
    expect(errorDe(ForgotPasswordSchema, { email: "" }, "email")).toBe(
      "El correo es requerido",
    );
    expect(errorDe(ForgotPasswordSchema, { email: "ana@" }, "email")).toBe(
      "Introduce un correo válido",
    );
  });
});

describe("ResetPasswordSchema", () => {
  it("acepta dos contrasenas iguales de 6 o mas", () => {
    expect(
      ResetPasswordSchema.safeParse({
        password: "secreta",
        confirmPassword: "secreta",
      }).success,
    ).toBe(true);
  });

  it("exige longitud minima", () => {
    expect(
      errorDe(
        ResetPasswordSchema,
        { password: "abc", confirmPassword: "abc" },
        "password",
      ),
    ).toBe("La contraseña debe tener al menos 6 caracteres");
  });

  it("cuelga el error de no coincidir del campo de confirmacion", () => {
    // Ahi es donde el usuario puede arreglarlo.
    expect(
      errorDe(
        ResetPasswordSchema,
        { password: "secreta", confirmPassword: "otra123" },
        "confirmPassword",
      ),
    ).toBe("Las contraseñas no coinciden");
  });
});
