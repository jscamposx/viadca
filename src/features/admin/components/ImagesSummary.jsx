import { FiUpload, FiLink, FiImage, FiInfo } from "react-icons/fi";

const ImagesSummary = ({ images = [] }) => {
  if (!images || images.length === 0) {
    return null;
  }

  const uploadedImages = images.filter((img) => img.isUploaded);
  const urlImages = images.filter((img) => !img.isUploaded);

  return (
    <div className="rounded-card border border-border-subtle bg-window p-4">
      <div className="mb-3 flex items-center gap-2">
        <FiImage className="h-4 w-4 text-muted" />
        <h4 className="font-medium text-fg">
          Resumen de imágenes ({images.length} total)
        </h4>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {uploadedImages.length > 0 && (
          <div className="flex items-center gap-3 rounded-control border border-success/25 bg-success/10 p-3">
            <div className="rounded-full bg-success/10 p-2">
              <FiUpload className="h-4 w-4 text-success" />
            </div>
            <div>
              <div className="font-medium text-success">
                {uploadedImages.length} imagen
                {uploadedImages.length !== 1 ? "es" : ""} subida
                {uploadedImages.length !== 1 ? "s" : ""}
              </div>
              <div className="text-xs text-success">
                Se enviarán como archivos subidos
              </div>
            </div>
          </div>
        )}

        {urlImages.length > 0 && (
          <div className="flex items-center gap-3 rounded-control border border-accent/25 bg-accent/10 p-3">
            <div className="rounded-full bg-accent/10 p-2">
              <FiLink className="h-4 w-4 text-accent" />
            </div>
            <div>
              <div className="font-medium text-accent">
                {urlImages.length} imagen{urlImages.length !== 1 ? "es" : ""} de
                URL
              </div>
              <div className="text-xs text-accent">
                Se enviarán como enlaces
              </div>
            </div>
          </div>
        )}
      </div>

      {images.length > 0 && (
        <div className="mt-3 rounded-control border border-border-subtle bg-card p-2">
          <div className="flex items-center gap-2 text-xs text-muted">
            <FiInfo className="h-3 w-3" />
            <span>La primera imagen será la imagen principal del paquete</span>
          </div>
        </div>
      )}
    </div>
  );
};

export default ImagesSummary;
