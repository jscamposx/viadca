import { describe, expect, it, vi } from "vitest";
import {
  desempaquetarLista,
  desempaquetarPaginado,
  mensajeDeError,
  parseResponse,
} from "./parseResponse";
import {
  ColaEstadoSchema,
  ContactoSchema,
  MayoristaSchema,
  PaqueteSchema,
  UsuarioSchema,
} from "./schemas";

describe("parseResponse y esquemas Zod", () => {
  it("valida un paquete real de producción conservando campos adicionales", () => {
    const crudo = {
      id: "pkg-uuid-1",
      codigoUrl: "cancun-todo-incluido-2026",
      titulo: "Cancún Todo Incluido",
      activo: true,
      esPublico: true,
      moneda: "MXN",
      // Postgres numeric llega a menudo como cadena
      precio_total: "18999.00",
      duracion_dias: 5,
      destinos: [{ ciudad: "Cancún", estado: "Quintana Roo", pais: "México" }],
      campoNuevoDelBackend: "no debe perderse",
    };

    const validado = parseResponse("paquete", PaqueteSchema, crudo);
    expect(validado).toEqual(crudo);
    expect(validado.campoNuevoDelBackend).toBe("no debe perderse");
  });

  it("no rompe la página si el esquema falla: avisa y devuelve el dato crudo", () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    const desviado = { id: "m-1", nombre: 12345 }; // nombre debería ser string

    const resultado = parseResponse("mayorista", MayoristaSchema, desviado);
    expect(resultado).toBe(desviado);
    expect(warn).toHaveBeenCalledOnce();

    warn.mockRestore();
  });

  it("aplica valores por defecto en ContactoSchema cuando faltan claves", () => {
    const parcial = { email: "ventas@viadca.app", telefono: "" };
    const resultado = parseResponse("contacto", ContactoSchema, parcial);
    expect(resultado.email).toBe("ventas@viadca.app");
    expect(resultado.telefono).toBe("999 242 3321");
  });

  it("acepta usuarios y estado de cola reales", () => {
    const usuario = {
      id: 42,
      usuario: "ana_viajera",
      correo: "ana@example.com",
      rol: "usuario",
      email_verificado: true,
    };
    const cola = {
      queueLength: 0,
      processing: 1,
      maxConcurrency: 4,
      estimatedWaitMs: 250,
      pendingSample: [],
      recentEvents: [{ id: "ev-1", type: "completed" }],
    };

    expect(parseResponse("usuario", UsuarioSchema, usuario)).toEqual(usuario);
    expect(parseResponse("cola", ColaEstadoSchema, cola)).toEqual(cola);
  });
});

describe("desempaquetarLista y desempaquetarPaginado", () => {
  it("extrae el array de cualquiera de los envoltorios del backend", () => {
    const filas = [{ id: 1 }, { id: 2 }];
    expect(desempaquetarLista(filas)).toEqual(filas);
    expect(desempaquetarLista({ data: filas })).toEqual(filas);
    expect(desempaquetarLista({ data: { data: filas } })).toEqual(filas);
    expect(desempaquetarLista({ mayoristas: filas })).toEqual(filas);
    expect(desempaquetarLista({ usuarios: filas })).toEqual(filas);
    expect(desempaquetarLista(null)).toEqual([]);
  });

  it("conserva pagination tanto en AxiosResponse como en response.data ya pelado", () => {
    const filas = [{ id: "u1" }, { id: "u2" }];
    // Caso 1: AxiosResponse completo (packagesService / mayoristasService)
    const axiosRes = {
      status: 200,
      data: { data: filas, pagination: { totalPages: 4, totalItems: 38 } },
    };
    expect(desempaquetarPaginado(axiosRes, 10)).toEqual({
      data: filas,
      totalPages: 4,
      totalItems: 38,
    });

    // Caso 2: cuerpo ya desempaquetado (authService.getAllUsers devuelve response.data)
    const yaPelado = {
      data: filas,
      pagination: { totalPages: 3, totalItems: 25 },
    };
    expect(desempaquetarPaginado(yaPelado, 10)).toEqual({
      data: filas,
      totalPages: 3,
      totalItems: 25,
    });
  });

  it("calcula totalPages a partir de totalItems y limit cuando falta", () => {
    const respuesta = {
      data: [{ id: 1 }],
      pagination: { totalItems: 13 },
    };
    expect(desempaquetarPaginado(respuesta, 6)).toEqual({
      data: [{ id: 1 }],
      totalPages: 3,
      totalItems: 13,
    });
  });
});

describe("mensajeDeError", () => {
  it("devuelve siempre string o null para poder pintarse en JSX sin romper React", () => {
    expect(mensajeDeError(null)).toBeNull();
    expect(mensajeDeError("Fallo directo")).toBe("Fallo directo");
    expect(
      mensajeDeError({ response: { data: { message: "No autorizado" } } }),
    ).toBe("No autorizado");
    expect(mensajeDeError(new Error("Network Error"))).toBe("Network Error");
    expect(mensajeDeError({}, "Por defecto")).toBe("Por defecto");
  });
});
