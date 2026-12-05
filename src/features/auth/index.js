/**
 * API pública de la feature `auth` (regla 1.3).
 *
 * Autenticación: sesión, registro y recuperación.
 * Nada fuera de esta feature debe importar sus internos: si hace falta
 * algo de aquí, se exporta en este archivo.
 */

export { default as ForgotPasswordPage } from "./pages/ForgotPasswordPage";
export { default as LoginPage } from "./pages/LoginPage";
export { default as PendingApprovalPage } from "./pages/PendingApprovalPage";
export { default as RegisterPage } from "./pages/RegisterPage";
export { default as ResetPasswordPage } from "./pages/ResetPasswordPage";
export { default as VerifyEmailPage } from "./pages/VerifyEmailPage";
