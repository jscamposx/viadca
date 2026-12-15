import { describe, expect, it } from "vite-plus/test";
import {
  formatPayloadForLogging,
  getDifferences,
  hasChanges,
  preparePatchPayload,
} from "@/shared/utils/patchHelper";

/**
 * Tests de CARACTERIZACIÓN.
 *
 * No describen cómo debería comportarse patchHelper: fijan cómo se comporta
 * HOY, antes de descomponerlo. Es el único archivo del repo donde un fallo
 * corrompe datos de producción en silencio en vez de verse como un glitch:
 * un campo de más en el payload de un PATCH pisa lo que hay en el servidor,
 * y uno de menos deja sin guardar lo que el usuario acaba de escribir.
 *
 * Si al refactorizar alguno de estos falla, la pregunta no es "¿arreglo el
 * test?" sino "¿he cambiado el payload que se manda al backend?".
 */

const paquete = {
  id: 7,
  url: "italia-paris",
  created_at: "2024-01-01",
  updated_at: "2024-06-01",
  titulo: "Italia y París",
  duracion_dias: 10,
  precio_total: 63000,
  moneda: "MXN",
  activo: true,
};

describe("getDifferences", () => {
  it("solo devuelve lo que cambió", () => {
    const d = getDifferences(paquete, { ...paquete, titulo: "Italia" });
    expect(d).toEqual({ titulo: "Italia" });
  });

  it("no manda nada si nada cambió: un PATCH vacío no pisa el servidor", () => {
    expect(getDifferences(paquete, { ...paquete })).toEqual({});
  });

  it("excluye id, url y las fechas de auditoría aunque hayan cambiado", () => {
    const d = getDifferences(paquete, {
      ...paquete,
      id: 999,
      url: "otra",
      created_at: "2030-01-01",
      updated_at: "2030-01-01",
    });
    expect(d).toEqual({});
  });

  it("acepta excluir campos extra", () => {
    const d = getDifferences(
      paquete,
      { ...paquete, titulo: "X", moneda: "USD" },
      ["moneda"],
    );
    expect(d).toEqual({ titulo: "X" });
  });

  it("trata null y undefined como el mismo valor", () => {
    expect(getDifferences({ a: null }, { a: undefined })).toEqual({});
    expect(getDifferences({ a: undefined }, { a: null })).toEqual({});
  });

  it("distingue null de un valor real en los dos sentidos", () => {
    expect(getDifferences({ a: null }, { a: 0 })).toEqual({ a: 0 });
    expect(getDifferences({ a: 5 }, { a: null })).toEqual({ a: null });
  });

  it("compara arrays y objetos en profundidad, no por referencia", () => {
    expect(getDifferences({ a: [1, 2] }, { a: [1, 2] })).toEqual({});
    expect(getDifferences({ a: [1, 2] }, { a: [2, 1] })).toEqual({ a: [2, 1] });
    expect(getDifferences({ a: { b: 1 } }, { a: { b: 1 } })).toEqual({});
    expect(getDifferences({ a: { b: 1 } }, { a: { b: 2 } })).toEqual({
      a: { b: 2 },
    });
  });

  it("un array y un objeto nunca son iguales", () => {
    expect(getDifferences({ a: [] }, { a: {} })).toEqual({ a: {} });
  });

  it("sin original, todo lo presente cuenta como cambio", () => {
    expect(getDifferences(null, { titulo: "Nuevo" })).toEqual({
      titulo: "Nuevo",
    });
  });

  it("un campo que solo está en el original NO se manda", () => {
    // Recorre las claves de `current`: lo que desaparece del formulario no
    // viaja como null, simplemente no viaja.
    expect(getDifferences({ a: 1, b: 2 }, { a: 1 })).toEqual({});
  });
});

