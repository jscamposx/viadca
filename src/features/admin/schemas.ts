import { z } from "zod";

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
