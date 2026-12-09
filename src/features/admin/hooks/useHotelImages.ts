import { useCallback, useRef, useState } from "react";
import cloudinaryDefault, {
  cloudinaryService as cloudinaryNamed,
} from "@/shared/services/cloudinaryService";
import { devLog } from "@/shared/utils/devLogger";
import type { HotelDePaquete } from "@/features/package";
import type {
  ImagenDeFormulario,
  ImagenParaBackend,
} from "@/features/admin/utils/packageImages";

/** Lo que enseña la barra mientras se suben las fotos del hotel. */
export type ProgresoDeHotel = {
  total: number;
  processed: number;
  dropped: number;
  errors: number;
  inProgress: boolean;
  lastMessage: string | null;
};

/** El hotel del formulario: trae `images` en vez de `imagenes` si viene de Google. */
type HotelDeFormulario = HotelDePaquete & {
  place_id?: string | null;
  images?: ImagenDeFormulario[] | null;
};

/** La referencia de Cloudinary de una imagen ya subida. */
type ReferenciaCloudinary = {
  cloudinary_public_id?: string | null;
  cloudinary_url?: string | null;
};

/**
 * Las imágenes del hotel, normalizadas a Cloudinary antes de guardar.
 *
 * Es el trozo más lento del formulario y el único con barra de progreso,
 * porque puede descargar hasta diez fotos de un sitio ajeno y volver a
 * subirlas una a una. De ahí las dos cosas que lo hacen soportable:
 *
 * - **Caché por imagen** (`file:nombre:tamaño:fecha`, `url:...`,
 *   `google:...`): guardar dos veces seguidas no vuelve a subir nada.
 *   Vive en un ref, así que muere con el formulario, que es lo que se
 *   quiere: no es caché de servidor.
 * - **Las fotos de Google Places de un hotel de Google se mandan por su
 *   URL**, sin tocarlas. Son las únicas que el backend sabe resolver
 *   solo, y bajarlas para volver a subirlas sería trabajo tirado.
 *
 * Lo que no se puede subir **se descarta** en vez de hacer fallar el
 * guardado entero: perder una foto de hotel es mejor que perder el
 * paquete.
 */

const MAXIMO_IMAGENES = 10;
const REINTENTOS_DESCARGA = 2;
const ESPERA_REINTENTO = 350;
/** Una cadena más larga que esto es un dataURL que debió subirse. */
const LARGO_SOSPECHOSO = 2000;

const PROGRESO_INICIAL: ProgresoDeHotel = {
  total: 0,
  processed: 0,
  dropped: 0,
  errors: 0,
  inProgress: false,
  lastMessage: null,
};

const esperar = (ms: number) => new Promise((r) => setTimeout(r, ms));

/** Un dataURL a `File`, para poder subirlo. Devuelve null si no se puede. */
const dataUrlAFile = (contenido: string, nombre?: string | null) => {
  try {
    const coma = contenido.indexOf(",");
    const meta = contenido.substring(0, coma);
    const mime = /data:(.*?);base64/.exec(meta)?.[1] || "image/jpeg";
    const binario = atob(contenido.substring(coma + 1));
    const bytes = new Uint8Array(binario.length);
    for (let i = 0; i < binario.length; i++) bytes[i] = binario.charCodeAt(i);
    return new File([bytes], nombre || "hotel-inline.jpg", { type: mime });
  } catch {
    return null;
  }
};

