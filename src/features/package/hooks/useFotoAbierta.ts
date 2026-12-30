import { useState } from "react";
import { useLocation, useNavigate, useSearchParams } from "react-router-dom";
import type { Location, NavigateOptions } from "react-router-dom";

import { ENCIMA, yaSeVio } from "@/app/rastro";
import { banderaDeEstado } from "@/shared/utils/estadoDeRuta";

/**
 * La foto que enseña un visor, en la dirección: `?foto=3`.
 *
 * Abrirla **añade** una entrada al historial, y por eso «atrás» la cierra en vez
 * de salir de la ficha. Pasar de una a otra reescribe esa misma entrada.
 *
 * Cerrarla con la X retrocede, no escribe otra: si no, el siguiente «atrás»
 * volvería a abrirla. Quien llega por un enlace que ya trae la foto no tiene la
 * ficha detrás, y ahí solo se quita de la dirección.
 */
export function useFotoAbierta(clave: string, total: number) {
  const navigate = useNavigate();
  const ubicacion: Location<unknown> = useLocation();
  const { key, pathname, search, state } = ubicacion;
  const [params, setParams] = useSearchParams();

  // El visor se cierra ya, sin esperar al historial. Así un segundo Escape no
  // retrocede otra vez.
  const [cerrada, setCerrada] = useState<string | null>(null);
  if (cerrada !== null && cerrada !== key) setCerrada(null);

  const foto = Number(params.get(clave));
  const existe = Number.isInteger(foto) && foto >= 1 && foto <= total;
  const isOpen = existe && cerrada !== key;

  const escribir = (indice: number | null, opciones: NavigateOptions) => {
    setParams((actuales) => {
      if (indice === null) actuales.delete(clave);
      else actuales.set(clave, String(indice + 1));
      return actuales;
    }, opciones);
  };

  // Mientras llega el archivo de otra página, la ficha se sigue viendo pero el
  // historial ya está en la otra, y lo que se haga aquí caería sobre ella.
  const otraEnCamino = () =>
    window.location.pathname !== pathname || window.location.search !== search;

  const abrir = (indice: number) => {
    // Así tampoco cuenta el segundo clic de un doble clic.
    if (otraEnCamino()) return;
    escribir(indice, { state: { [ENCIMA]: true } });
  };

  const onIndexChange = (indice: number) => {
    if (isOpen && !otraEnCamino()) escribir(indice, { replace: true, state });
  };

  const onClose = () => {
    if (!isOpen) return;
    setCerrada(key);
    if (otraEnCamino()) return;
    if (banderaDeEstado(state, ENCIMA)) void navigate(-1);
    else escribir(null, { replace: true, state });
  };

  return {
    abrir,
    visor: {
      isOpen,
      startIndex: existe ? foto - 1 : 0,
      onClose,
      onIndexChange,
      // Con la X se anima. El navegador que no sabe decir si ya lo enseñó cuenta
      // como que sí: verlo dos veces se nota más que un cambio de golpe.
      instantaneo: cerrada === null && yaSeVio() !== false,
    },
  };
}
