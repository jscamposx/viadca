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
import {
  ENCIMA,
  anotarScroll,
  guardarRastro,
  indiceActual,
  previasDe,
  recuerdosDe,
  registrar,
  scrollDe,
  yaSeVio,
} from "@/app/rastro";
import { rutaLegible } from "@/app/routes";
import { colocarScroll, irA, scrollActual } from "@/app/scrollDePagina";
import { banderaDeEstado } from "@/shared/utils/estadoDeRuta";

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
const esMismaPagina = (a: Location, b: Location) =>
  rutaLegible(a.pathname) === rutaLegible(b.pathname);

/** Lo que se ve, con su sitio en el historial y lo que hay detrás. */
const paginaEn = (ubicacion: Location, indice: number) => ({
  ubicacion,
  indice,
  previas: previasDe(indice),
  recuerdos: recuerdosDe(indice),
});

/** Lo que se espera para volver a pedir una página que no llegó. */
const PAUSA_DE_REINTENTO = 600;

const trasUnaPausa = () =>
  new Promise((seguir) => setTimeout(seguir, PAUSA_DE_REINTENTO));

export default function useNavegacionAnimada() {
  const ubicacion = useLocation();
  const tipo = useNavigationType();
  const [mostrada, setMostrada] = useState(() =>
    paginaEn(ubicacion, indiceActual() ?? 0),
  );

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

  /**
   * El scroll lo coloca la app y no el navegador. En `auto`, al pulsar atrás el
   * navegador mueve la página que **todavía** está en pantalla —medido, 24 ms
   * antes de cambiarla— y la transición la fotografía ya fuera de su sitio.
   */
  useEffect(() => {
    window.history.scrollRestoration = "manual";
    const recordar = () => {
      const { indice, ubicacion: vista } = mostradaVigente.current;
      anotarScroll(indice, vista.pathname, scrollActual());
      guardarRastro();
    };
    // Un móvil puede cerrar la pestaña en segundo plano sin `pagehide`. Al volver
    // no se anota: en Safari la página está arriba hasta que se recoloca.
    const alOcultarse = () => {
      if (document.hidden) recordar();
    };
    // Al salir a otra web, el navegador guarda esta en memoria. Safari la devuelve
    // arriba si el scroll lo coloca la app.
    const recolocar = ({ persisted }: PageTransitionEvent) => {
      const { indice, ubicacion: vista } = mostradaVigente.current;
      const guardado = scrollDe(indice);
      if (persisted && guardado) colocarScroll(vista, guardado);
    };
    window.addEventListener("pagehide", recordar);
    document.addEventListener("visibilitychange", alOcultarse);
    window.addEventListener("pageshow", recolocar);
    return () => {
      window.removeEventListener("pagehide", recordar);
      document.removeEventListener("visibilitychange", alOcultarse);
      window.removeEventListener("pageshow", recolocar);
    };
  }, []);

  useEffect(() => {
    const vuelve = tipoVigente.current === NavigationType.Pop;
    const anterior = mostradaVigente.current;
    const sigueMontada = esMismaPagina(ubicacion, anterior.ubicacion);
    const indice = registrar(
      tipoVigente.current,
      sigueMontada ? anterior.recuerdos : undefined,
    );
    const guardado = vuelve ? scrollDe(indice) : undefined;

    // El arranque. Al recargar hay una posición a la que volver; en una visita
    // nueva no, y ahí no se toca el scroll.
    if (ubicacion === anterior.ubicacion) {
      if (guardado || ubicacion.hash) colocarScroll(ubicacion, guardado);
      return;
    }

    const cambiaDeEntrada = indice !== anterior.indice;
    const cambiar = () => {
      if (cambiaDeEntrada) {
        const { indice: deAntes, ubicacion: vista } = anterior;
        anotarScroll(deAntes, vista.pathname, scrollActual());
      }
      setMostrada(paginaEn(ubicacion, indice));
    };

    /*
      Escribir un filtro en la URL es una navegación, y es la **misma**
      página. Sin esta salida, cada tecleo del buscador de /paquetes correría
      una transición de página entera.
    */
    if (sigueMontada) {
      cambiar();
      const vaAUnAncla = !vuelve && ubicacion.hash !== "";
      // Una foto se abre encima y la página no se mueve, así que no hay nada que
      // reponer. Girando el teléfono con ella abierta, la altura guardada es la
      // de otra sección. Solo de una a la de al lado: más lejos, es otra visita.
      const esUnaFoto =
        Math.abs(indice - anterior.indice) === 1 &&
        [ubicacion, anterior.ubicacion].some(({ state }) =>
          banderaDeEstado(state, ENCIMA),
        );
      const vuelveAOtraEntrada =
        cambiaDeEntrada && guardado !== undefined && !esUnaFoto;
      if (vaAUnAncla || vuelveAOtraEntrada) colocarScroll(ubicacion, guardado);
      return;
    }

    const correrMovimiento = prepararMovimientoDeRuta({
      hacia: ubicacion.pathname,
      desde: anterior.ubicacion.pathname,
      direccion:
        indice < anterior.indice ? DIRECCIONES.retroceso : DIRECCIONES.avance,
      instantaneo: vuelve && yaSeVio(),
    });

    let cancelado = false;

    const pedir = () => precargarRuta(ubicacion.pathname);

    // Dos veces, y no seguidas: un corte de un momento no merece recargar la
    // página entera.
    void pedir()
      .then((llego) => llego || trasUnaPausa().then(pedir))
      .then((llego) => {
        // Si se volvió a navegar mientras llegaba el chunk, este movimiento ya
        // no es el vigente: lo corre el efecto de la navegación nueva.
        if (cancelado || ubicacionVigente.current !== ubicacion) return;
        // Se publicó otra versión con esta abierta y el archivo de la página ya no
        // está. La dirección ya es la nueva, y el rastro guarda el scroll.
        if (!llego) {
          window.location.reload();
          return;
        }
        correrMovimiento(() => {
          // El navegador llama a esto tras fotografiar la página vieja, y en ese
          // rato también se puede haber navegado: un doble toque en una tarjeta
          // anotaba el scroll de la ficha como si fuera el de la lista.
          if (cancelado) return;
          flushSync(() => {
            cambiar();
            // La página nueva mira el scroll al montarse, y aún es el de la vieja.
            // La portada se montaba entera de golpe si se venía de una deslizada.
            if (!guardado) irA(0);
          });
          // Va **dentro** de la transición, no en un efecto de después: la página
          // nueva se fotografía ya en su sitio.
          colocarScroll(ubicacion, guardado);
        });
      });

    return () => {
      cancelado = true;
    };
  }, [ubicacion]);

  /*
    Filtrar reescribe la entrada en la que ya se está. No hay página que esperar,
    así que ahí no se va un paso por detrás: el buscador se pinta con lo que dice
    la dirección, y si llega tarde React lo repinta con lo de antes. El cursor
    saltaba al final y, tecleando seguido, se perdían letras.
  */
  const soloFiltra =
    tipo === NavigationType.Replace &&
    esMismaPagina(ubicacion, mostrada.ubicacion);

  return soloFiltra ? { ...mostrada, ubicacion } : mostrada;
}
