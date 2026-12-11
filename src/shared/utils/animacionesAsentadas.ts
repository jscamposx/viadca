/**
 * Espera a que las animaciones de un nodo acaben, con tres salidas inmediatas.
 *
 * Portado de `useAnimatedDialog` del proyecto "Casa Inteligente", donde el
 * `<dialog>` nativo se cierra de golpe con `close()` y sin esperar no se ve
 * ninguna salida. Aqui hace falta por la misma razon por otra via: un
 * componente que se desmonta con `if (!abierto) return null` desaparece del
 * DOM en cuanto el padre voltea la bandera.
 *
 * Las tres salidas inmediatas no son defensa por si acaso; cada una es un
 * caso real:
 *
 * 1. **jsdom no implementa la Web Animations API**, asi que `getAnimations`
 *    no existe y sin este guard las pruebas reventarian.
 * 2. **Sin animaciones en curso** —`prefers-reduced-motion`, o un navegador
 *    que descarto el `linear()`— la lista viene vacia y no hay nada que
 *    esperar.
 * 3. **El plazo gana la carrera**: ver `PLAZO_DE_CIERRE_MS`. No es
 *    hipotetico — medido, una pestaña en segundo plano estrangula la
 *    animacion y los 167 ms declarados tardaron **1.195 ms**. Con la pagina
 *    visible dan 182.
 *
 * Se lee del nodo y **no del subarbol** a proposito: con `{ subtree: true }`
 * entraria cualquier otra animacion de dentro, una infinita incluida, y el
 * cierre pasaria a costar siempre los 400 ms del plazo.
 *
 * **Ojo con el orden**: hay que haber aplicado ya la clase de salida antes de
 * llamar. Leyendo `getAnimations()` sin ella, lo que devuelve la lista es la
 * animacion de **entrada** —sigue ahi porque va con `both`— y su `.finished`
 * resuelve en 0 ms, porque ya acabo: la salida no se veria nunca.
 */
export const PLAZO_DE_CIERRE_MS = 400;

export const animacionesAsentadas = (nodo: HTMLElement): Promise<unknown> => {
  if (typeof nodo.getAnimations !== "function") return Promise.resolve();
  const enCurso = nodo.getAnimations().map((animacion) => animacion.finished);
  if (enCurso.length === 0) return Promise.resolve();
  return Promise.race([
    Promise.allSettled(enCurso),
    new Promise((listo) => setTimeout(listo, PLAZO_DE_CIERRE_MS)),
  ]);
};
