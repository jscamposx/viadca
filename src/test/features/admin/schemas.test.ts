import { describe, expect, it } from "vite-plus/test";
import type { ZodType } from "zod";
import {
  BuscarPaqueteSchema,
  MayoristaFormSchema,
  PaqueteFormSchema,
  codigoDePaquete,
} from "@/features/admin/schemas";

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

  it("acepta los dos hosts, apex y www", () => {
    // El sitio publica ahora en el apex, pero `www` sigue vivo (redirige),
    // y hay enlaces compartidos con ese host. Un administrador que pegue
    // uno viejo tiene que seguir obteniendo el codigo.
    expect(codigoDePaquete("https://viadca.app/paquetes/WMYv0")).toBe("WMYv0");
    expect(codigoDePaquete("https://www.viadca.app/paquetes/WMYv0")).toBe(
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

describe("PaqueteFormSchema", () => {
  const VALIDO = {
    titulo: "Cancún todo incluido",
    origen: "Durango, México",
    origen_lat: 24.0277,
    origen_lng: -104.6532,
    fecha_inicio: "2027-01-10",
    fecha_fin: "2027-01-17",
    precio_total: "15999",
    personas: "",
    destino_lat: 21.16,
    destino_lng: -86.85,
  };

  const mensajes = (datos: unknown) => {
    const r = PaqueteFormSchema.safeParse(datos);
    return r.success ? [] : r.error.issues.map((i) => i.message);
  };

  it("acepta un paquete completo", () => {
    expect(PaqueteFormSchema.safeParse(VALIDO).success).toBe(true);
  });

  it("personas vacío es válido: es opcional", () => {
    expect(
      PaqueteFormSchema.safeParse({ ...VALIDO, personas: "" }).success,
    ).toBe(true);
    expect(
      PaqueteFormSchema.safeParse({ ...VALIDO, personas: null }).success,
    ).toBe(true);
  });

  it("un precio vacío da UN mensaje, no los tres de la cadena", () => {
    expect(mensajes({ ...VALIDO, precio_total: "" })).toEqual([
      "El precio total es obligatorio",
    ]);
  });

  it("un precio de 0 es el de 'positivo', no el de 'obligatorio'", () => {
    expect(mensajes({ ...VALIDO, precio_total: "0" })).toEqual([
      "El precio total debe ser un número positivo",
    ]);
  });

  it("personas en 0 da un mensaje y en 1000 el otro, nunca los dos", () => {
    expect(mensajes({ ...VALIDO, personas: "0" })).toEqual([
      "El número de personas debe ser un entero positivo",
    ]);
    expect(mensajes({ ...VALIDO, personas: "1000" })).toEqual([
      "El número de personas no puede exceder 999",
    ]);
  });

  it("exige elegir origen y destino en el mapa", () => {
    expect(
      mensajes({ ...VALIDO, origen_lat: null, destino_lng: null }),
    ).toEqual([
      "Selecciona el origen en el mapa",
      "Selecciona el destino en el mapa",
    ]);
  });

  it("una fecha mal formada no pasa por válida", () => {
    expect(mensajes({ ...VALIDO, fecha_inicio: "10/01/2027" })).toEqual([
      "La fecha de inicio no tiene un formato válido (YYYY-MM-DD)",
    ]);
  });

  it("el título tiene tope de 200 caracteres", () => {
    expect(mensajes({ ...VALIDO, titulo: "a".repeat(201) })).toEqual([
      "El título no debe exceder 200 caracteres",
    ]);
  });

  it("una clave ausente da el mensaje propio, no el de Zod", () => {
    // Con `z.string()` o una union, un `undefined` falla en el tipo antes
    // de llegar a la comprobacion y el administrador veia
    // "Invalid input: expected string".
    expect(mensajes({})).toEqual([
      "El título no puede estar vacío",
      "El origen no puede estar vacío",
      "Selecciona el origen en el mapa",
      "Selecciona el origen en el mapa",
      "La fecha de inicio es obligatoria",
      "La fecha de fin es obligatoria",
      "El precio total es obligatorio",
      "Selecciona el destino en el mapa",
      "Selecciona el destino en el mapa",
    ]);
  });

  it("los mensajes salen en el orden en que se enseñan", () => {
    expect(
      mensajes({ titulo: "", origen: "", precio_total: "" }).slice(0, 3),
    ).toEqual([
      "El título no puede estar vacío",
      "El origen no puede estar vacío",
      "Selecciona el origen en el mapa",
    ]);
  });
});
