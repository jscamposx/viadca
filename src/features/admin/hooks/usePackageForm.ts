import { useCallback, useEffect, useRef } from "react";
import { useForm, useWatch } from "react-hook-form";
import type { Resolver } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { PaqueteFormSchema } from "@/features/admin/schemas";
import {
  FORMULARIO_VACIO,
  paqueteAFormulario,
  paqueteOriginalParaPatch,
} from "@/features/admin/utils/packageFormMapper";
import { useHotelImages } from "./useHotelImages";
import { usePackageDestinations } from "./usePackageDestinations";
import { usePackageSubmit } from "./usePackageSubmit";
import type { DatosDeFormularioDePaquete } from "@/features/admin/packageFormTypes";
import type { HotelDePaquete, PaqueteDetallado } from "@/features/package";
import type { ImagenDeFormulario } from "@/features/admin/utils/packageImages";

/** El error que lanza el envío, con un mensaje por campo. */
type ErrorDeValidacion = Error & {
  validationMap?: Record<string, string>;
};

/**
 * El formulario de paquete, de alta y de edición.
 *
 * Era un hook de 1.775 líneas con los ~40 campos en un `useState`. Ahora
 * los campos viven en React Hook Form y el hook solo junta las piezas:
 *
 * - `usePackageDestinations` — el mapa, el buscador y los destinos.
 * - `useHotelImages` — las fotos del hotel, con su progreso.
 * - `usePackageSubmit` — validar y mandar POST o PATCH.
 *
 * Lo puro vive en `utils/`: `packageFormMapper` (backend → formulario),
 * `packagePayload` (formulario → backend) y `packageImages`.
 *
 * **`form` es la pieza nueva**: los subformularios lo reciben por
 * `FormProvider` y registran sus campos, así que un campo inválido se
 * marca al salir de él y no solo al intentar guardar. `formData` sigue
 * siendo el objeto entero porque las tres piezas de arriba —y el mapa, y
 * la vista previa del PATCH— leen el formulario completo, no un campo.
 *
 * `handleFormChange` ya no existe: era el puente `{target:{name,value}}`
 * que usaban los cinco subformularios antes de registrar sus campos.
 */
export const usePackageForm = (
  initialPackageData: PaqueteDetallado | null = null,
) => {
  const form = useForm<DatosDeFormularioDePaquete>({
    defaultValues: FORMULARIO_VACIO,
    // `PaqueteFormSchema` es un `z.looseObject({})` que se comprueba entero
    // en un `superRefine` —la razon esta en CLAUDE.md—, asi que su tipo
    // inferido es el indice laxo y no la forma del formulario. Lo que valida
    // es lo mismo; lo unico que no cuadra es el tipo.
    resolver: zodResolver(
      PaqueteFormSchema,
    ) as unknown as Resolver<DatosDeFormularioDePaquete>,
    // Al salir del campo, no a cada tecla: validar mientras se escribe
    // enseña "El título no puede estar vacío" en la primera letra que se
    // borra.
    mode: "onTouched",
  });
  const { clearErrors, control, getValues, reset, setError, setValue } = form;

  // El formulario entero. Es lo que leen el mapa, el payload y la vista
  // previa del PATCH, ninguno de los cuales mira un campo suelto.
  const formData = useWatch({ control }) as DatosDeFormularioDePaquete;

  // La copia contra la que se compara al armar el PATCH. En un ref y no
  // en estado: cambia al guardar, y redibujar por eso no sirve de nada.
  const originalDataRef = useRef<PaqueteDetallado | null>(null);

  useEffect(() => {
    if (!initialPackageData) return;
    reset(paqueteAFormulario(initialPackageData));
    originalDataRef.current = paqueteOriginalParaPatch(initialPackageData);
  }, [initialPackageData, reset]);

  /**
   * Escribir varios campos de una vez, como un `setState`.
   *
   * Lo usan el mapa y los destinos, que cambian cuatro o cinco claves en
   * el mismo clic. Va campo por campo con `setValue` en vez de `reset`
   * para no tocar los errores ni lo que el administrador ya visitó: un
   * clic en el mapa no debe borrar el aviso del título.
   */
  const setFormData = useCallback(
    (
      actualizacion:
        | Partial<DatosDeFormularioDePaquete>
        | ((
            previo: DatosDeFormularioDePaquete,
          ) => Partial<DatosDeFormularioDePaquete>),
    ) => {
      const previo = getValues();
      const siguiente =
        typeof actualizacion === "function"
          ? actualizacion(previo)
          : actualizacion;

      for (const clave of Object.keys(
        siguiente,
      ) as (keyof DatosDeFormularioDePaquete)[]) {
        if (siguiente[clave] !== previo[clave]) {
          setValue(
            clave,
            siguiente[clave] as DatosDeFormularioDePaquete[typeof clave],
          );
        }
      }
    },
    [getValues, setValue],
  );

  const { procesarHotel, progreso: hotelImagesProgress } = useHotelImages();

  const destinos = usePackageDestinations({ formData, setFormData });

  const { handleSubmit: enviar, currentPatchPayload } = usePackageSubmit({
    formData,
    initialPackageData,
    originalDataRef,
    procesarHotel,
  });

  /**
   * Guardar, marcando los campos que fallaron.
   *
   * La validación de envío vive en `usePackageSubmit` porque es la que
   * distingue alta de edición y la que mira las imágenes a medio subir.
   * Lo que se agrega aquí es pintar cada input con el mismo mensaje que
   * sale en el banner: `validationMap` ya viene deduplicado y con las
   * coordenadas remapeadas al campo visible, así que es la única fuente.
   *
   * En edición `usePackageSubmit` avisa y no lanza —a propósito: así se
   * comportaba antes de descomponerse—, así que ahí no hay nada que
   * marcar.
   */
  const handleSubmit = useCallback(
    async (...args: Parameters<typeof enviar>) => {
      clearErrors();
      try {
        return await enviar(...args);
      } catch (error) {
        const mapa = (error as ErrorDeValidacion)?.validationMap ?? {};
        for (const [campo, mensaje] of Object.entries(mapa)) {
          setError(campo as keyof DatosDeFormularioDePaquete, {
            type: "zod",
            message: mensaje,
          });
        }
        throw error;
      }
    },
    [clearErrors, enviar, setError],
  );

  const handleImagesChange = useCallback(
    (imagenes: ImagenDeFormulario[]) => setValue("imagenes", imagenes),
    [setValue],
  );

  const handleHotelSelected = useCallback(
    (hotel: HotelDePaquete | null) => setValue("hotel", hotel),
    [setValue],
  );

  return {
    form,
    formData,
    setFormData,
    ...destinos,
    handleHotelSelected,
    handleImagesChange,
    handleSubmit,
    currentPatchPayload,
    hotelImagesProgress,
  };
};
