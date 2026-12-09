/**
 * La curva de salida que usan las transiciones de página y de tarjeta.
 *
 * Va con su tipo escrito y no como literal porque framer-motion espera
 * una tupla de cuatro para una bézier cúbica, y un `[0.25, 0.1, 0.25, 1]`
 * suelto se infiere como `number[]`.
 */
export const SUAVE: [number, number, number, number] = [0.25, 0.1, 0.25, 1];
