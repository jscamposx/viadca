import { describe, expect, it } from "vitest";
import type { ZodType } from "zod";
import {
  BuscarPaqueteSchema,
  MayoristaFormSchema,
  codigoDePaquete,
} from "./schemas";

/** El mensaje de error de un campo, o null si el dato es valido. */
const errorDe = (
  schema: ZodType,
  datos: unknown,
  campo: string,
): string | null => {
  const r = schema.safeParse(datos);
  if (r.success) return null;
  return r.error.issues.find((i) => i.path[0] === campo)?.message ?? null;
};

describe("codigoDePaquete", () => {
  it("deja pasar un codigo suelto", () => {
    expect(codigoDePaquete("WMYv0")).toBe("WMYv0");
    expect(codigoDePaquete("aventura-en-costa-rica")).toBe(
      "aventura-en-costa-rica",
    );
  });

  it("recorta los espacios de alrededor", () => {
    expect(codigoDePaquete("  WMYv0  ")).toBe("WMYv0");
  });

  it("saca el ultimo segmento de la URL del paquete", () => {
    expect(codigoDePaquete("https://www.viadca.app/paquetes/WMYv0")).toBe(
      "WMYv0",
    );
    expect(codigoDePaquete("http://localhost:5173/paquetes/WMYv0")).toBe(
      "WMYv0",
    );
  });

  it("ignora la barra final y la query", () => {
    expect(codigoDePaquete("https://www.viadca.app/paquetes/WMYv0/")).toBe(
      "WMYv0",
    );
    expect(
      codigoDePaquete("https://www.viadca.app/paquetes/WMYv0?ref=wa"),
    ).toBe("WMYv0");
  });

  it("devuelve el texto tal cual si no parsea como URL", () => {
    // Un codigo con dos puntos no es una URL valida, y antes se usaba igual.
    expect(codigoDePaquete("https://")).toBe("https://");
  });

  it("no toca un texto que solo parece una ruta", () => {
    // Sin esquema no entra por la rama de URL.
    expect(codigoDePaquete("/paquetes/WMYv0")).toBe("/paquetes/WMYv0");
  });

  it("el esquema aplica la extraccion", () => {
    const r = BuscarPaqueteSchema.safeParse({
      codigo: " https://www.viadca.app/paquetes/WMYv0 ",
    });
    expect(r.success).toBe(true);
    if (r.success) expect(r.data.codigo).toBe("WMYv0");
  });

  it("el esquema rechaza lo que queda vacio al recortar", () => {
    expect(errorDe(BuscarPaqueteSchema, { codigo: "   " }, "codigo")).toBe(
      "Escribe un código o pega la URL del paquete",
    );
  });
});

describe("MayoristaFormSchema", () => {
  const valido = { nombre: "Agencia Central", tipo_producto: "Paquete" };

  it("acepta un mayorista completo", () => {
    expect(MayoristaFormSchema.safeParse(valido).success).toBe(true);
  });

  it("exige nombre, y con al menos dos caracteres", () => {
    expect(
      errorDe(MayoristaFormSchema, { ...valido, nombre: "" }, "nombre"),
    ).toBe("El nombre es obligatorio");
    // Un solo espacio se recorta a vacio, asi que es el mensaje de obligatorio.
    expect(
      errorDe(MayoristaFormSchema, { ...valido, nombre: " " }, "nombre"),
    ).toBe("El nombre es obligatorio");
    expect(
      errorDe(MayoristaFormSchema, { ...valido, nombre: "A" }, "nombre"),
    ).toBe("El nombre debe tener al menos 2 caracteres");
  });

  it("exige tipo de producto", () => {
    expect(
      errorDe(
        MayoristaFormSchema,
        { ...valido, tipo_producto: "" },
        "tipo_producto",
      ),
    ).toBe("El tipo de producto es obligatorio");
  });

  it("acepta un tipo que ya no esta en la lista de opciones", () => {
    // Un registro viejo tiene que poder abrirse y guardarse sin cambiarlo.
    expect(
      MayoristaFormSchema.safeParse({ ...valido, tipo_producto: "Tren" })
        .success,
    ).toBe(true);
  });

  it("recorta el nombre antes de mandarlo", () => {
    const r = MayoristaFormSchema.safeParse({
      ...valido,
      nombre: "  Agencia Central  ",
    });
    expect(r.success).toBe(true);
    if (r.success) expect(r.data.nombre).toBe("Agencia Central");
  });
});
