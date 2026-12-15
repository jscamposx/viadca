import { describe, it, expect } from "vite-plus/test";
import {
  CloudinaryUploadSchema,
  NominatimItemSchema,
  OpenWeatherForecastSchema,
  OpenWeatherReadingSchema,
  PexelsBusquedaSchema,
} from "@/shared/api/schemas/terceros";

/**
 * Los cuatro esquemas de APIs ajenas.
 *
 * Existen porque `parseResponse` es permisivo a propósito (excepción 7):
 * si un esquema está mal, devuelve el dato crudo y **no se ve**. Y estos
 * cuatro caminos no se pueden recorrer a mano aquí: tres piden una clave
 * de API y el del clima vive en la ficha de un paquete, que necesita el
 * backend.
 */
describe("OpenWeather", () => {
  it("lee una lectura completa", () => {
    const r = OpenWeatherReadingSchema.parse({
      dt: 1733700000,
      main: { temp: 22.5, humidity: 48, pressure: 1014, feels_like: 21.9 },
      weather: [
        { id: 800, main: "Clear", description: "cielo claro", icon: "01d" },
      ],
      wind: { speed: 3.1, deg: 180 },
      name: "Durango",
      sys: { country: "MX" },
    });
    expect(r.main.temp).toBe(22.5);
    expect(r.weather[0]?.description).toBe("cielo claro");
    expect(r.wind?.speed).toBe(3.1);
  });

  it("un `main` ausente no deja la ficha sin pintar", () => {
    // La ficha lee `main.temp` sin preguntar: sin el `.catch()` esto
    // reventaría la pantalla entera, no solo el clima.
    const r = OpenWeatherReadingSchema.parse({ dt: 1, weather: [] });
    expect(r.main).toEqual({ temp: 0, humidity: 0, pressure: 0 });
    expect(r.weather).toEqual([]);
  });

  it("un `weather` que no es lista cuenta como vacío", () => {
    expect(
      OpenWeatherReadingSchema.parse({ dt: 1, weather: "nope" }).weather,
    ).toEqual([]);
  });

  it("conserva los campos que no declara", () => {
    const r = OpenWeatherReadingSchema.parse({ dt: 1, clouds: { all: 20 } });
    expect(r.clouds).toEqual({ all: 20 });
  });

  it("un pronóstico sin `list` da lista vacía, no un fallo", () => {
    expect(OpenWeatherForecastSchema.parse({}).list).toEqual([]);
  });
});

describe("Pexels", () => {
  it("lee las fotos y su `src`", () => {
    const b = PexelsBusquedaSchema.parse({
      total_results: 1,
      photos: [
        {
          id: 12345,
          width: 4000,
          photographer: "Alguien",
          alt: "Playa",
          src: { large2x: "https://x/l2x.jpg", medium: "https://x/m.jpg" },
        },
      ],
    });
    expect(b.photos[0]?.src.large2x).toBe("https://x/l2x.jpg");
  });

  it("una foto sin `src` no rompe: `src` queda vacío", () => {
    const b = PexelsBusquedaSchema.parse({ photos: [{ id: "abc" }] });
    expect(b.photos[0]?.src).toEqual({});
  });

  it("sin `photos` da lista vacía", () => {
    expect(PexelsBusquedaSchema.parse({}).photos).toEqual([]);
  });
});

describe("Cloudinary y Nominatim", () => {
  it("Cloudinary: lee la subida", () => {
    const d = CloudinaryUploadSchema.parse({
      secure_url: "https://res.cloudinary.com/x/a.jpg",
      public_id: "viadca/a",
      format: "jpg",
      bytes: 10240,
    });
    expect(d.public_id).toBe("viadca/a");
  });

  it("Nominatim: `lat` y `lon` llegan como TEXTO, no como número", () => {
    // Es la trampa de esta API: quien lo lea tiene que parsear.
    const i = NominatimItemSchema.parse({
      lat: "24.0277",
      lon: "-104.6532",
      display_name: "Durango, México",
      place_id: 123,
    });
    expect(i.lat).toBe("24.0277");
    expect(typeof i.lat).toBe("string");
  });
});
