import { FiUpload, FiLink, FiImage, FiInfo } from "react-icons/fi";

const ImagesSummary = ({ images = [] }) => {
  if (!images || images.length === 0) {
    return null;
  }

  const uploadedImages = images.filter((img) => img.isUploaded);
  const urlImages = images.filter((img) => !img.isUploaded);

  return (
    <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
      <div className="mb-3 flex items-center gap-2">
        <FiImage className="h-4 w-4 text-slate-600" />
        <h4 className="font-medium text-slate-800">
          Resumen de imágenes ({images.length} total)
        </h4>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {uploadedImages.length > 0 && (
          <div className="flex items-center gap-3 rounded-lg border border-green-200 bg-green-50 p-3">
            <div className="rounded-full bg-green-100 p-2">
              <FiUpload className="h-4 w-4 text-green-700" />
            </div>
            <div>
              <div className="font-medium text-green-800">
                {uploadedImages.length} imagen
                {uploadedImages.length !== 1 ? "es" : ""} subida
                {uploadedImages.length !== 1 ? "s" : ""}
              </div>
              <div className="text-xs text-green-600">
                Se enviarán como archivos subidos
              </div>
            </div>
          </div>
        )}

        {urlImages.length > 0 && (
          <div className="flex items-center gap-3 rounded-lg border border-blue-200 bg-blue-50 p-3">
            <div className="rounded-full bg-blue-100 p-2">
              <FiLink className="h-4 w-4 text-blue-700" />
            </div>
            <div>
              <div className="font-medium text-blue-800">
                {urlImages.length} imagen{urlImages.length !== 1 ? "es" : ""} de
                URL
              </div>
              <div className="text-xs text-blue-600">
                Se enviarán como enlaces
              </div>
            </div>
          </div>
        )}
      </div>

      {images.length > 0 && (
        <div className="mt-3 rounded-lg border border-slate-200 bg-white p-2">
          <div className="flex items-center gap-2 text-xs text-slate-600">
            <FiInfo className="h-3 w-3" />
            <span>La primera imagen será la imagen principal del paquete</span>
          </div>
        </div>
      )}
    </div>
  );
};

export default ImagesSummary;
