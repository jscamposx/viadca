import apiClient from "./axiosConfig";
import { cloudinaryService } from "@/shared/services/cloudinaryService";
import type { IdEntidad } from "./queryKeys";
import { esRegistro } from "@/shared/utils/esRegistro";

export const uploadImageToPaquete = (
  paqueteId: IdEntidad,
  formData: FormData,
) => {
  return apiClient.post<unknown>(
    `/admin/paquetes/${paqueteId}/imagenes`,
    formData,
    {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    },
  );
};

export const deleteImageFromPaquete = (imagenId: IdEntidad) => {
  return apiClient.delete<unknown>(`/admin/paquetes/imagenes/${imagenId}`);
};

export const uploadToCloudinary = async (file: File, folder = "viajes_app") => {
  return cloudinaryService.uploadImage(file, folder);
};

export const uploadMultipleToCloudinary = async (
  files: File[] | FileList,
  folder = "viajes_app",
) => {
  return cloudinaryService.uploadMultipleImages(files, folder);
};

export const deleteFromCloudinary = async (publicId: string) => {
  return cloudinaryService.deleteImage(publicId);
};

export const validateImageFile = (file: File) => {
  return cloudinaryService.validateImageFile(file);
};

export const resizeImage = async (
  file: File,
  options: Record<string, unknown> = {},
) => {
  return cloudinaryService.resizeImage(file, options);
};

export { cloudinaryService };

export const uploadImageToPaqueteWithCloudinary = async (
  paqueteId: IdEntidad,
  file: File,
  folder = "paquetes",
) => {
  try {
    if (!cloudinaryService.validateImageFile(file)) {
      throw new Error(
        "Archivo no válido. Solo se permiten imágenes JPG, PNG, WebP y GIF menores a 10MB.",
      );
    }

    const optimizedFile = await cloudinaryService.resizeImage(file, {
      maxWidth: 1920,
      maxHeight: 1080,
      quality: 0.9,
    });

    const cloudinaryResult = await cloudinaryService.uploadImage(
      optimizedFile,
      folder,
    );

    const url = cloudinaryResult.secure_url || cloudinaryResult.url;
    const formData = new FormData();
    formData.append("tipo", "cloudinary");
    formData.append("contenido", url);
    formData.append("cloudinary_public_id", cloudinaryResult.public_id);
    formData.append("cloudinary_url", url);

    const response = await uploadImageToPaquete(paqueteId, formData);

    return {
      ...(esRegistro(response.data) ? response.data : {}),
      cloudinary: cloudinaryResult,
    };
  } catch (error) {
    console.error("Error subiendo imagen con Cloudinary:", error);
    throw error;
  }
};
