/**
 * API pública de la feature `profile` (regla 1.3).
 *
 * Perfil del usuario.
 * Nada fuera de esta feature debe importar sus internos: si hace falta
 * algo de aquí, se exporta en este archivo.
 */

export { default as UserProfilePage } from "./pages/UserProfilePage";
export { default as ProfilePreferencesCard } from "./components/ProfilePreferencesCard";
// El formulario de identidad del panel es el mismo; usa este esquema.
export { ProfileFormSchema } from "./schemas";
export type { ProfileFormInput } from "./schemas";
