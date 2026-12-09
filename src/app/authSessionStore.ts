import { create } from "zustand";

const SESSION_FLAG_KEY = "auth_session";
const LEGACY_USER_KEY = "auth_user";

const leerSesionInicial = () => {
  if (typeof window === "undefined") return false;
  try {
    if (window.localStorage.getItem(SESSION_FLAG_KEY) === "1") {
      return true;
    }
    // Migración transparente: quien tuviera sesión previa guardada en el JSON
    // antiguo conserva la marca de sesión activa sin mantener la copia del
    // perfil de servidor en localStorage.
    if (window.localStorage.getItem(LEGACY_USER_KEY)) {
      window.localStorage.setItem(SESSION_FLAG_KEY, "1");
      window.localStorage.removeItem(LEGACY_USER_KEY);
      return true;
    }
    return false;
  } catch {
    return false;
  }
};

const escribirMarcaSesion = (activa: boolean) => {
  if (typeof window === "undefined") return;
  try {
    if (activa) {
      window.localStorage.setItem(SESSION_FLAG_KEY, "1");
    } else {
      window.localStorage.removeItem(SESSION_FLAG_KEY);
      window.localStorage.removeItem(LEGACY_USER_KEY);
      window.localStorage.removeItem("mock_user_role");
    }
  } catch {
    // noop
  }
};

/**
 * Estado global de cliente mínimo para la sesión: solo sabe si se espera una
 * sesión activa para no golpear `/usuarios/profile` con 401 en visitas anónimas.
 * El perfil del usuario es estado de servidor y vive en TanStack Query.
 */
export type AuthSessionStore = {
  hasSession: boolean;
  iniciarSesion: () => void;
  cerrarSesion: () => void;
  sincronizarDesdeStorage: () => void;
};

export const useAuthSessionStore = create<AuthSessionStore>((set) => ({
  hasSession: leerSesionInicial(),
  iniciarSesion: () => {
    escribirMarcaSesion(true);
    set({ hasSession: true });
  },
  cerrarSesion: () => {
    escribirMarcaSesion(false);
    set({ hasSession: false });
  },
  sincronizarDesdeStorage: () => {
    set({ hasSession: leerSesionInicial() });
  },
}));
