import { z } from "zod";

/**
 * Datos de identidad que el usuario puede editar de su propio perfil.
 *
 * Lo usan la página de perfil del sitio y la del panel, que hoy son dos
 * copias del mismo formulario. El esquema es lo primero que comparten;
 * unificar las dos páginas queda para la descomposición de la fase 9.
 *
 * `nombre` solo se recorta, sin exigir contenido: vaciarlo es una acción
 * legítima y antes se permitía. El correo sí se valida, porque antes no
 * se validaba en absoluto y se podía guardar uno malformado.
 */
export const ProfileFormSchema = z.object({
  nombre: z.string().trim(),
  correo: z
    .string()
    .trim()
    .min(1, "El email es requerido")
    .email("El email no es válido"),
});

export type ProfileFormInput = z.infer<typeof ProfileFormSchema>;
