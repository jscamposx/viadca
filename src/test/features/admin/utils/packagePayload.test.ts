import { describe, expect, it } from "vite-plus/test";
import {
  construirDestinos,
  construirPayloadDeCreacion,
  partirDisplay,
  personasParaBackend,
  renumerarImagenes,
} from "@/features/admin/utils/packagePayload";
import { FORMULARIO_VACIO } from "@/features/admin/utils/packageFormMapper";

// Partir del formulario vacio, y no de un objeto a mano, es lo que hace
// que el fixture sea el que produce el formulario de verdad.
const BASE = {
  ...FORMULARIO_VACIO,
  titulo: "Cancún",
  origen: "Durango, México",
  origen_lat: 24.0277,
  origen_lng: -104.6532,
  fecha_inicio: "2027-01-10",
  fecha_fin: "2027-01-17",
  precio_total: "15999",
  moneda: "MXN",
  destino: "Cancún, México",
  destino_lat: 21.16,
  destino_lng: -86.85,
  destino_ciudad: "Cancún",
  destino_pais: "México",
  mayoristasIds: [],
};

describe("partirDisplay", () => {
  it("con dos partes, la segunda es el país y no el estado", () => {
    expect(partirDisplay("Cancún, México")).toEqual({
      ciudad: "Cancún",
      estado: null,
      pais: "México",
    });
  });

  it("con tres o más, el último es el país", () => {
    expect(partirDisplay("Guadalajara, Jalisco, México")).toEqual({
      ciudad: "Guadalajara",
      estado: "Jalisco",
      pais: "México",
    });
  });

  it("vacío no inventa nada", () => {
    expect(partirDisplay("")).toEqual({ ciudad: "", estado: null, pais: null });
  });
});

describe("construirDestinos", () => {
  it("el principal va primero y se renumera desde 1", () => {
    const { destinos } = construirDestinos({
      ...BASE,
      additionalDestinationsDetailed: [
        { ciudad: "Mérida", pais: "México", lat: 20.96, lng: -89.62 },
      ],
    });
    expect(destinos.map((d) => [d.ciudad, d.orden])).toEqual([
      ["Cancún", 1],
      ["Mérida", 2],
    ]);
  });

  it("descarta los destinos sin coordenadas en vez de mandarlos a medias", () => {
    const { destinos } = construirDestinos({
      ...BASE,
      additionalDestinationsDetailed: [
        { ciudad: "Sin coords", pais: "México" },
        { ciudad: "Mérida", pais: "México", lat: 20.96, lng: -89.62 },
      ],
    });
    expect(destinos).toHaveLength(2);
    expect(destinos[1]!.ciudad).toBe("Mérida");
  });

  it("hereda el país del destino principal cuando el secundario no lo trae", () => {
    const { destinos } = construirDestinos({
      ...BASE,
      additionalDestinationsDetailed: [
        { ciudad: "Mérida", lat: 20.96, lng: -89.62 },
      ],
    });
    expect(destinos[1]!.pais).toBe("México");
  });

  it("avisa del primer destino sin país, que el backend rechaza", () => {
    const { indiceSinPais } = construirDestinos({
      ...BASE,
      destino: "Cancún",
      destino_pais: "",
      destino_ciudad: "Cancún",
    });
    expect(indiceSinPais).toBe(0);
  });

  it("sin ninguno roto, el índice es -1", () => {
    expect(construirDestinos(BASE).indiceSinPais).toBe(-1);
  });

  it("usa la forma vieja solo si no hay detallados", () => {
    const { destinos } = construirDestinos({
      ...BASE,
      additionalDestinations: [{ name: "Roma, Italia", lat: 41.9, lng: 12.5 }],
    });
    // Comportamiento conservado tal cual estaba: por la rama vieja el
    // `name` entero se guarda como ciudad, asi que el backend recibe
    // "Roma, Italia" en el campo ciudad. Es raro, pero cambiarlo altera
    // lo que se escribe en la base y no toca a esta descomposicion.
    // La rama solo se usa si no hay destinos detallados, que hoy no pasa:
    // tanto el mapeo de edicion como anadir un destino los rellenan.
    expect(destinos[1]!.ciudad).toBe("Roma, Italia");
    expect(destinos[1]!.pais).toBe("Italia");
  });
});

describe("personasParaBackend", () => {
  it("convierte a entero y rechaza 0, vacío y basura", () => {
    expect(personasParaBackend("4")).toBe(4);
    expect(personasParaBackend("0")).toBeNull();
    expect(personasParaBackend("")).toBeNull();
    expect(personasParaBackend(null)).toBeNull();
  });
});

describe("construirPayloadDeCreacion", () => {
  const payload = (extra = {}) =>
    construirPayloadDeCreacion({
      formData: { ...BASE, ...extra },
      destinos: [],
      imagenes: [],
      hotel: null,
    });

  it("los opcionales vacíos van como null, no como cadena vacía", () => {
    const p = payload({ incluye: "", notas: "   ", descuento: "" });
    expect(p.incluye).toBeNull();
    expect(p.notas).toBeNull();
    expect(p.descuento).toBeNull();
  });

  it("los precios viajan como número", () => {
    const p = payload({ precio_vuelo: "2500" });
    expect(p.precio_total).toBe(15999);
    expect(p.precio_vuelo).toBe(2500);
  });

  it("un precio desglosado en 0 se manda como 0, no como null", () => {
    expect(payload({ precio_vuelo: "0" }).precio_vuelo).toBe(0);
  });

  // `FORMULARIO_VACIO` ya trae `tipoAcceso: "publico"`, asi que la
  // derivacion solo entra cuando el campo esta vacio. Con el campo puesto
  // manda el campo, que es el otro lado de la misma regla.
  it("deriva tipoAcceso de esPublico si no viene puesto", () => {
    expect(payload({ esPublico: false, tipoAcceso: "" }).tipoAcceso).toBe(
      "privado",
    );
    expect(payload({ esPublico: false }).tipoAcceso).toBe("publico");
  });

  it("normaliza la moneda", () => {
    expect(payload({ moneda: "mxn" }).moneda).toBe("MXN");
  });
});

describe("renumerarImagenes", () => {
  it("el orden visible manda, sin huecos", () => {
    expect(
      renumerarImagenes([{ id: "a", orden: 7 }, { id: "b" }]).map(
        (i) => i.orden,
      ),
    ).toEqual([1, 2]);
  });

  it("una lista vacía o nula no revienta", () => {
    expect(renumerarImagenes(null)).toEqual([]);
  });
});
