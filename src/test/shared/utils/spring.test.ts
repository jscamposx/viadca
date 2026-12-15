import { describe, expect, it } from "vite-plus/test";
import { muelle, MUELLES } from "@/shared/utils/spring";

/**
 * Esta suite tiene dos trabajos.
 *
 * El primero es **ser el generador**: los snapshots de abajo son, literalmente,
 * los valores que están escritos en el `@theme` de `index.css`. Si se toca un
 * parámetro de `MUELLES`, estas pruebas fallan y la salida nueva es lo que hay
 * que copiar al CSS. Así el token y su origen no pueden desincronizarse en
 * silencio.
 *
 * El segundo es fijar las invariantes que hacen que la curva sea válida como
 * `linear()`. Una curva mal formada no revienta: el navegador **descarta la
 * declaración** y la animación sale lineal, que es un fallo que no se ve.
 */
/**
 * Lo que de verdad se pega en el `:root` de `theme.css`.
 *
 * El muelle devuelve tambien `alcanza`, que es una funcion y sirve para
 * encadenar movimiento; al CSS solo van estos dos. Si el snapshot llevara el
 * objeto entero, un `[Function]` en medio de los valores que hay que copiar
 * convertiria la fuente de verdad en algo que hay que leer con cuidado.
 */
const tokensDe = (parametros: Parameters<typeof muelle>[0]) => {
  const { duracion, easing } = muelle(parametros);
  return { duracion, easing };
};

describe("muelle", () => {
  it("emite una curva `linear()` que empieza en 0 y acaba exactamente en 1", () => {
    const { easing } = muelle({ duracionVisual: 0.3, rebote: 0.2 });
    expect(easing.startsWith("linear(0, ")).toBe(true);
    expect(easing.endsWith(", 1)")).toBe(true);
  });

  it("sin rebote nunca pasa de 1; con rebote sí se pasa", () => {
    const valores = (easing: string) =>
      easing
        .slice("linear(".length, -1)
        .split(", ")
        .map((n) => Number.parseFloat(n));

    const sinRebote = valores(
      muelle({ duracionVisual: 0.3, rebote: 0 }).easing,
    );
    // El ultimo se fija en 1 a mano, asi que el sobrepaso se busca antes.
    const cuerpo = sinRebote.slice(0, -1);
    expect(Math.max(...cuerpo)).toBeLessThanOrEqual(1);

    const conRebote = valores(
      muelle({ duracionVisual: 0.3, rebote: 0.6 }).easing,
    );
    expect(Math.max(...conRebote.slice(0, -1))).toBeGreaterThan(1);
  });

  it("más rebote alarga la duración real, aunque la visual sea la misma", () => {
    const suave = muelle({ duracionVisual: 0.3, rebote: 0 });
    const elastico = muelle({ duracionVisual: 0.3, rebote: 0.6 });
    expect(elastico.duracion).toBeGreaterThan(suave.duracion);
  });

  it("cerrar es más rápido que abrir, que es la razón de tener dos muelles", () => {
    expect(muelle(MUELLES.cerrar).duracion).toBeLessThan(
      muelle(MUELLES.abrir).duracion,
    );
  });

  it("abrir: el valor exacto que está en el @theme", () => {
    expect(tokensDe(MUELLES.abrir)).toMatchInlineSnapshot(`
      {
        "duracion": 317,
        "easing": "linear(0, 0.06, 0.176, 0.31, 0.443, 0.562, 0.665, 0.748, 0.815, 0.867, 0.906, 0.935, 0.956, 0.971, 0.982, 0.989, 0.994, 0.997, 0.999, 1)",
      }
    `);
  });

  it("cerrar: el valor exacto que está en el @theme", () => {
    expect(tokensDe(MUELLES.cerrar)).toMatchInlineSnapshot(`
      {
        "duracion": 167,
        "easing": "linear(0, 0.299, 0.613, 0.807, 0.908, 0.958, 0.981, 0.992, 0.996, 0.998, 1)",
      }
    `);
  });
});
