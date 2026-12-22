import { cloudinaryService } from "@/shared/services/cloudinaryService";
import { resolveApiBase } from "@/shared/api/baseUrl";

const API_URL = resolveApiBase();

export interface ImageTransformOptions {
  width?: number | "auto";
  height?: number | "auto";
  quality?: number | "auto";
  format?: string;
  crop?: string;
  version?: string | null;
  [key: string]: unknown;
}

/**
 * Una imagen, venga del backend, de Cloudinary o de un `<input type=file>`.
 *
 * Los campos admiten `null` porque el backend los manda asi cuando no
 * aplican; una columna vacia de Postgres llega como `null`, no ausente.
 */
export interface ImageLikeObject {
  id?: string | number;
  orden?: number | null;
  tipo?: string | null;
  url?: string | null;
  contenido?: string | null;
  ruta?: string | null;
  nombre?: string | null;
  alt?: string | null;
  cloudinary_public_id?: string | null;
  cloudinary_url?: string | null;
  mime_type?: string | null;
  file?: File | null;
  originalContent?: string | null;
  isUploaded?: boolean;
  [key: string]: unknown;
}

export type ImageSource = string | ImageLikeObject | null | undefined;

export interface ResponsiveImageUrls {
  thumbnail: string;
  small: string;
  medium: string;
  large: string;
  original: string;
}

