import apiClient from "./axiosConfig";

export const uploadSingleImageFallback = async (formData: FormData) => {
  const response = await apiClient.post("/admin/upload/image", formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
  return response.data;
};

export const uploadMultipleImagesFallback = async (formData: FormData) => {
  const response = await apiClient.post("/admin/upload/images", formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
  return response.data;
};

export const deleteUploadedImageFallback = async (publicId: string) => {
  const encodedPublicId = encodeURIComponent(publicId);
  const response = await apiClient.delete(
    `/admin/upload/image/${encodedPublicId}`,
  );
  return response.data;
};