export function useHotelImages() {
  const cloudinary = cloudinaryNamed || cloudinaryDefault || null;
  const [progreso, setProgreso] = useState(PROGRESO_INICIAL);
  const cache = useRef<Record<string, ImagenParaBackend>>({});

  const avanzar = useCallback(
    (mensaje: string, extra: { dropped?: number } = {}) => {
      setProgreso((prev) => ({
        ...prev,
        processed: prev.processed + 1,
        lastMessage: mensaje,
        ...(typeof extra.dropped === "number"
          ? { dropped: prev.dropped + extra.dropped }
          : {}),
      }));
    },
    [],
  );

  const descargar = useCallback(
    async (url: string, intento = 1): Promise<Blob | null> => {
      try {
        const res = await fetch(url, { mode: "cors" });
        if (!res.ok) throw new Error(`Status ${res.status}`);
        return await res.blob();
      } catch (e) {
        if (intento < REINTENTOS_DESCARGA) {
          await esperar(ESPERA_REINTENTO);
          return descargar(url, intento + 1);
        }
        devLog.error(`No se pudo descargar la imagen de hotel ${url}`, e);
        setProgreso((prev) => ({
          ...prev,
          errors: prev.errors + 1,
          lastMessage: `Fallo descarga ${url.substring(0, 40)}...`,
        }));
        return null;
      }
    },
    [],
  );

  const subirArchivo = useCallback(
    async (
      file: File,
      img?: ImagenDeFormulario | null,
    ): Promise<ReferenciaCloudinary | null> => {
      if (!cloudinary?.uploadImage) {
        devLog.error("cloudinaryService.uploadImage no está disponible");
        return null;
      }
      try {
        const r = await cloudinary.uploadImage(file, "hoteles");
        return {
          cloudinary_public_id: r.public_id,
          cloudinary_url: r.secure_url || r.url,
        };
      } catch (e) {
        devLog.error(`Falló la subida de ${img?.nombre || file.name}`, e);
        return null;
      }
    },
    [cloudinary],
  );

  /** Metadatos de Cloudinary para una imagen, subiéndola si hace falta. */
  const asegurarEnCloudinary = useCallback(
    async (img: ImagenDeFormulario): Promise<ReferenciaCloudinary | null> => {
      if (img.cloudinary_public_id && (img.cloudinary_url || img.contenido)) {
        return {
          cloudinary_public_id: img.cloudinary_public_id,
          cloudinary_url: img.cloudinary_url || img.contenido,
        };
      }

      let file: File | null | undefined = img.file;
      if (
        !file &&
        typeof img.contenido === "string" &&
        img.contenido.startsWith("data:image")
      ) {
        file = dataUrlAFile(img.contenido, img.nombre);
        if (!file) return null;
      }
      if (!file) return null;

      return subirArchivo(file, img);
    },
    [subirArchivo],
  );

  /** Una imagen del hotel → su entrada de payload, o null si se descarta. */
  const procesarImagen = useCallback(
    async (
      img: ImagenDeFormulario,
      indice: number,
      esHotelDeGoogle: boolean,
    ): Promise<ImagenParaBackend | null> => {
      const orden = indice + 1;
      const reutilizar = (clave: string, mensaje: string) => {
        const guardada = cache.current[clave];
        if (!guardada) return null;
        avanzar(`${mensaje} ${orden}`);
        // El `orden` va despues del spread: la entrada en cache guarda el que
        // tenia la primera vez, y lo que vale es la posicion de ahora.
        // `procesarHotel` renumera al final, asi que nunca llego al backend.
        return { ...guardada, orden };
      };

      if (
        esHotelDeGoogle &&
        img.tipo === "google_places_url" &&
        img.contenido
      ) {
        const clave = `google:${img.contenido}`;
        const reusada = reutilizar(clave, "Reutilizada Google");
        if (reusada) return reusada;

        const entrada = {
          orden,
          tipo: "google_places_url",
          contenido: img.contenido,
          mime_type: img.mime_type || "image/jpeg",
          nombre: img.nombre || `hotel-google-${orden}.jpg`,
        };
        cache.current[clave] = { ...entrada };
        avanzar(`Imagen Google ${orden}`);
        return entrada;
      }

      if (img.file) {
        const clave = `file:${img.file.name}:${img.file.size}:${img.file.lastModified}`;
        const reusada = reutilizar(clave, "Reutilizada Cloudinary");
        if (reusada) return reusada;

        const subida = await asegurarEnCloudinary(img);
        if (!subida?.cloudinary_url) {
          avanzar(`Descartada (fallo subida) ${orden}`, { dropped: 1 });
          return null;
        }
        const entrada = {
          orden,
          tipo: "cloudinary",
          contenido: subida.cloudinary_url,
          cloudinary_public_id: subida.cloudinary_public_id,
          cloudinary_url: subida.cloudinary_url,
          mime_type: img.file.type || "image/jpeg",
          nombre: img.file.name || `hotel-imagen-${orden}.jpg`,
        };
        cache.current[clave] = { ...entrada };
        avanzar(`Subida cloudinary ${orden}`);
        return entrada;
      }

      const url = img.contenido || img.url;
      if (!url) {
        avanzar(`Sin URL ${orden}`, { dropped: 1 });
        return null;
      }

      const clave = `url:${url}`;
      const reusada = reutilizar(clave, "Reutilizada URL");
      if (reusada) return reusada;

      const blob = await descargar(url);
      if (!blob) {
        avanzar(`Fallo descarga ${orden}`, { dropped: 1 });
        return null;
      }

      const archivo = new File([blob], img.nombre || `hotel-url-${orden}.jpg`, {
        type: blob.type || "image/jpeg",
      });
      const subida = await subirArchivo(archivo, img);
      if (!subida?.cloudinary_url) {
        avanzar(`Error URL ${orden}`, { dropped: 1 });
        return null;
      }

      const entrada = {
        orden,
        tipo: "cloudinary",
        contenido: subida.cloudinary_url,
        cloudinary_public_id: subida.cloudinary_public_id,
        cloudinary_url: subida.cloudinary_url,
        mime_type: blob.type || "image/jpeg",
        nombre: archivo.name,
      };
      cache.current[clave] = { ...entrada };
      avanzar(`Convertida URL ${orden}`);
      return entrada;
    },
    [asegurarEnCloudinary, avanzar, descargar, subirArchivo],
  );

  /**
   * Un dataURL gigante que llegó hasta aquí es una subida que falló: el
   * backend no debe recibirlo. Y lo que tenga metadatos de Cloudinary se
   * uniforma a `tipo: "cloudinary"`.
   */
  const sanear = (imagenes: ImagenParaBackend[]) =>
    imagenes
      .map((img): ImagenParaBackend | null => {
        if (
          typeof img.contenido === "string" &&
          img.contenido.startsWith("data:image") &&
          img.contenido.length > LARGO_SOSPECHOSO
        ) {
          devLog.error(
            `Descartado dataURL de ${img.contenido.length} caracteres: no llegó a subirse`,
          );
          return null;
        }
        if (img.cloudinary_public_id && img.cloudinary_url) {
          return { ...img, tipo: "cloudinary", contenido: img.cloudinary_url };
        }
        return img;
      })
      .filter((img): img is ImagenParaBackend => img !== null);

  const procesarHotel = useCallback(
    async (hotel?: HotelDeFormulario | null) => {
      if (!hotel) return null;

      const esHotelDeGoogle = !hotel.isCustom && !!hotel.place_id;
      const lista = (hotel.imagenes || hotel.images || []).slice(
        0,
        MAXIMO_IMAGENES,
      );

      setProgreso({
        ...PROGRESO_INICIAL,
        total: lista.length,
        inProgress: lista.length > 0,
        lastMessage: "Iniciando procesamiento hotel",
      });

      // En serie, no en paralelo: diez subidas a la vez a Cloudinary
      // disparan límites de tasa y la barra de progreso deja de contar.
      const procesadas: ImagenParaBackend[] = [];
      for (let i = 0; i < lista.length; i++) {
        const foto = lista[i];
        if (!foto) continue;
        const entrada = await procesarImagen(foto, i, esHotelDeGoogle);
        if (entrada) procesadas.push(entrada);
      }

      const imagenes = sanear(procesadas).map((img, i) => ({
        orden: i + 1,
        tipo: img.tipo,
        contenido: img.contenido,
        mime_type: img.mime_type || "image/jpeg",
        nombre: img.nombre || `hotel-imagen-${i + 1}.jpg`,
        ...(img.cloudinary_public_id
          ? { cloudinary_public_id: img.cloudinary_public_id }
          : {}),
        ...(img.cloudinary_url ? { cloudinary_url: img.cloudinary_url } : {}),
      }));

      setProgreso((prev) => ({
        ...prev,
        inProgress: false,
        lastMessage: `Finalizado: ${imagenes.length} válidas / ${prev.dropped} descartadas`,
      }));

      return {
        placeId: hotel.place_id || hotel.id,
        nombre: hotel.nombre,
        estrellas: Number.isNaN(Number(hotel.estrellas))
          ? 0
          : Number(hotel.estrellas) || 0,
        isCustom: hotel.isCustom || false,
        total_calificaciones: Number.isNaN(Number(hotel.total_calificaciones))
          ? 0
          : Number(hotel.total_calificaciones) || 0,
        imagenes,
      };
    },
    [procesarImagen],
  );

  return { procesarHotel, progreso };
}
