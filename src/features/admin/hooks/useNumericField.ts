import type { ChangeEvent } from "react";
import { useController } from "react-hook-form";
import type {
  DatosDeFormularioDePaquete,
  NumeroDeFormulario,
} from "@/features/admin/packageFormTypes";

/**
 * Un campo numérico de `PricingForm`: se enseña formateado y se guarda
 * crudo.
 *
 * Los precios se teclean con separador de miles ("4,800") pero el
 * backend quiere "4800", así que el input no puede ser un `register`
 * pelado: hay que traducir en los dos sentidos. Eso es un
 * `useController`, y estaba copiado cinco veces en el componente entre
 * `formatNumber` y `handleNumericChange`.
 *
 * Un carácter que no es número no se guarda **ni se enseña**: el input
 * es controlado, así que al no emitir el cambio React repinta el valor
 * anterior y la tecla se descarta. Es el comportamiento que ya tenía.
 */

/** Traduce entre lo que se enseña y lo que se guarda, en los dos sentidos. */
type FormatoNumerico = {
  mostrar: (valor: NumeroDeFormulario | undefined) => string;
  /** `undefined` significa "no emitas el cambio": la tecla se descarta. */
  leer: (texto: string) => string | undefined;
};

const MILES: FormatoNumerico = {
  mostrar: (valor) => {
    if (valor === "" || valor === null || valor === undefined) return "";
    const numero = Number.parseFloat(String(valor).replace(/,/g, ""));
    return Number.isNaN(numero) ? "" : numero.toLocaleString("es-MX");
  },
  leer: (texto) => {
    const crudo = texto.replace(/,/g, "");
    // `Number("")` es 0, así que el vacío entra por aquí y se guarda.
    return crudo === "" || !Number.isNaN(Number(crudo)) ? crudo : undefined;
  },
};

/** El número de personas: solo dígitos, sin ceros delante, hasta 999. */
const PERSONAS: FormatoNumerico = {
  mostrar: (valor) =>
    valor === "" || valor === null || valor === undefined ? "" : String(valor),
  leer: (texto) => {
    const digitos = texto.replace(/[^0-9]/g, "");
    if (digitos === "") return "";
    const sinCeros = digitos.replace(/^0+/, "");
    return sinCeros === "" ? "" : sinCeros.slice(0, 3);
  },
};

const FORMATOS = { miles: MILES, personas: PERSONAS };

/** Los dos formatos que hay. */
export type ClaveDeFormato = keyof typeof FORMATOS;

/**
 * Las claves del formulario cuyo valor es **exactamente** un
 * `NumeroDeFormulario`.
 *
 * Se pide coincidencia en los dos sentidos a propósito: con un
 * `extends NumeroDeFormulario` a secas entrarían también los campos de
 * texto, porque `string | null` sí es asignable a `number | string | null`.
 * Antes `name` era un `string` cualquiera y nada impedía
 * `useNumericField("titulo")`.
 */
type ClaveNumerica = {
  [
    K in keyof DatosDeFormularioDePaquete
  ]: NumeroDeFormulario extends DatosDeFormularioDePaquete[K]
    ? DatosDeFormularioDePaquete[K] extends NumeroDeFormulario
      ? K
      : never
    : never;
}[keyof DatosDeFormularioDePaquete];

/**
 * `input` se extiende sobre el `<input>`; `value` es el valor crudo, para
 * los cálculos; `tocado` dice si el administrador ya pasó por el campo;
 * `error` es el error de Zod.
 *
 * El `useController` va parametrizado con el tipo del formulario. Sin el
 * genérico cae en `FieldValues` y `field.value` es `any`, que era el
 * origen de los nueve avisos `no-unsafe-*` de `PricingForm`: ese `any`
 * entraba directo a `parseFloat`.
 */
export const useNumericField = (
  name: ClaveNumerica,
  formato: ClaveDeFormato = "miles",
  onValueChange?: (valor: string) => void,
) => {
  const { mostrar, leer } = FORMATOS[formato];
  const { field, fieldState } = useController<
    DatosDeFormularioDePaquete,
    ClaveNumerica
  >({ name });

  return {
    input: {
      name: field.name,
      ref: field.ref,
      value: mostrar(field.value),
      onBlur: field.onBlur,
      onChange: (evento: ChangeEvent<HTMLInputElement>) => {
        const valor = leer(evento.target.value);
        if (valor !== undefined) {
          field.onChange(valor);
          onValueChange?.(valor);
        }
      },
    },
    value: field.value,
    tocado: fieldState.isTouched,
    error: fieldState.error,
  };
};
