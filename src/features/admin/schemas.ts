import { z } from "zod";
import { aTexto } from "@/shared/utils/aTexto";
import { isValidISODate } from "@/shared/utils/dateHelpers";

/**
 * Esquemas de los formularios del panel.
 *
 * Los mensajes son los que ya mostraba la validación hecha a mano. El
 * nombre de los campos es el del cable (`tipo_producto`), no una versión
 * traducida: ver la excepción 7.6 de CLAUDE.md.
 */

export const MayoristaFormSchema = z.object({
  nombre: z
    .string()
    .trim()
    .min(1, "El nombre es obligatorio")
    .min(2, "El nombre debe tener al menos 2 caracteres"),
  // Se valida que haya algo, no que esté en la lista de opciones: si el
  // backend guardó un tipo que ya no ofrecemos, el formulario tiene que
  // poder abrir ese registro y guardarlo sin obligar a cambiarlo.
  tipo_producto: z.string().min(1, "El tipo de producto es obligatorio"),
});

export type MayoristaFormInput = z.infer<typeof MayoristaFormSchema>;

/**
 * El código de un paquete a partir de lo que pegue el administrador.
 *
 * Acepta el código suelto (`WMYv0`) o la URL completa del paquete
 * (`https://www.viadca.app/paquetes/WMYv0`), que es lo que se copia del
 * navegador. Vive aquí, y no dentro del submit, para poder probarla: es
 * la parte del panel de búsqueda donde un fallo es silencioso.
 */
export const codigoDePaquete = (entrada: string): string => {
  const limpio = entrada.trim();
  if (!/^https?:\/\//i.test(limpio)) return limpio;
  try {
    const partes = new URL(limpio).pathname.split("/").filter(Boolean);
    return partes[partes.length - 1] || limpio;
  } catch {
    // Si no parsea como URL se usa tal cual, que es lo que hacía antes.
    return limpio;
  }
};

export const BuscarPaqueteSchema = z.object({
  codigo: z
    .string()
    .transform(codigoDePaquete)
    .refine((v) => v.length > 0, "Escribe un código o pega la URL del paquete"),
});

export type BuscarPaqueteInput = z.infer<typeof BuscarPaqueteSchema>;

/**
 * El formulario de paquete, en creación.
 *
 * Reemplaza 130 líneas de `if` encadenados que iban llenando a la vez un
 * array de mensajes y un mapa campo→mensaje. Los textos son los mismos,
 * para no cambiar lo que el administrador ya conoce.
 *
 *
 * **Solo se aplica al crear.** Un PATCH es parcial por definición: exigir
 * los nueve campos obligatorios para cambiar el título bloquearía la
 * edición de cualquier paquete viejo al que le falte alguno.
 */

/**
 * Un `superRefine` sobre el objeto entero, no un tipo Zod por campo.
 *
 * Suena raro para un esquema, y es deliberado: lo que valida no es un
 * tipo, es la bolsa de valores de un formulario. Vienen de `<input>`,
 * así que un campo puede ser una cadena, un número, `null` o estar
 * ausente, y las tres cosas significan "vacío".
 *
 * Con un tipo Zod por campo (`z.string()`, una unión, incluso
 * `z.unknown()`) una clave ausente falla **antes** de llegar a la
 * comprobación y el administrador lee "Invalid input: expected
 * nonoptional" en lugar de "La fecha de inicio es obligatoria". Y los
 * `.refine()` encadenados corren todos, así que un precio vacío sacaría
 * tres mensajes donde la validación a mano sacaba uno.
 *
 * Así el esquema es total y el orden de los mensajes es el de la lista
 * que se enseña: cualquier objeto de entrada produce exactamente lo que
 * producían las 130 líneas de `if` que había antes.
 */

type Fallar = (mensaje: string) => void;
type Comprobacion = (valor: unknown, fallar: Fallar) => void;

const vacio = (v: unknown) =>
  v === null || v === undefined || aTexto(v).trim() === "";

const texto =
  (vacioMsg: string, tope: number, topeMsg: string): Comprobacion =>
  (v, fallar) => {
    if (vacio(v)) fallar(vacioMsg);
    else if (String(v).trim().length > tope) fallar(topeMsg);
  };

const coordenada =
  (mensaje: string): Comprobacion =>
  (v, fallar) => {
    if (vacio(v) || !Number.isFinite(Number(v))) fallar(mensaje);
  };

const fecha =
  (vacioMsg: string, formatoMsg: string): Comprobacion =>
  (v, fallar) => {
    if (vacio(v)) fallar(vacioMsg);
    else if (!isValidISODate(String(v))) fallar(formatoMsg);
  };

const precio: Comprobacion = (v, fallar) => {
  if (v === null || v === undefined || v === "") {
    fallar("El precio total es obligatorio");
  } else if (!Number.isFinite(Number.parseFloat(aTexto(v)))) {
    fallar("El precio total debe ser un número");
  } else if (!(Number.parseFloat(aTexto(v)) > 0)) {
    fallar("El precio total debe ser un número positivo");
  }
};

/** Opcional: vacío es válido. Si hay algo, entero positivo hasta 999. */
const personas: Comprobacion = (v, fallar) => {
  if (vacio(v)) return;
  const n = Number.parseInt(String(v), 10);
  if (Number.isNaN(n) || n <= 0) {
    fallar("El número de personas debe ser un entero positivo");
  } else if (n > 999) {
    fallar("El número de personas no puede exceder 999");
  }
};

const esquemaDeFormulario = (campos: Array<[string, Comprobacion]>) =>
  z.looseObject({}).superRefine((datos, ctx) => {
    const bolsa = datos as Record<string, unknown>;
    for (const [campo, comprobar] of campos) {
      comprobar(bolsa[campo], (message) =>
        ctx.addIssue({ code: "custom", message, path: [campo] }),
      );
    }
  });

export const PaqueteFormSchema = esquemaDeFormulario([
  [
    "titulo",
    texto(
      "El título no puede estar vacío",
      200,
      "El título no debe exceder 200 caracteres",
    ),
  ],
  [
    "origen",
    texto(
      "El origen no puede estar vacío",
      100,
      "El origen no debe exceder 100 caracteres",
    ),
  ],
  ["origen_lat", coordenada("Selecciona el origen en el mapa")],
  ["origen_lng", coordenada("Selecciona el origen en el mapa")],
  [
    "fecha_inicio",
    fecha(
      "La fecha de inicio es obligatoria",
      "La fecha de inicio no tiene un formato válido (YYYY-MM-DD)",
    ),
  ],
  [
    "fecha_fin",
    fecha(
      "La fecha de fin es obligatoria",
      "La fecha de fin no tiene un formato válido (YYYY-MM-DD)",
    ),
  ],
  ["precio_total", precio],
  ["personas", personas],
  ["destino_lat", coordenada("Selecciona el destino en el mapa")],
  ["destino_lng", coordenada("Selecciona el destino en el mapa")],
]);

/**
 * En edición solo se exige lo que el mapa necesita para dibujarse. El
 * resto lo decide el PATCH: lo que no cambió, no se manda.
 */
const AMBOS_EN_EL_MAPA =
  "Por favor, selecciona tanto el origen como el destino en el mapa.";

export const PaqueteEdicionSchema = esquemaDeFormulario([
  ["origen_lat", coordenada(AMBOS_EN_EL_MAPA)],
  ["destino_lat", coordenada(AMBOS_EN_EL_MAPA)],
]);
