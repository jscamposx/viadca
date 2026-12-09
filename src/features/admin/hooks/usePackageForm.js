import { useCallback, useEffect, useRef, useState } from "react";
import {
  FORMULARIO_VACIO,
  paqueteAFormulario,
  paqueteOriginalParaPatch,
} from "@/features/admin/utils/packageFormMapper";
import { useHotelImages } from "./useHotelImages";
import { usePackageDestinations } from "./usePackageDestinations";
import { usePackageSubmit } from "./usePackageSubmit";

/**
 * El formulario de paquete, de alta y de edición.
 *
 * Era un hook de 1.775 líneas. Ahora solo hace tres cosas: guarda los
 * ~40 campos, los rellena desde el paquete que se edita, y junta las
 * piezas que hacen el trabajo de verdad:
 *
 * - `usePackageDestinations` — el mapa, el buscador y los destinos.
 * - `useHotelImages` — las fotos del hotel, con su progreso.
 * - `usePackageSubmit` — validar y mandar POST o PATCH.
 *
 * Lo pure vive en `utils/`: `packageFormMapper` (backend → formulario),
 * `packagePayload` (formulario → backend) y `packageImages`.
 *
 * **La forma que devuelve es la misma de antes**, a propósito: su único
 * consumidor es `NewPackagePage`, y cambiar el contrato a la vez que las
 * tripas haría imposible saber qué rompió qué.
 */

/** El número de personas: solo dígitos, sin ceros delante, hasta 999. */
const limpiarPersonas = (valor) => {
  if (valor === "" || valor === null || valor === undefined) return "";
  const soloDigitos = String(valor).replace(/[^0-9]/g, "");
  if (soloDigitos === "") return "";
  const sinCeros = soloDigitos.replace(/^0+/, "");
  return sinCeros === "" ? "" : sinCeros.slice(0, 3);
};

export const usePackageForm = (initialPackageData = null) => {
  const [formData, setFormData] = useState(FORMULARIO_VACIO);
  // La copia contra la que se compara al armar el PATCH. En un ref y no
  // en estado: cambia al guardar, y redibujar por eso no sirve de nada.
  const originalDataRef = useRef(null);

  useEffect(() => {
    if (!initialPackageData) return;
    setFormData(paqueteAFormulario(initialPackageData));
    originalDataRef.current = paqueteOriginalParaPatch(initialPackageData);
  }, [initialPackageData]);

  const { procesarHotel, progreso: hotelImagesProgress } = useHotelImages();

  const destinos = usePackageDestinations({ formData, setFormData });

  const { handleSubmit, currentPatchPayload } = usePackageSubmit({
    formData,
    initialPackageData,
    originalDataRef,
    procesarHotel,
  });

  const handleFormChange = useCallback((e) => {
    const { name, value } = e.target;

    // `MayoristasForm` manda los objetos completos; el backend quiere ids.
    if (name === "mayoristas") {
      setFormData((prev) => ({
        ...prev,
        mayoristas: value,
        mayoristasIds: Array.isArray(value) ? value.map((m) => m.id) : [],
      }));
      return;
    }

    if (name === "personas") {
      setFormData((prev) => ({ ...prev, personas: limpiarPersonas(value) }));
      return;
    }

    setFormData((prev) => ({ ...prev, [name]: value }));
  }, []);

  const handleImagesChange = useCallback((imagenes) => {
    setFormData((prev) => ({ ...prev, imagenes }));
  }, []);

  const handleHotelSelected = useCallback((hotel) => {
    setFormData((prev) => ({ ...prev, hotel }));
  }, []);

  return {
    formData,
    setFormData,
    ...destinos,
    handleFormChange,
    handleHotelSelected,
    handleImagesChange,
    handleSubmit,
    currentPatchPayload,
    hotelImagesProgress,
  };
};
