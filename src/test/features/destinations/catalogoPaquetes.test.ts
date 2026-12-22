import { describe, expect, it } from "vite-plus/test";
import {
  aCategoria,
  aOrden,
  contarFiltros,
  contarPorCategoria,
  filtrarPaquetes,
  filtrarPorCategoria,
  indexarPaquete,
  normalizarFiltros,
  opcionesDisponibles,
  ordenarPaquetes,
} from "@/features/destinations/catalogoPaquetes";

const indice = [
  {
    codigoUrl: "ita",
    titulo: "Italia y París",
    precio_total: "51900.00",
    duracion_dias: 10,
    destinos: [
      {
        ciudad: "Roma Capitale, Lacio, Italia",
        estado: "Lacio",
        pais: "Italia",
      },
      { ciudad: "París", pais: "Francia" },
    ],
  },
  {
    codigoUrl: "per",
    titulo: "Perú Imprescindible",
    precio_total: 1640,
    duracion_dias: 7,
    favorito: true,
    destinos: [{ ciudad: "Lima", pais: "Perú" }],
  },
  {
    codigoUrl: "can",
    titulo: "Playa",
    precio_total: null,
    duracion_dias: 4,
    en_oferta: true,
    destinos: [{ ciudad: "Cancún", pais: "México" }],
  },
].map(indexarPaquete);

const claves = (lista: typeof indice) => lista.map((p) => p.clave);

describe("indexarPaquete", () => {
  it("limpia la ciudad y cuenta los demás destinos", () => {
    expect(indice[0]).toMatchObject({
      destino: "Roma Capitale, Italia",
      destinosExtra: 1,
      precio: 51900,
    });
  });

  it("aguanta un paquete vacío", () => {
    expect(indexarPaquete({}, 3)).toMatchObject({
      clave: "paquete-3",
      destino: "",
      precio: null,
      dias: null,
    });
  });
});

describe("filtrarPaquetes", () => {
  it("ignora acentos y el orden de las palabras", () => {
    expect(claves(filtrarPaquetes(indice, "peru", {}))).toEqual(["per"]);
    expect(claves(filtrarPaquetes(indice, "paris italia", {}))).toEqual([
      "ita",
    ]);
  });

  it("la palabra completa va antes que el principio de otra", () => {
    const umbria = indexarPaquete(
      { codigoUrl: "umb", destinos: [{ ciudad: "Asís, Perugia" }] },
      9,
    );
    const lista = filtrarPaquetes([umbria, ...indice], "peru", {});
    expect(claves(lista)).toEqual(["per", "umb"]);
  });

  it("un rango de precio excluye lo que no tiene precio", () => {
    expect(claves(filtrarPaquetes(indice, "", { maxPrecio: 60000 }))).toEqual([
      "ita",
      "per",
    ]);
    expect(filtrarPaquetes(indice, "", {})).toHaveLength(3);
  });

  it("acota por duración con los dos extremos incluidos", () => {
    expect(
      claves(filtrarPaquetes(indice, "", { minDuracion: 7, maxDuracion: 10 })),
    ).toEqual(["ita", "per"]);
  });
});

describe("categorías", () => {
  it("la cuenta coincide con lo que se filtra", () => {
    expect(contarPorCategoria(indice)).toEqual({
      todos: 3,
      ofertas: 1,
      mexico: 1,
      internacionales: 2,
      cortos: 1,
      larga: 1,
    });
    expect(claves(filtrarPorCategoria(indice, "mexico"))).toEqual(["can"]);
  });

  it("un valor desconocido en la URL cae al de por defecto", () => {
    expect(aCategoria("populares")).toBe("todos");
    expect(aCategoria("toString")).toBe("todos");
    expect(aOrden("x")).toBe("recomendados");
  });
});

describe("ordenarPaquetes", () => {
  it("deja sin precio al final en los dos sentidos y no muta", () => {
    expect(claves(ordenarPaquetes(indice, "precio-asc"))).toEqual([
      "per",
      "ita",
      "can",
    ]);
    expect(claves(ordenarPaquetes(indice, "precio-desc"))).toEqual([
      "ita",
      "per",
      "can",
    ]);
    expect(claves(indice)).toEqual(["ita", "per", "can"]);
  });

  it("los favoritos van primero por defecto", () => {
    expect(claves(ordenarPaquetes(indice, "recomendados"))).toEqual([
      "per",
      "ita",
      "can",
    ]);
  });
});

it("solo ofrece los tipos que existen", () => {
  expect(opcionesDisponibles(indice)).toEqual({
    monedas: ["MXN"],
    tipos: [],
    continentes: [],
  });
});

describe("dos monedas", () => {
  const mixto = [
    { codigoUrl: "usd", precio_total: 1640, moneda: "USD" },
    { codigoUrl: "nada", precio_total: null, moneda: "MXN" },
    { codigoUrl: "mxn1", precio_total: 41769, moneda: "MXN" },
    { codigoUrl: "usd2", precio_total: 900, moneda: "USD" },
    { codigoUrl: "mxn2", precio_total: 1500, moneda: "MXN" },
  ].map(indexarPaquete);

  it("un rango solo compara dentro de su moneda", () => {
    const enUsd = { moneda: "USD", maxPrecio: 2000 } as const;
    expect(claves(filtrarPaquetes(mixto, "", enUsd))).toEqual(["usd", "usd2"]);
    const sinMoneda = normalizarFiltros({ maxPrecio: 2000 });
    expect(claves(filtrarPaquetes(mixto, "", sinMoneda))).toEqual(["mxn2"]);
  });

  it("al ordenar por precio no las mezcla", () => {
    expect(claves(ordenarPaquetes(mixto, "precio-asc"))).toEqual([
      "mxn2",
      "mxn1",
      "usd2",
      "usd",
      "nada",
    ]);
    expect(claves(ordenarPaquetes(mixto, "precio-desc"))).toEqual([
      "mxn1",
      "mxn2",
      "usd",
      "usd2",
      "nada",
    ]);
  });

  it("descarta una moneda desconocida y cuenta el rango una vez", () => {
    expect(normalizarFiltros({ moneda: "EUR" })).toEqual({});
    expect(contarFiltros({ moneda: "USD", minPrecio: 1, maxPrecio: 2 })).toBe(
      1,
    );
  });
});
