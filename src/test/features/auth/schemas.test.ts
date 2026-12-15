import { describe, expect, it } from "vite-plus/test";
import type { ZodType } from "zod";
import {
  FUERZA_MINIMA,
  ForgotPasswordSchema,
  LoginSchema,
  RegisterSchema,
  ResetPasswordSchema,
  fuerzaDeContrasena,
} from "@/features/auth/schemas";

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
      "El email es requerido",
    );
    expect(errorDe(ForgotPasswordSchema, { email: "ana@" }, "email")).toBe(
      "El email no es válido",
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

describe("fuerzaDeContrasena", () => {
  it("da cero sin valor", () => {
    expect(fuerzaDeContrasena("")).toBe(0);
  });

  it("suma 25 por criterio, independientes entre si", () => {
    expect(fuerzaDeContrasena("abcdef")).toBe(25); // solo largo
    expect(fuerzaDeContrasena("ABC")).toBe(25); // solo mayuscula
    expect(fuerzaDeContrasena("1")).toBe(25); // solo digito
    expect(fuerzaDeContrasena("!")).toBe(25); // solo simbolo
    expect(fuerzaDeContrasena("Abcdef")).toBe(50);
    expect(fuerzaDeContrasena("Abcde1")).toBe(75);
    expect(fuerzaDeContrasena("Abcde1!")).toBe(100);
  });

  it("el minimo del registro son los cuatro criterios menos uno", () => {
    // Si este numero cambia, el medidor y la validacion cambian juntos.
    expect(FUERZA_MINIMA).toBe(75);
  });
});

describe("RegisterSchema", () => {
  const valido = {
    usuario: "juan_perez",
    correo: "juan@ejemplo.mx",
    nombre: "Juan Pérez",
    contrasena: "Abcde1!",
    confirmarContrasena: "Abcde1!",
    terms: true,
  };

  it("acepta un registro completo", () => {
    expect(RegisterSchema.safeParse(valido).success).toBe(true);
  });

  it("acepta el nombre vacio, que es opcional", () => {
    expect(RegisterSchema.safeParse({ ...valido, nombre: "" }).success).toBe(
      true,
    );
  });

  it("exige usuario, con los tres mensajes en orden", () => {
    expect(errorDe(RegisterSchema, { ...valido, usuario: "" }, "usuario")).toBe(
      "El usuario es requerido",
    );
    expect(
      errorDe(RegisterSchema, { ...valido, usuario: "ab" }, "usuario"),
    ).toBe("El usuario debe tener al menos 3 caracteres");
    expect(
      errorDe(RegisterSchema, { ...valido, usuario: "juan perez" }, "usuario"),
    ).toBe("El usuario solo puede contener letras, números y guiones bajos");
  });

  it("acepta guion bajo y digitos en el usuario", () => {
    expect(
      RegisterSchema.safeParse({ ...valido, usuario: "ana_99" }).success,
    ).toBe(true);
  });

  it("rechaza una contrasena larga pero debil", () => {
    // Seis caracteres cumplen el minimo de largo y aun asi no pasa:
    // la fuerza es 25 de los 75 que pide el registro.
    expect(
      errorDe(
        RegisterSchema,
        { ...valido, contrasena: "abcdef" },
        "contrasena",
      ),
    ).toBe("La contraseña es demasiado débil");
  });

  it("el mensaje de largo gana al de fuerza", () => {
    // Con menos de seis no se llega a evaluar la fuerza.
    expect(
      errorDe(RegisterSchema, { ...valido, contrasena: "Ab1!" }, "contrasena"),
    ).toBe("La contraseña debe tener al menos 6 caracteres");
  });

  it("exige aceptar los terminos", () => {
    expect(errorDe(RegisterSchema, { ...valido, terms: false }, "terms")).toBe(
      "Debes aceptar los términos y condiciones",
    );
  });

  it("cuelga el error de no coincidir del campo de confirmacion", () => {
    expect(
      errorDe(
        RegisterSchema,
        { ...valido, confirmarContrasena: "Otra12!" },
        "confirmarContrasena",
      ),
    ).toBe("Las contraseñas no coinciden");
  });

  it("recorta el usuario y el correo antes de validar", () => {
    const r = RegisterSchema.safeParse({
      ...valido,
      usuario: "  juan_perez  ",
      correo: "  juan@ejemplo.mx  ",
    });
    expect(r.success).toBe(true);
    if (r.success) {
      expect(r.data.usuario).toBe("juan_perez");
      expect(r.data.correo).toBe("juan@ejemplo.mx");
    }
  });
});
