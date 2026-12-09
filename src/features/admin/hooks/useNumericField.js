import { useController } from "react-hook-form";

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

const MILES = {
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
const PERSONAS = {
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

/**
 * @param {string} name     el campo del formulario
 * @param {"miles"|"personas"} formato
 * @returns {{ input: object, value: unknown, tocado: boolean,
 *   error: object|undefined }} `input` se extiende sobre el `<input>`;
 *   `value` es el valor crudo, para los cálculos; `tocado` dice si el
 *   administrador ya pasó por el campo; `error` es el error de Zod.
 */
export const useNumericField = (name, formato = "miles") => {
  const { mostrar, leer } = FORMATOS[formato];
  const { field, fieldState } = useController({ name });

  return {
    input: {
      name: field.name,
      ref: field.ref,
      value: mostrar(field.value),
      onBlur: field.onBlur,
      onChange: (evento) => {
        const valor = leer(evento.target.value);
        if (valor !== undefined) field.onChange(valor);
      },
    },
    value: field.value,
    tocado: fieldState.isTouched,
    error: fieldState.error,
  };
};