describe("preparePatchPayload", () => {
  it("un formulario sin tocar produce un payload vacío", () => {
    const payload = preparePatchPayload(paquete, { ...paquete });
    expect(hasChanges(payload)).toBe(false);
  });

  it("manda solo el campo editado", () => {
    const payload = preparePatchPayload(paquete, {
      ...paquete,
      titulo: "Italia y Roma",
    });
    expect(payload.titulo).toBe("Italia y Roma");
    expect(payload.precio_total).toBeUndefined();
  });

  it("vaciar un precio opcional lo manda como null, no lo omite", () => {
    // Omitirlo dejaria el precio viejo en el servidor: el usuario lo borro
    // y tiene que borrarse.
    const conVuelo = { ...paquete, precio_vuelo: 1200 };
    const payload = preparePatchPayload(conVuelo, {
      ...conVuelo,
      precio_vuelo: "",
    });
    expect(payload.precio_vuelo).toBeNull();
  });

  it("lo mismo con hospedaje y personas", () => {
    const original = { ...paquete, precio_hospedaje: 800, personas: 4 };
    const payload = preparePatchPayload(original, {
      ...original,
      precio_hospedaje: "",
      personas: null,
    });
    expect(payload.precio_hospedaje).toBeNull();
    expect(payload.personas).toBeNull();
  });

  it("un opcional que ya estaba vacío y sigue vacío no viaja", () => {
    const original = { ...paquete, precio_vuelo: null };
    const payload = preparePatchPayload(original, {
      ...original,
      precio_vuelo: "",
    });
    expect("precio_vuelo" in payload).toBe(false);
  });

  it("tipoAcceso arrastra esPublico, que es lo que entiende el backend", () => {
    // De privado (el paquete base no trae esPublico) a publico.
    const aPublico = preparePatchPayload(paquete, {
      ...paquete,
      tipoAcceso: "publico",
    });
    expect(aPublico.esPublico).toBe(true);

    // Y al reves, partiendo de uno que ya era publico.
    const publico = { ...paquete, esPublico: true };
    const aPrivado = preparePatchPayload(publico, {
      ...publico,
      tipoAcceso: "privado",
    });
    expect(aPrivado.esPublico).toBe(false);
  });

  it("poner el mismo tipoAcceso que ya tenia no manda nada", () => {
    // El paquete base no trae esPublico, asi que normaliza a privado:
    // marcarlo privado otra vez no es un cambio y no debe viajar.
    const payload = preparePatchPayload(paquete, {
      ...paquete,
      tipoAcceso: "privado",
    });
    expect("esPublico" in payload).toBe(false);
    expect("tipoAcceso" in payload).toBe(false);
  });
});

/**
 * Lo que salio al pasar `AnyRecord` de `any` a `unknown`.
 *
 * Son dos defectos que el `any` tapaba, los dos del mismo tipo: un valor que
 * no es un numero pasando por `String()` y de ahi a `parseFloat`. Se fijan
 * aqui para que la decision sea explicita, no para declararlos correctos.
 */
describe("lo que el tipado destapo", () => {
  it("un objeto donde se espera un numero ya no se convierte en NaN", () => {
    // `String({})` da "[object Object]" y `parseInt` de eso da NaN, que esta
    // funcion traduce a null. Con `aTexto` un objeto cuenta como vacio, que
    // es lo que el `|| ""` de alrededor ya queria decir. El resultado
    // visible es el mismo (null), pero por la via correcta.
    const original = { ...paquete, personas: 4 };
    const payload = preparePatchPayload(original, {
      ...original,
      personas: { inesperado: true },
    });
    expect(payload.personas).toBeNull();
  });
});

