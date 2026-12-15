import { describe, expect, it } from "vite-plus/test";
import {
  FORMULARIO_VACIO,
  displayDeDestino,
  itinerarioATexto,
  paqueteAFormulario,
  paqueteOriginalParaPatch,
} from "@/features/admin/utils/packageFormMapper";

/**
 * El mapeo backend → formulario es donde un fallo no se ve: un campo que
 * se queda vacío al abrir la edición se guarda vacío al darle a guardar.
 */

describe("itinerarioATexto", () => {
  it("ordena por día aunque el backend no lo haga", () => {
    const texto = itinerarioATexto([
      { dia_numero: 2, descripcion: "Playa" },
      { dia_numero: 1, descripcion: "Llegada" },
    ]);
    expect(texto).toBe("DÍA 1: Llegada\n\nDÍA 2: Playa");
  });

  it("sin itinerarios devuelve cadena vacía, no undefined", () => {
    expect(itinerarioATexto(null)).toBe("");
    expect(itinerarioATexto([])).toBe("");
  });
});

describe("displayDeDestino", () => {
  it("usa el display del backend si viene", () => {
    expect(
      displayDeDestino({ destinos: [{ destino: "Cancún, México" }] }),
    ).toBe("Cancún, México");
  });

  it("lo arma con ciudad, estado y país cuando no viene", () => {
    expect(
      displayDeDestino({
        destinos: [{ ciudad: "Cancún", estado: "Q. Roo", pais: "México" }],
      }),
    ).toBe("Cancún, Q. Roo, México");
  });

  it("salta los trozos vacíos en vez de dejar comas sueltas", () => {
    expect(
      displayDeDestino({ destinos: [{ ciudad: "Cancún", pais: "México" }] }),
    ).toBe("Cancún, México");
  });
});

describe("paqueteAFormulario", () => {
  it("sin paquete devuelve el formulario vacío, con el origen por defecto", () => {
    const f = paqueteAFormulario(null);
    expect(f.titulo).toBe("");
    expect(f.origen).toBe(FORMULARIO_VACIO.origen);
    expect(f.origen_lat).toBe(24.0277);
  });

  it("reconstruye el precio original sumando el descuento al total", () => {
    const f = paqueteAFormulario({ precio_total: "9000", descuento: "1000" });
    expect(f.precio_original).toBe("10000");
  });

  it("sin descuento, el precio original es el total", () => {
    const f = paqueteAFormulario({ precio_total: "9000", descuento: "0" });
    expect(f.precio_original).toBe("9000");
  });

  it("personas en 0 o basura queda vacío, no '0' ni 'NaN'", () => {
    expect(paqueteAFormulario({ personas: 0 }).personas).toBe("");
    expect(paqueteAFormulario({ personas: "abc" }).personas).toBe("");
    expect(paqueteAFormulario({ personas: null }).personas).toBe("");
    expect(paqueteAFormulario({ personas: "4" }).personas).toBe("4");
  });

  it("conserva el 0 de un precio desglosado, que sí es un valor", () => {
    expect(paqueteAFormulario({ precio_vuelo: 0 }).precio_vuelo).toBe("0");
    expect(paqueteAFormulario({ precio_vuelo: null }).precio_vuelo).toBe("");
  });

  it("saca los ids de mayorista de los objetos, o del campo directo", () => {
    expect(
      paqueteAFormulario({ mayoristas: [{ id: "a" }, { id: "b" }] })
        .mayoristasIds,
    ).toEqual(["a", "b"]);
    expect(paqueteAFormulario({ mayoristasIds: ["c"] }).mayoristasIds).toEqual([
      "c",
    ]);
  });

  it("solo toma como destinos secundarios los que tienen coordenadas", () => {
    const f = paqueteAFormulario({
      destinos: [
        { ciudad: "Madrid", destino_lat: 40, destino_lng: -3 },
        { ciudad: "Sin coords" },
        { ciudad: "Roma", destino_lat: 41, destino_lng: 12 },
      ],
    });
    expect(f.additionalDestinations).toHaveLength(1);
    expect(f.additionalDestinations[0]!.name).toBe("Roma");
    expect(f.destino_ciudad).toBe("Madrid");
  });

  it("marca como ya subidas solo las imágenes de Cloudinary", () => {
    const f = paqueteAFormulario({
      imagenes: [
        { tipo: "cloudinary", cloudinary_url: "https://x/a.jpg" },
        { tipo: "url", contenido: "https://externa/b.jpg" },
      ],
    });
    expect(f.imagenes[0]!.isUploaded).toBe(true);
    expect(f.imagenes[0]!.url).toBe("https://x/a.jpg");
    expect(f.imagenes[1]!.isUploaded).toBe(false);
    expect(f.imagenes[1]!.url).toBe("https://externa/b.jpg");
  });

  it("deriva tipoAcceso de esPublico cuando el backend no lo manda", () => {
    expect(paqueteAFormulario({ esPublico: false }).tipoAcceso).toBe("privado");
    expect(paqueteAFormulario({ esPublico: true }).tipoAcceso).toBe("publico");
  });
});

describe("paqueteOriginalParaPatch", () => {
  it("aplana el itinerario a texto, o cada guardado vería un cambio falso", () => {
    const original = paqueteOriginalParaPatch({
      titulo: "X",
      itinerarios: [{ dia_numero: 1, descripcion: "Llegada" }],
    });
    expect(original.itinerario_texto).toBe("DÍA 1: Llegada");
  });

  it("es una copia profunda: tocar el formulario no mueve el original", () => {
    const paquete = { titulo: "X", destinos: [{ ciudad: "Madrid" }] };
    const copia = paqueteOriginalParaPatch(paquete);
    copia.destinos![0]!.ciudad = "Roma";
    expect(paquete.destinos[0]!.ciudad).toBe("Madrid");
  });
});
