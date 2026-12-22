import {
  deleteUploadedImageFallback,
  uploadMultipleImagesFallback,
  uploadSingleImageFallback,
} from "@/shared/api/uploadFallbackApi";
import { aTexto } from "@/shared/utils/aTexto";
import { parseResponse } from "@/shared/api/parseResponse";
import { CloudinaryUploadSchema } from "@/shared/api/schemas/terceros";

// Nota: No exponer API_SECRET en frontend. Usamos unsigned preset.

/** Las transformaciones que acepta `getOptimizedImageUrl`. */
export type OpcionesDeImagen = {
  width?: number | string | null;
  height?: number | string | null;
  quality?: number | string | null;
  format?: string | null;
  crop?: string | null;
  gravity?: string | null;
  radius?: number | string | null;
  effect?: string | null;
  overlay?: string | null;
  /** Para preservar la versión cuando el origen era una URL completa. */
  version?: string | null;
  /** La cuenta dueña del archivo, si no es la configurada. */
  cloudName?: string | null;
};

/** Lo que devuelve una subida directa a Cloudinary. */
export type ImagenSubida = {
  url: string;
  secure_url: string;
  public_id: string;
  format?: string;
  bytes?: number;
  width?: number;
  height?: number;
  direct?: boolean;
};

/** El registro de imagen del dominio, tal como lo manda el backend. */
export type ImagenDeDominio = {
  tipo?: string | null;
  contenido?: string | null;
  cloudinary_public_id?: string | null;
  cloudinary_url?: string | null;
};

type ResultadoDeLote =
  | { status: "fulfilled"; value: ImagenSubida }
  | { status: "rejected"; reason: unknown };

/** El cuerpo de error de Cloudinary, que puede venir de dos formas. */
type ErrorDeCloudinary = {
  error?: { message?: string };
  message?: string;
};

const mensajeDe = (error: unknown): string =>
  error instanceof Error ? error.message : aTexto(error);

class CloudinaryService {
  cloudName: string;
  baseUrl: string;

  constructor() {
    this.cloudName = import.meta.env.VITE_CLOUDINARY_CLOUD_NAME || "dsh8njsiu"; // Usar variable de entorno
    this.baseUrl = `https://res.cloudinary.com/${this.cloudName}`;

    console.log("🔧 CloudinaryService initialized:", {
      cloudName: this.cloudName,
      baseUrl: this.baseUrl,
    });
  }