describe("destinos adicionales: el `NaN === NaN`, ya arreglado", () => {
  /**
   * Dos destinos, y el segundo **sin coordenadas**: era el caso que
   * mandaba `destinos` en cada PATCH aunque no se hubiera tocado nada.
   *
   * La causa: los destinos adicionales se guardaban sin parsear y se
   * comparaban con `parseFloat(a) === parseFloat(b)`. Con las dos
   * coordenadas ausentes eso es `NaN === NaN`, que es `false`. El destino
   * principal nunca lo tuvo, porque ya normalizaba a `null` antes de
   * comparar; ahora los dos usan el mismo normalizador.
   */
  const sinCoordenadas = {
    ...paquete,
    destinos: [
      { ciudad: "Roma", destino_lat: 41.9, destino_lng: 12.5, orden: 1 },
      { ciudad: "Siena", orden: 2 },
    ],
    destino: "Roma",
    destino_lat: 41.9,
    destino_lng: 12.5,
  };

  const conCoordenadas = {
    ...sinCoordenadas,
    destinos: [
      { ciudad: "Roma", destino_lat: 41.9, destino_lng: 12.5, orden: 1 },
      { ciudad: "Siena", destino_lat: 43.3, destino_lng: 11.3, orden: 2 },
    ],
  };

  const comoFormulario = (
    p: typeof sinCoordenadas,
    adicionales: unknown[],
  ) => ({
    ...p,
    destino_ciudad: "Roma",
    additionalDestinations: adicionales,
  });

  it("sin tocar nada y sin coordenadas, ya NO manda destinos", () => {
    const payload = preparePatchPayload(
      sinCoordenadas,
      comoFormulario(sinCoordenadas, [{ ciudad: "Siena" }]),
    );
    expect(payload.destinos).toBeUndefined();
  });

  it("control: sin tocar nada y CON coordenadas, tampoco", () => {
    // El control importa: sin el, la prueba de arriba tambien pasaria si
    // la funcion hubiera dejado de detectar cambios del todo.
    const payload = preparePatchPayload(
      conCoordenadas,
      comoFormulario(conCoordenadas, [
        { ciudad: "Siena", lat: 43.3, lng: 11.3 },
      ]),
    );
    expect(payload.destinos).toBeUndefined();
  });

  it("pero cambiar la ciudad de un adicional SI manda destinos", () => {
    const payload = preparePatchPayload(
      sinCoordenadas,
      comoFormulario(sinCoordenadas, [{ ciudad: "Florencia" }]),
    );
    expect(payload.destinos).toBeDefined();
  });

  it("cambiar una coordenada de un adicional, tambien", () => {
    const payload = preparePatchPayload(
      conCoordenadas,
      comoFormulario(conCoordenadas, [{ ciudad: "Siena", lat: 43.3, lng: 99 }]),
    );
    expect(payload.destinos).toBeDefined();
  });

  it("ponerle coordenadas a un adicional que no las tenia, tambien", () => {
    const payload = preparePatchPayload(
      sinCoordenadas,
      comoFormulario(sinCoordenadas, [
        { ciudad: "Siena", lat: 43.3, lng: 11.3 },
      ]),
    );
    expect(payload.destinos).toBeDefined();
  });

  it("quitar un adicional, tambien", () => {
    const payload = preparePatchPayload(
      sinCoordenadas,
      comoFormulario(sinCoordenadas, []),
    );
    expect(payload.destinos).toBeDefined();
  });

  it("agregar un adicional, tambien", () => {
    const payload = preparePatchPayload(
      sinCoordenadas,
      comoFormulario(sinCoordenadas, [{ ciudad: "Siena" }, { ciudad: "Pisa" }]),
    );
    expect(payload.destinos).toBeDefined();
  });
});

describe("hasChanges", () => {
  it("distingue un payload vacío de uno con datos", () => {
    expect(hasChanges({})).toBe(false);
    expect(hasChanges({ titulo: "x" })).toBe(true);
    // Un campo puesto a null SÍ es un cambio: es un borrado.
    expect(hasChanges({ precio_vuelo: null })).toBe(true);
  });
});

describe("formatPayloadForLogging", () => {
  it("sustituye los marcadores por etiquetas legibles", () => {
    expect(
      formatPayloadForLogging({ imagenes: "PROCESS_IMAGES" }).imagenes,
    ).toBe("[IMAGES_MODIFIED]");
    expect(
      formatPayloadForLogging({ imagenes: "PROCESS_IMAGES_ORDER_ONLY" })
        .imagenes,
    ).toBe("[IMAGES_ORDER_ONLY]");
    expect(formatPayloadForLogging({ hotel: "PROCESS_HOTEL" }).hotel).toBe(
      "[HOTEL_MODIFIED]",
    );
  });

  it("resume los destinos por cantidad", () => {
    expect(
      formatPayloadForLogging({ destinos: [{ a: 1 }, { a: 2 }] }).destinos,
    ).toBe("[2 destinations]");
  });

  it("no muta el payload original", () => {
    const original = { imagenes: "PROCESS_IMAGES" };
    formatPayloadForLogging(original);
    expect(original.imagenes).toBe("PROCESS_IMAGES");
  });
});