export const getImageUrl = (
  urlOrImage: ImageSource,
  options: ImageTransformOptions = {},
): string => {
  const { width = 600, height = 400, quality = "auto" } = options;

  if (!urlOrImage) {
    return "https://via.placeholder.com/600x400?text=Sin+Imagen";
  }

  if (typeof urlOrImage === "object" && urlOrImage !== null) {
    return cloudinaryService.processImageUrl(urlOrImage, options);
  }

  const url = urlOrImage;

  if (
    typeof url === "string" &&
    (url.startsWith("blob:") || url.startsWith("data:"))
  ) {
    return url;
  }

  if (typeof url === "string" && url.includes("cloudinary.com")) {
    try {
      const versionMatch = url.match(/\/image\/upload\/[^]*?(v\d+)\//);
      const version = versionMatch ? versionMatch[1] : null;
      const publicId = cloudinaryService.extractPublicId(url);
      if (publicId) {
        return cloudinaryService.getOptimizedImageUrl(publicId, {
          ...options,
          version,
          cloudName: cloudinaryService.extractCloudName(url),
        });
      }
      return url;
    } catch (e) {
      console.warn("Fallo al procesar URL Cloudinary, usando original:", e);
      return url;
    }
  }

  if (typeof url === "string" && url.startsWith("http")) {
    if (url.includes("images.pexels.com")) {
      const baseUrl = url.split("?")[0];
      return `${baseUrl}?auto=compress&w=${width}&h=${height}&fit=crop&fm=webp&q=${quality === "auto" ? 75 : quality}`;
    }
    return url;
  }

  if (
    typeof url === "string" &&
    (url.startsWith("/uploads") || url.startsWith("uploads/"))
  ) {
    return `${API_URL}/${url.replace(/^\/+/, "")}`;
  }

  if (typeof url === "string" && url.startsWith("/")) {
    const publicPrefixes = [
      "/HomePage/",
      "/videos/",
      "/favicon.svg",
      "/robots.txt",
      "/sitemap.xml",
      "/viadca-icon.avif",
      "/viadcalogo.avif",
      "/assets/",
    ];
    const isPublicAsset = publicPrefixes.some((p) => url.startsWith(p));
    return isPublicAsset ? url : `${API_URL}/${url.replace(/^\/+/, "")}`;
  }

  if (typeof url === "string") {
    return `${API_URL}/${url}`;
  }

  return "https://via.placeholder.com/600x400?text=Imagen+No+Disponible";
};

export const processImageUrls = (
  images: ImageSource[] = [],
  options: ImageTransformOptions = {},
): string[] => {
  return images.map((img) => {
    if (
      img &&
      typeof img === "object" &&
      (img.tipo || img.cloudinary_public_id || img.contenido)
    ) {
      return getImageUrl(img, options);
    }

    const url = img && typeof img === "object" ? img.url || img.contenido : img;
    return getImageUrl(url, options);
  });
};

export const getResponsiveImageUrls = (
  urlOrImage: ImageSource,
): ResponsiveImageUrls => {
  if (!urlOrImage) {
    const placeholder = "https://via.placeholder.com/";
    return {
      thumbnail: `${placeholder}150x150?text=Sin+Imagen`,
      small: `${placeholder}400x300?text=Sin+Imagen`,
      medium: `${placeholder}800x600?text=Sin+Imagen`,
      large: `${placeholder}1200x900?text=Sin+Imagen`,
      original: `${placeholder}1920x1080?text=Sin+Imagen`,
    };
  }

  if (typeof urlOrImage === "object" && urlOrImage.cloudinary_public_id) {
    return cloudinaryService.getResponsiveImageUrls(
      urlOrImage.cloudinary_public_id,
    );
  }

  if (typeof urlOrImage === "string" && urlOrImage.includes("cloudinary.com")) {
    const publicId = cloudinaryService.extractPublicId(urlOrImage);
    if (publicId) {
      const cloudName = cloudinaryService.extractCloudName(urlOrImage);
      let version: string | null = null;
      try {
        const versionMatch = urlOrImage.match(/\/image\/upload\/[^]*?(v\d+)\//);
        version = versionMatch?.[1] ?? null;
      } catch {
        // usar valores nulos por defecto
      }
      return {
        thumbnail: cloudinaryService.getOptimizedImageUrl(publicId, {
          width: 150,
          height: 150,
          crop: "thumb",
          quality: 80,
          version,
          cloudName,
        }),
        small: cloudinaryService.getOptimizedImageUrl(publicId, {
          width: 400,
          height: 300,
          quality: 85,
          version,
          cloudName,
        }),
        medium: cloudinaryService.getOptimizedImageUrl(publicId, {
          width: 800,
          height: 600,
          quality: 90,
          version,
          cloudName,
        }),
        large: cloudinaryService.getOptimizedImageUrl(publicId, {
          width: 1200,
          height: 900,
          quality: 90,
          version,
          cloudName,
        }),
        original: cloudinaryService.getOptimizedImageUrl(publicId, {
          quality: "auto",
          format: "auto",
          version,
          cloudName,
        }),
      };
    }
  }

  const url =
    typeof urlOrImage === "object"
      ? urlOrImage.url || urlOrImage.contenido
      : urlOrImage;
  const processedUrl = getImageUrl(url);

  return {
    thumbnail: processedUrl,
    small: processedUrl,
    medium: processedUrl,
    large: processedUrl,
    original: processedUrl,
  };
};

export const normalizeImageUrl = (
  url?: string | null,
  _isServerContent = false,
): string => {
  if (!url) return "";

  if (url.startsWith("http")) {
    return url;
  }

  if (url.startsWith("/uploads") || url.startsWith("uploads/")) {
    return `${API_URL}/${url.replace(/^\/+/, "")}`;
  }

  return url;
};

export const isNewImage = (image?: ImageLikeObject | null): boolean => {
  if (!image) return false;

  const idStr =
    image.id !== undefined && image.id !== null ? String(image.id) : "";
  if (!idStr || idStr.includes("temp-") || idStr.includes("new-")) {
    return true;
  }

  if (image.file) {
    return true;
  }

  if (idStr && image.originalContent) {
    return false;
  }

  const hasValidId =
    Boolean(idStr) &&
    /^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-5][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}$/i.test(
      idStr,
    );
  if (hasValidId && !image.file) {
    return false;
  }

  return true;
};

export const isExistingImage = (image?: ImageLikeObject | null): boolean => {
  if (!image) return false;

  const idStr =
    image.id !== undefined && image.id !== null ? String(image.id) : "";

  const hasValidId =
    Boolean(idStr) &&
    (/^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-5][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}$/i.test(
      idStr,
    ) ||
      /^\d+$/.test(idStr));

  return (
    hasValidId &&
    !idStr.includes("temp-") &&
    !idStr.includes("new-") &&
    !idStr.includes("img-") &&
    !image.file
  );
};

export const createOrderOnlyPayload = (
  images: ImageLikeObject[],
): Array<{ id: string | number | undefined; orden: number }> => {
  return images.filter(isExistingImage).map((img, index) => ({
    id: img.id,
    orden: index + 1,
  }));
};
