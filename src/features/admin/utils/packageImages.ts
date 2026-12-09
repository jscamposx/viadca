import {
  createOrderOnlyPayload,
  isExistingImage,
} from "@/shared/utils/imageUtils";
import type { ImageLikeObject } from "@/shared/utils/imageUtils";
import { devLog } from "@/shared/utils/devLogger";

/**
 * Una imagen del formulario: la forma compartida mas lo que el buscador
 * de fotos le cuelga (`source`, para distinguir Pexels).
 */
export type ImagenDeFormulario = ImageLikeObject & {
  source?: string | null;
};

/** Una imagen tal como la espera el backend en el POST o el PATCH. */
export type ImagenParaBackend = {
  orden: number;
  tipo: string;
  contenido?: string | null;
  mime_type?: string;
  nombre?: string;
  cloudinary_public_id?: string | null;
  cloudinary_url?: string | null;
};

/**
 * Las imágenes del formulario, traducidas a lo que espera el backend.
 *
 * No son hooks: no tocan estado de React, solo transforman la lista. Eran
 * funciones internas de `usePackageForm` y eso las hacía imposibles de
 * probar, que es justo lo que más falta hace aquí: una imagen mal
 * clasificada no da error, se guarda mal y se descubre semanas después.
 *
 * Hay cuatro procedencias y cada una va por su lado:
 *
 * 1. **Google Places** y **Pexels / URL externa** → al backend tal cual,
 *    por su URL. No pasan por Cloudinary.
 * 2. **Ya en Cloudinary** → solo la referencia, nada que volver a subir.
 * 3. **Subida por el usuario** → cuando llega aquí ya se subió (lo hace
 *    `DestinationImageManager`), así que solo se recogen sus metadatos.
 */

/** Saca el public_id de una URL de Cloudinary cuando no vino aparte. */
const publicIdDesdeUrl = (url?: string | null) => {
  const resto = (url || "").split("/upload/")[1];
  if (!resto) return null;
  const sinVersion = resto.replace(/^v\d+\//, "");
  const sinExtension = sinVersion.split(".").slice(0, -1).join(".");
  return sinExtension || null;
};

const nombreDeUrl = (url: string | null | undefined, respaldo: string) =>
  url?.split("/").pop() || respaldo;

const comoImagen = (
  img: ImagenDeFormulario,
  indice: number,
): ImagenParaBackend => {
  const orden = indice + 1;

  if (img.tipo === "google_places_url") {
    return {
      orden,
      tipo: "google_places_url",
      contenido: img.url || img.contenido,
      mime_type: "image/jpeg",
      nombre: img.nombre || `google-places-${orden}.jpg`,
    };
  }

  if (
    img.tipo === "url" ||
    img.source === "pexels" ||
    String(img.id ?? "").includes("pexels")
  ) {
    return {
      orden,
      tipo: "url",
      contenido: img.url,
      mime_type: "image/jpeg",
      nombre: nombreDeUrl(img.url, `pexels-${orden}.jpg`),
    };
  }

  if (img.tipo === "cloudinary" && img.cloudinary_public_id) {
    const url = img.cloudinary_url || img.url;
    return {
      orden,
      tipo: "cloudinary",
      contenido: url,
      cloudinary_public_id: img.cloudinary_public_id,
      cloudinary_url: url,
      mime_type: "image/jpeg",
      nombre: img.file?.name || `imagen-${orden}.jpg`,
    };
  }

  if (img.file || img.isUploaded) {
    const url = img.cloudinary_url || img.url;
    const publicId = img.cloudinary_public_id || publicIdDesdeUrl(url);
    return {
      orden,
      tipo: "cloudinary",
      contenido: url,
      mime_type: img.file?.type || "image/jpeg",
      nombre: img.file?.name || img.nombre || `imagen-usuario-${orden}.jpg`,
      ...(publicId ? { cloudinary_public_id: publicId } : {}),
      ...(url ? { cloudinary_url: url } : {}),
    };
  }

  // Si no encaja en nada, se trata como URL externa antes que perderla.
  return {
    orden,
    tipo: "url",
    contenido: img.url,
    mime_type: "image/jpeg",
    nombre: nombreDeUrl(img.url, `imagen-${orden}.jpg`),
  };
};

/** Todas las imágenes, listas para el POST o el PATCH. */
export const prepararImagenes = (imagenes: ImagenDeFormulario[] = []) =>
  imagenes.map(comoImagen);

/**
 * Solo cambió el orden: se manda la referencia y el número, no la imagen.
 *
 * Si entre medias se coló alguna nueva --porque la detección de "ya
 * existe" falló-- se procesa entera en vez de perderla.
 */
export const prepararReordenamiento = (imagenes: ImagenDeFormulario[] = []) => {
  const soloOrden = createOrderOnlyPayload(imagenes);
  const nuevas = imagenes.filter((img) => !isExistingImage(img));

  if (nuevas.length === 0) return soloOrden;

  devLog.info(
    `Reordenamiento con ${nuevas.length} imagen(es) nueva(s): se procesan enteras`,
  );

  const procesadas = nuevas.map((img) => {
    const orden = imagenes.indexOf(img) + 1;
    if (img.file) {
      return {
        orden,
        tipo: "cloudinary",
        contenido: img.url,
        mime_type: img.file?.type || "image/jpeg",
        nombre: img.file?.name || `imagen-nueva-${orden}.jpg`,
      };
    }
    return {
      orden,
      tipo: "url",
      contenido: img.url,
      mime_type: "image/jpeg",
      nombre: `imagen-nueva-${orden}.jpg`,
    };
  });

  return [...soloOrden, ...procesadas];
};
