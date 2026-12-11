import { create } from "zustand";
import { flushSync } from "react-dom";

import {
  centroDelElemento,
  correrTransicionDeVista,
  fijarOrigenDelRevelado,
} from "@/shared/utils/viewTransition";

/**
 * La preferencia de tema: estado global de cliente, persistido.
 *
 * **Esto no contradice la excepción razonada 9** ("no instalar Zustand más
 * allá de la sesión"): la regla 2.4 nombra explícitamente las *preferencias*
 * como uno de los tres usos legítimos de Zustand, junto a la sesión y la
 * reserva en curso. Una preferencia de tema es exactamente eso — no es caché
 * de servidor y no cabe en la URL, porque sobrevive a la navegación y al
 * cierre del navegador.
 *
 * Tres valores, no dos: `sistema` es el valor por defecto y **no es lo mismo
 * que `claro`**. Quien no ha elegido sigue a `prefers-color-scheme`, que es lo
 * que esta app hacía antes de que existiera el selector; elegir `claro`
 * explícitamente es decir "claro aunque mi sistema esté en oscuro".
 */
export const PREFERENCIAS_DE_TEMA = ["sistema", "claro", "oscuro"] as const;

export type PreferenciaDeTema = (typeof PREFERENCIAS_DE_TEMA)[number];

const CLAVE = "viadca_tema";

const esPreferencia = (valor: unknown): valor is PreferenciaDeTema =>
  typeof valor === "string" &&
  (PREFERENCIAS_DE_TEMA as readonly string[]).includes(valor);

export const leerPreferenciaGuardada = (): PreferenciaDeTema => {
  if (typeof window === "undefined") return "sistema";
  try {
    const guardada: unknown = window.localStorage.getItem(CLAVE);
    return esPreferencia(guardada) ? guardada : "sistema";
  } catch {
    return "sistema";
  }
};

const guardar = (preferencia: PreferenciaDeTema) => {
  if (typeof window === "undefined") return;
  try {
    if (preferencia === "sistema") {
      window.localStorage.removeItem(CLAVE);
    } else {
      window.localStorage.setItem(CLAVE, preferencia);
    }
  } catch {
    // Un almacenamiento bloqueado no debe impedir cambiar de tema en esta
    // visita: el atributo se aplica igual, solo no se recuerda.
  }
};

/**
 * Escribe la preferencia en el `<html>`.
 *
 * `theme.css` lee `data-theme="light|dark"` y, **sin el atributo**, cae a
 * `prefers-color-scheme`. Por eso `sistema` **borra** el atributo en vez de
 * escribir un tercer valor: la ausencia ya significa "lo que diga el sistema",
 * y así no hay que tocar el CSS.
 *
 * Se exporta porque el script de arranque de `index.html` hace esto mismo
 * antes de que React exista, y las dos vías tienen que coincidir.
 */
export const aplicarTema = (preferencia: PreferenciaDeTema) => {
  const raiz = document.documentElement;
  if (preferencia === "sistema") {
    delete raiz.dataset.theme;
    return;
  }
  raiz.dataset.theme = preferencia === "oscuro" ? "dark" : "light";
};

export type ThemeStore = {
  preferencia: PreferenciaDeTema;
  cambiarTema: (
    preferencia: PreferenciaDeTema,
    origen?: Element | null,
  ) => void;
};

export const useThemeStore = create<ThemeStore>((set) => ({
  preferencia: leerPreferenciaGuardada(),

  /**
   * Cambia el tema con el revelado circular saliendo de `origen`.
   *
   * **El `flushSync` es lo que hace que la transición tenga algo que
   * fotografiar.** `startViewTransition` saca la foto del "después" en cuanto
   * su callback retorna; si el `set` se deja a la agrupación normal de React,
   * el DOM todavía no ha cambiado en ese momento y las dos fotos salen
   * iguales: la transición corre y no se ve nada. Es la misma razón que en el
   * cierre del visor.
   *
   * `aplicarTema` va dentro del mismo callback que el `set`, no antes: el
   * atributo del `<html>` es el cambio visible, y tiene que ocurrir entre las
   * dos fotos.
   */
  cambiarTema: (preferencia, origen) => {
    fijarOrigenDelRevelado(origen ? centroDelElemento(origen) : undefined);
    correrTransicionDeVista(
      () => {
        flushSync(() => {
          guardar(preferencia);
          aplicarTema(preferencia);
          set({ preferencia });
        });
      },
      { transicion: "revelado" },
    );
  },
}));
