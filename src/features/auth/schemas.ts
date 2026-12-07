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
    .min(1, "El correo es requerido")
    .email("Introduce un correo válido"),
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
