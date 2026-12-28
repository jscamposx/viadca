import {
  Children,
  createContext,
  startTransition,
  useContext,
  useEffect,
  useLayoutEffect,
  useState,
  type ReactNode,
} from "react";

/** Cambia la cuenta de montajes sin acabar que tiene dentro el de fuera. */
type Contar = (siguiente: (n: number) => number) => void;
const ContarEnElDeFuera = createContext<Contar | undefined>(undefined);

/** Corre `tarea` cuando el próximo fotograma ya está pintado. */
const trasElProximoFotograma = (tarea: () => void) => {
  let plazo = 0;
  const fotograma = requestAnimationFrame(() => {
    plazo = window.setTimeout(tarea);
  });
  return () => {
    cancelAnimationFrame(fotograma);
    window.clearTimeout(plazo);
  };
};

/** Si en este plazo no llega ni un fotograma, el navegador no está pintando. */
const PLAZO_SIN_FOTOGRAMAS_MS = 2000;

type MontajeEscalonadoProps = {
  children: ReactNode;
  /** Cuántos hijos entran en cada fotograma. Con `Infinity`, todos de golpe. */
  tanda?: number;
};

/**
 * Monta sus hijos por tandas, una por fotograma, en vez de todos a la vez.
 *
 * Montar mucho contenido en un solo commit es una sola tarea larga: el estilo y
 * el layout de todo se calculan juntos y la página no responde mientras tanto.
 * Por tandas el trabajo es el mismo, pero cabe entre fotogramas.
 *
 * Es para lo que está **fuera de pantalla**: a la vista se vería entrar por
 * partes. Y los hijos no deben suspender: el primero que lo hiciera enseñaría el
 * `fallback` de fuera, y React tarda unos 300 ms en retirarlo.
 *
 * Se pueden anidar. El de fuera no sigue hasta que acaba el de dentro, así que
 * todo entra en el orden del documento: si algo entrara por encima de lo que ya
 * está, lo empujaría a la vista de quien baja nada más abrir la página.
 *
 * `startTransition` es lo que evita que eso se repita en cada tanda, escondiendo
 * lo ya montado: sin él, ocho secciones con `lazy` tardaban 2,8 s.
 */
const MontajeEscalonado = ({ children, tanda = 1 }: MontajeEscalonadoProps) => {
  const [montados, setMontados] = useState(tanda);
  const [sinAcabarDentro, setSinAcabarDentro] = useState(0);
  const contarEnElDeFuera = useContext(ContarEnElDeFuera);
  const hijos = Children.toArray(children);
  const cuantos = hijos.length;
  const faltan = montados < cuantos;
  const sinAcabar = faltan || sinAcabarDentro > 0;

  // En un efecto de layout para que el de fuera lo sepa antes de pedir su tanda.
  useLayoutEffect(() => {
    if (!sinAcabar || !contarEnElDeFuera) return;
    contarEnElDeFuera((n) => n + 1);
    return () => contarEnElDeFuera((n) => n - 1);
  }, [sinAcabar, contarEnElDeFuera]);

  useEffect(() => {
    if (!faltan || sinAcabarDentro > 0) return;
    return trasElProximoFotograma(() => {
      // Con la última tanda se deja de recortar. Si después llega un hijo en
      // medio, entra en su sitio y no desmonta al que iba el último.
      startTransition(() =>
        setMontados((n) => (n + tanda < cuantos ? n + tanda : Infinity)),
      );
    });
  }, [faltan, sinAcabarDentro, montados, tanda, cuantos]);

  // Dos casos en los que no conviene seguir por tandas: una tecla, porque Fin baja
  // hasta donde llegue la página en ese momento, y una pestaña de fondo, donde el
  // navegador no pinta fotogramas.
  useEffect(() => {
    if (!faltan) return;
    const ponerTodo = () => setMontados(Infinity);
    const plazo = window.setTimeout(ponerTodo, PLAZO_SIN_FOTOGRAMAS_MS);
    const fotograma = requestAnimationFrame(() => window.clearTimeout(plazo));
    window.addEventListener("keydown", ponerTodo);
    return () => {
      cancelAnimationFrame(fotograma);
      window.clearTimeout(plazo);
      window.removeEventListener("keydown", ponerTodo);
    };
  }, [faltan]);

  return (
    <ContarEnElDeFuera.Provider value={setSinAcabarDentro}>
      {hijos.slice(0, montados)}
    </ContarEnElDeFuera.Provider>
  );
};

export default MontajeEscalonado;
