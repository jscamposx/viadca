import { useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import {
  NavigationType,
  useLocation,
  useNavigationType,
} from "react-router-dom";
import type { Location } from "react-router-dom";

import { DIRECCIONES, prepararMovimientoDeRuta } from "@/app/navegacionAnimada";
import { precargarRuta } from "@/app/perezosa";

/**
 * La forma de navegar: **se espera, y luego se mueve.**
 *
 * El router cambia la ubicación en cuanto se pulsa el enlace, pero lo que se
 * pinta no es esa ubicación: es `mostrada`, que va un paso por detrás. Entre
 * las dos pasan dos cosas, y en este orden:
 *
 * 1. Se mide la superficie pulsada **con la página vieja todavía en
 *    pantalla**, porque es ahí donde está la tarjeta.
 * 2. Se espera el chunk de la ruta que viene.
 *
 * Y solo entonces se cambia la página, dentro de una transición de vista.
 *
 * Eso es lo que hace que **no haya ninguna pantalla de carga**: mientras se
 * espera, el visitante sigue viendo la página anterior completa y usable, no
 * un spinner ni un fantasma. Es la forma de navegar de "Casa Inteligente",
 * donde `useRoute` hace `await preloadRoute(...)` antes de correr el
 * movimiento por exactamente esta razón.
 *
 * El coste es que una navegación con el chunk frío tarda lo que tarde la red
 * **sin dar señal**. Se asume a propósito: las rutas públicas están
 * precargadas en tiempo ocioso, así que en la práctica el chunk ya está, y un
 * destello de 306 ms era peor que una espera de 30 que nadie nota.
 */
const esMismaPagina = (a: Location, b: Location) => a.pathname === b.pathname;

/** El scroll va **dentro** de la transición, no en un efecto de después. */
const colocarElScroll = (ubicacion: Location) => {
  if (ubicacion.hash) {
    const elemento = document.getElementById(ubicacion.hash.replace("#", ""));
    if (elemento) {
      elemento.scrollIntoView({ behavior: "auto", block: "start" });
      return;
    }
  }
  window.scrollTo({ top: 0, left: 0, behavior: "auto" });
};

export default function useNavegacionAnimada() {
  const ubicacion = useLocation();
  const tipo = useNavigationType();
  const [mostrada, setMostrada] = useState(ubicacion);

  /**
   * El tipo de navegación se lee por ref a propósito.
   *
   * No puede entrar en las dependencias: cambiaría la identidad del efecto en
   * una navegación que no toca la ubicación, y el efecto volvería a correr con
   * la misma ruta. Lo que hace falta es el valor **vigente** cuando la
   * ubicación cambia, que es justo el patrón de ref que el repo ya usa.
   */
  const tipoVigente = useRef(tipo);
  tipoVigente.current = tipo;

  const mostradaVigente = useRef(mostrada);
  mostradaVigente.current = mostrada;

  const ubicacionVigente = useRef(ubicacion);
  ubicacionVigente.current = ubicacion;

  useEffect(() => {
    const anterior = mostradaVigente.current;
    if (ubicacion.key === anterior.key) return;

    /*
      Escribir un filtro en la URL es una navegación, y es la **misma**
      página. Sin esta salida, cada tecleo del buscador de /paquetes correría
      una transición de página entera.
    */
    if (esMismaPagina(ubicacion, anterior)) {
      setMostrada(ubicacion);
      return;
    }

    const direccion =
      tipoVigente.current === NavigationType.Pop
        ? DIRECCIONES.retroceso
        : DIRECCIONES.avance;

    const correrMovimiento = prepararMovimientoDeRuta({
      hacia: ubicacion.pathname,
      desde: anterior.pathname,
      direccion,
    });

    let cancelado = false;

    void precargarRuta(ubicacion.pathname).then(() => {
      // Si se volvió a navegar mientras llegaba el chunk, este movimiento ya
      // no es el vigente: lo corre el efecto de la navegación nueva.
      if (cancelado || ubicacionVigente.current.key !== ubicacion.key) return;
      correrMovimiento(() => {
        flushSync(() => {
          setMostrada(ubicacion);
        });
        colocarElScroll(ubicacion);
      });
    });

    return () => {
      cancelado = true;
    };
  }, [ubicacion]);

  return mostrada;
}
