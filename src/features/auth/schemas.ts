import { z } from "zod";

/**
 * Esquemas de los formularios de autenticación.
 *
 * Los mensajes son los que ya mostraba la validación hecha a mano: el
 * objetivo de pasar a Zod no es cambiar lo que lee el usuario, sino dejar
 * de tener la regla escrita dos veces (en `validateForm` y en el JSX) y
 * poder probarla sin montar el componente.
 */

export const LoginSchema = z.object({
  usuario: z.string().trim().min(1, "El usuario es requerido"),
  contrasena: z.string().min(1, "La contraseña es requerida"),
});

export const ForgotPasswordSchema = z.object({
  email: z
    .string()
    .trim()
    .min(1, "El email es requerido")
    .email("El email no es válido"),
});

export const ResetPasswordSchema = z
  .object({
    password: z
      .string()
      .min(1, "La contraseña es requerida")
      .min(6, "La contraseña debe tener al menos 6 caracteres"),
    confirmPassword: z.string().min(1, "Confirma tu contraseña"),
  })
  .refine((v) => v.password === v.confirmPassword, {
    message: "Las contraseñas no coinciden",
    // El error se cuelga del campo de confirmación, que es donde el
    // usuario puede arreglarlo.
    path: ["confirmPassword"],
  });

export type LoginInput = z.infer<typeof LoginSchema>;
export type ForgotPasswordInput = z.infer<typeof ForgotPasswordSchema>;
export type ResetPasswordInput = z.infer<typeof ResetPasswordSchema>;

/**
 * Fuerza de una contraseña, de 0 a 100, en cuatro criterios de 25 puntos.
 *
 * Vive aquí, y no en la página, porque la usan dos cosas que tienen que
 * estar de acuerdo: el medidor que ve el usuario mientras escribe y la
 * regla que rechaza el envío. Cuando la fuerza era estado derivado en un
 * `useEffect`, el medidor y la validación podían discrepar por un render.
 */
export const fuerzaDeContrasena = (valor: string): number => {
  if (!valor) return 0;
  let fuerza = 0;
  if (valor.length >= 6) fuerza += 25;
  if (/[A-Z]/.test(valor)) fuerza += 25;
  if (/[0-9]/.test(valor)) fuerza += 25;
  if (/[^A-Za-z0-9]/.test(valor)) fuerza += 25;
  return fuerza;
};

/** Lo que el registro exige: los cuatro criterios. */
export const FUERZA_MINIMA = 75;

export const RegisterSchema = z
  .object({
    usuario: z
      .string()
      .trim()
      .min(1, "El usuario es requerido")
      .min(3, "El usuario debe tener al menos 3 caracteres")
      .regex(
        /^[a-zA-Z0-9_]+$/,
        "El usuario solo puede contener letras, números y guiones bajos",
      ),
    correo: z
      .string()
      .trim()
      .min(1, "El email es requerido")
      .email("El email no es válido"),
    // Opcional de verdad: si llega vacío no se manda al backend.
    nombre: z.string().trim(),
    contrasena: z
      .string()
      .min(1, "La contraseña es requerida")
      .min(6, "La contraseña debe tener al menos 6 caracteres")
      .refine(
        (v) => fuerzaDeContrasena(v) >= FUERZA_MINIMA,
        "La contraseña es demasiado débil",
      ),
    confirmarContrasena: z.string().min(1, "Confirma tu contraseña"),
    terms: z
      .boolean()
      .refine((v) => v, "Debes aceptar los términos y condiciones"),
  })
  .refine((v) => v.contrasena === v.confirmarContrasena, {
    message: "Las contraseñas no coinciden",
    path: ["confirmarContrasena"],
  });

export type RegisterInput = z.infer<typeof RegisterSchema>;