  async uploadImage(file: File, folder = "viajes_app"): Promise<ImagenSubida> {
    const preset = import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET;
    if (preset) {
      try {
        const formData = new FormData();
        formData.append("file", file);
        formData.append("upload_preset", preset);
        formData.append("folder", folder);

        // Endpoint correcto: /image/upload
        const cloudUrl = `https://api.cloudinary.com/v1_1/${this.cloudName}/image/upload`;
        const res = await fetch(cloudUrl, { method: "POST", body: formData });
        if (!res.ok) {
          let bodySnippet = "";
          let errorJson: ErrorDeCloudinary | null = null;
          try {
            const clone = res.clone();
            errorJson = (await clone.json()) as ErrorDeCloudinary;
            bodySnippet = JSON.stringify(errorJson).slice(0, 400);
          } catch {
            try {
              const text = await res.text();
              bodySnippet = text.slice(0, 400);
            } catch {
              // Sin cuerpo legible: queda el status, que ya va en el mensaje.
            }
          }
          const cloudinaryMsg =
            errorJson?.error?.message || errorJson?.message || bodySnippet;
          const errMsg = `Cloudinary direct upload failed ${res.status}${cloudinaryMsg ? `: ${cloudinaryMsg}` : ""}`;

          const guidance: string[] = [];
          if (res.status === 400) {
            // Heurísticas comunes de fallo 400
            if (/upload preset/i.test(cloudinaryMsg || "")) {
              guidance.push(
                "1) Verifica que el preset existe EXACTAMENTE con ese nombre (Settings > Upload > Upload presets).",
              );
              guidance.push(
                "2) El preset debe ser UNSIGNED (Unsigned uploading habilitado).",
              );
              guidance.push(
                "3) Si restringiste 'Allowed formats' asegúrate que el archivo coincide (jpg/png/webp...).",
              );
              guidance.push(
                "4) Reinicia el servidor de Vite si recién añadiste la variable .env (import.meta.env se cachea al build).",
              );
              guidance.push(
                "5) Asegura que la carpeta 'paquetes' está permitida (si restringes 'Folder').",
              );
              guidance.push(
                `6) .env VITE_CLOUDINARY_CLOUD_NAME='${this.cloudName}' VITE_CLOUDINARY_UPLOAD_PRESET='${preset}'`,
              );
            } else if (/invalid signature|api_key/i.test(cloudinaryMsg || "")) {
              guidance.push(
                "El preset podría NO ser unsigned: cambia a uno unsigned o crea uno nuevo sin firmar.",
              );
            } else if (/file invalid|Unsupported/i.test(cloudinaryMsg || "")) {
              guidance.push(
                "Formato de archivo no aceptado por el preset (añade el formato en 'Allowed formats' o desactiva la restricción).",
              );
            }
          }

          console.warn("⚠️ Falla upload directo Cloudinary", {
            status: res.status,
            body: bodySnippet,
            preset,
            endpoint: cloudUrl,
            cloudinaryMsg,
            guidance,
          });
          if (guidance.length) {
            console.groupCollapsed(
              "🛠️ Sugerencias para resolver 400 Cloudinary",
            );
            guidance.forEach((g) => console.log(g));
            console.groupEnd();
          }
          // Si es error de cliente (400/401/403) no intentar fallback para no spamear backend
          if ([400, 401, 403].includes(res.status)) {
            throw new Error(
              errMsg + " (verifica upload_preset y configuración)",
            );
          }
          throw new Error(errMsg);
        }
        const data = parseResponse(
          "cloudinary/upload",
          CloudinaryUploadSchema,
          await res.json(),
        );
        console.log("☁️ Cloudinary UPLOAD OK", {
          originalName: file?.name,
          sizeKB: file ? (file.size / 1024).toFixed(1) : null,
          secure_url: data.secure_url,
          public_id: data.public_id,
          bytes: data.bytes,
          width: data.width,
          height: data.height,
          folder,
          preset,
        });
        // Una respuesta 200 sin URL o sin `public_id` no es una subida:
        // antes se devolvia un `ImagenSubida` con `url: undefined` mientras
        // el tipo prometia `string`, y el `undefined` acababa pintado como
        // texto aguas abajo. Lanzar aqui cae en el fallback del backend,
        // que es lo que el `catch` de abajo ya hace para los demas fallos.
        const url = data.secure_url || data.url;
        if (!url || !data.public_id) {
          throw new Error(
            "Cloudinary respondio 200 sin secure_url o sin public_id",
          );
        }
        return {
          url,
          secure_url: url,
          public_id: data.public_id,
          format: data.format ?? undefined,
          bytes: data.bytes ?? undefined,
          width: data.width ?? undefined,
          height: data.height ?? undefined,
          direct: true,
        };
      } catch (e) {
        if (mensajeDe(e).includes("(verifica upload_preset")) {
          // Error de configuración: no tiene sentido fallback
          console.error("❌ Upload directo falló por configuración:", e);
          throw e;
        }
        console.log(
          "↩️ Fallback a endpoint backend /admin/upload/image (error no configurativo)",
        );
      }
    }
    // Fallback legacy (requiere que backend suba a Cloudinary)
    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("folder", folder);
      return (await uploadSingleImageFallback(formData)) as ImagenSubida;
    } catch (error) {
      console.error("Error subiendo imagen (fallback backend):", error);
      throw error;
    }
  }

  async uploadMultipleImages(
    files: File[] | FileList,
    folder = "viajes_app",
  ): Promise<ResultadoDeLote[]> {
    const lista = Array.from(files);
    const preset = import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET;
    if (preset) {
      const results: ResultadoDeLote[] = [];
      for (const file of lista) {
        try {
          const r = await this.uploadImage(file, folder);
          results.push({ status: "fulfilled", value: r });
        } catch (e) {
          results.push({ status: "rejected", reason: e });
        }
      }
      return results;
    }
    // Fallback endpoint backend multi
    try {
      const formData = new FormData();
      lista.forEach((file) => formData.append("files", file));
      formData.append("folder", folder);
      return (await uploadMultipleImagesFallback(
        formData,
      )) as ResultadoDeLote[];
    } catch (error) {
      console.error("Error subiendo múltiples imágenes (fallback):", error);
      throw error;
    }
  }

  async deleteImage(publicId: string) {
    try {
      return await deleteUploadedImageFallback(publicId);
    } catch (error) {
      console.error("Error eliminando imagen de Cloudinary:", error);
      throw error;
    }
  }

  getOptimizedImageUrl(
    publicId?: string | null,
    options: OpcionesDeImagen = {},
  ): string {
    if (!publicId) return "https://via.placeholder.com/600x400?text=Sin+Imagen";

    const {
      width = "auto",
      height = "auto",
      quality = "auto",
      format = "auto",
      crop = "fill",
      gravity = "auto",
      radius = null,
      effect = null,
      overlay = null,
      version = null, // e.g. v1759833582
      cloudName = null,
    } = options;

    const transformations: string[] = [];

    // Manejo individual de width/height para evitar transformaciones inválidas
    const hasWidth = width !== undefined && width !== null && width !== "auto";
    const hasHeight =
      height !== undefined && height !== null && height !== "auto";

    if (hasWidth) transformations.push(`w_${width}`);
    if (hasHeight) transformations.push(`h_${height}`);

    // Evitar usar c_fill cuando falta alguna dimensión (Cloudinary requiere ambas para un recorte determinístico)
    const effectiveCrop =
      crop === "fill" && (!hasWidth || !hasHeight) ? "scale" : crop;
    if (effectiveCrop) transformations.push(`c_${effectiveCrop}`);
    if (gravity && gravity !== "auto") transformations.push(`g_${gravity}`);

    if (quality) transformations.push(`q_${quality}`);
    if (format && format !== "auto") {
      transformations.push(`f_${format}`);
    } else if (format === "auto") {
      // Asegurar que Cloudinary aplique negociación de formato aunque el usuario no pase f_auto explícito
      transformations.push("f_auto");
    }

    if (radius) transformations.push(`r_${radius}`);
    if (effect) transformations.push(`e_${effect}`);
    if (overlay) transformations.push(`l_${overlay}`);

    const transformationString =
      transformations.length > 0 ? `/${transformations.join(",")}` : "";

    const versionSegment = version ? `/${version}` : "";

    const base = cloudName
      ? `https://res.cloudinary.com/${cloudName}`
      : this.baseUrl;

    return `${base}/image/upload${transformationString}${versionSegment}/${publicId}`;
  }

  getResponsiveImageUrls(publicId?: string | null) {
    if (!publicId) {
      const placeholder = "https://via.placeholder.com/";
      return {
        thumbnail: `${placeholder}150x150?text=Sin+Imagen`,
        small: `${placeholder}400x300?text=Sin+Imagen`,
        medium: `${placeholder}800x600?text=Sin+Imagen`,
        large: `${placeholder}1200x900?text=Sin+Imagen`,
        original: `${placeholder}1920x1080?text=Sin+Imagen`,
      };
    }

    return {
      thumbnail: this.getOptimizedImageUrl(publicId, {
        width: 150,
        height: 150,
        crop: "thumb",
        quality: 80,
      }),
      small: this.getOptimizedImageUrl(publicId, {
        width: 400,
        height: 300,
        quality: 85,
      }),
      medium: this.getOptimizedImageUrl(publicId, {
        width: 800,
        height: 600,
        quality: 90,
      }),
      large: this.getOptimizedImageUrl(publicId, {
        width: 1200,
        height: 900,
        quality: 90,
      }),
      original: this.getOptimizedImageUrl(publicId, {
        quality: "auto",
        format: "auto",
      }),
    };
  }

  processImageUrl(
    image?: ImagenDeDominio | null,
    options: OpcionesDeImagen = {},
  ): string {
    if (!image) return "https://via.placeholder.com/600x400?text=Sin+Imagen";

    const { tipo, contenido, cloudinary_public_id, cloudinary_url } = image;

    if (tipo === "cloudinary" && cloudinary_public_id) {
      return this.getOptimizedImageUrl(cloudinary_public_id, options);
    }

    if (cloudinary_url) {
      return cloudinary_url;
    }

    if (tipo === "url" || tipo === "google_places_url") {
      if (contenido?.startsWith("http")) {
        return contenido;
      }
    }

    return "https://via.placeholder.com/600x400?text=Imagen+No+Disponible";
  }

  processImageUrls(
    images: ImagenDeDominio[] = [],
    options: OpcionesDeImagen = {},
  ) {
    return images.map((img) => this.processImageUrl(img, options));
  }

  validateImageFile(file?: File | null): boolean {
    if (!file) return false;

    const allowedTypes = [
      "image/jpeg",
      "image/jpg",
      "image/png",
      "image/webp",
      "image/gif",
    ];

    const maxSize = 10 * 1024 * 1024;

    return allowedTypes.includes(file.type) && file.size <= maxSize;
  }

  async resizeImage(
    file: File,
    options: { maxWidth?: number; maxHeight?: number; quality?: number } = {},
  ): Promise<File> {
    const { maxWidth = 1920, maxHeight = 1080, quality = 0.8 } = options;

    return new Promise((resolve) => {
      const canvas = document.createElement("canvas");
      const ctx = canvas.getContext("2d");
      const img = new Image();

      img.onload = () => {
        let { width, height } = img;

        if (width > maxWidth) {
          height = (height * maxWidth) / width;
          width = maxWidth;
        }

        if (height > maxHeight) {
          width = (width * maxHeight) / height;
          height = maxHeight;
        }

        canvas.width = width;
        canvas.height = height;

        ctx?.drawImage(img, 0, 0, width, height);

        canvas.toBlob(
          (blob) => {
            // Sin blob no hay nada que redimensionar: se devuelve el
            // original, que es lo que el llamador espera recibir.
            resolve(
              blob
                ? new File([blob], file.name, {
                    type: file.type,
                    lastModified: Date.now(),
                  })
                : file,
            );
          },
          file.type,
          quality,
        );
      };

      img.src = URL.createObjectURL(file);
    });
  }

  /**
   * La cuenta a la que pertenece una URL completa. Un `public_id` solo existe
   * dentro de su cuenta: optimizar la URL de otra contra la configurada da 404.
   */
  extractCloudName(url?: string | null): string | null {
    return url?.match(/res\.cloudinary\.com\/([^/]+)\//)?.[1] ?? null;
  }

  extractPublicId(url?: string | null): string | null {
    if (!url || !url.includes("cloudinary.com")) return null;

    try {
      // Ejemplos válidos:
      // https://res.cloudinary.com/<cloud>/image/upload/v1699999999/folder/asset_name.jpg
      // https://res.cloudinary.com/<cloud>/image/upload/w_400,h_300,c_fill,q_auto/folder/asset_name.jpg
      // 1) Tomar la parte después de /image/upload/
      const [, afterUpload] = url.split(/\/image\/upload\//);
      if (!afterUpload) return null;

      // 2) Quitar versión v1234567890/ si existe
      const afterVersion = afterUpload.replace(/^v\d+\//, "");

      // 3) El primer segmento antes del primer '/' puede ser transformaciones si contiene 'w_' 'h_' 'c_' etc.
      const segments = afterVersion.split("/");
      const first = segments[0];
      if (!first) return null;

      const transformationIndicators = [
        "w_",
        "h_",
        "c_",
        "q_",
        "g_",
        "f_",
        "e_",
        "r_",
        "dpr_",
      ]; // comunes
      const looksLikeTransformation = transformationIndicators.some(
        (t) => first.includes(t) || first.startsWith(t),
      );
      if (looksLikeTransformation) {
        segments.shift(); // quitar bloque de transformaciones
      }

      // Si el siguiente segmento es una versión (v1234567890), eliminarlo para obtener sólo el public_id real
      const siguiente = segments[0];
      if (siguiente && /^v\d+$/.test(siguiente)) {
        segments.shift();
      }

      // 4) Reconstruir public_id (puede incluir subcarpetas) y remover extensión final
      const publicIdWithExt = segments.join("/");
      const publicId = publicIdWithExt.replace(/\.[^.]+$/, "");
      return publicId || null;
    } catch (error) {
      console.error("Error extrayendo public_id:", error);
      return null;
    }
  }

  generateSrcSet(
    publicId?: string | null,
    baseOptions: OpcionesDeImagen = {},
  ): string {
    if (!publicId) return "";

    const sizes = [400, 800, 1200, 1600];

    // Si se proporciona width y height base, mantener la relación de aspecto en las variantes
    const baseWidth =
      baseOptions.width !== undefined && baseOptions.width !== "auto"
        ? Number(baseOptions.width)
        : null;
    const baseHeight =
      baseOptions.height !== undefined && baseOptions.height !== "auto"
        ? Number(baseOptions.height)
        : null;
    const aspect = baseWidth && baseHeight ? baseHeight / baseWidth : null;

    return sizes
      .map((size) => {
        const opts: OpcionesDeImagen = { ...baseOptions, width: size };
        if (aspect) {
          opts.height = Math.max(1, Math.round(size * aspect));
        } else {
          // sin altura, getOptimizedImageUrl forzará c_scale
          delete opts.height;
        }

        const url = this.getOptimizedImageUrl(publicId, opts);
        return `${url} ${size}w`;
      })
      .join(", ");
  }
}

export const cloudinaryService = new CloudinaryService();
export default cloudinaryService;
