import React, { useState, useCallback, useRef } from "react";
import {
  FiUpload,
  FiX,
  FiImage,
  FiCheckCircle,
  FiAlertCircle,
  FiLoader,
} from "react-icons/fi";
import { cloudinaryService } from "../../services/cloudinaryService.js";
import OptimizedImage from "./OptimizedImage.jsx";
import { cn } from "../../shared/utils/cn";

/**
 * Componente para subir imágenes a Cloudinary con preview y validación
 */
const CloudinaryImageUploader = ({
  onImagesUploaded,
  onUploadStart,
  onUploadProgress,
  onUploadError,
  multiple = false,
  folder = "viajes_app",
  maxFiles = 10,
  className = "",
  accept = "image/*",
  children,
  showPreviews = true,
  autoResize = true,
  resizeOptions = { maxWidth: 1920, maxHeight: 1080, quality: 0.9 },
}) => {
  const [isDragging, setIsDragging] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploadedFiles, setUploadedFiles] = useState([]);
  const [errors, setErrors] = useState([]);
  const fileInputRef = useRef(null);

  // Validar archivos
  const validateFiles = useCallback(
    (files) => {
      const validFiles = [];
      const newErrors = [];

      Array.from(files).forEach((file, index) => {
        if (!cloudinaryService.validateImageFile(file)) {
          newErrors.push(
            `${file.name}: Archivo no válido. Solo se permiten imágenes JPG, PNG, WebP y GIF menores a 10MB.`,
          );
          return;
        }

        if (!multiple && validFiles.length >= 1) {
          newErrors.push(`Solo se permite subir una imagen a la vez.`);
          return;
        }

        if (validFiles.length >= maxFiles) {
          newErrors.push(`Máximo ${maxFiles} archivos permitidos.`);
          return;
        }

        validFiles.push(file);
      });

      setErrors(newErrors);
      return validFiles;
    },
    [multiple, maxFiles],
  );

  // Subir archivos
  const uploadFiles = useCallback(
    async (files) => {
      const validFiles = validateFiles(files);
      if (validFiles.length === 0) return;

      setIsUploading(true);
      setUploadProgress(0);
      onUploadStart?.(validFiles);

      try {
        const uploadPromises = validFiles.map(async (file, index) => {
          try {
            // Redimensionar si está habilitado
            const fileToUpload = autoResize
              ? await cloudinaryService.resizeImage(file, resizeOptions)
              : file;

            // Simular progreso
            const progressInterval = setInterval(() => {
              setUploadProgress((prev) => Math.min(prev + 5, 90));
            }, 100);

            // Subir archivo
            const result = await cloudinaryService.uploadImage(
              fileToUpload,
              folder,
            );

            clearInterval(progressInterval);
            setUploadProgress(100);

            return {
              file: fileToUpload,
              result: result.data,
              success: true,
            };
          } catch (error) {
            console.error(`Error subiendo ${file.name}:`, error);
            return {
              file,
              error: error.message || "Error desconocido",
              success: false,
            };
          }
        });

        const results = await Promise.all(uploadPromises);

        // Separar éxitos y errores
        const successful = results.filter((r) => r.success);
        const failed = results.filter((r) => !r.success);

        // Actualizar estados
        setUploadedFiles((prev) => [...prev, ...successful]);

        if (failed.length > 0) {
          const failedErrors = failed.map((f) => `${f.file.name}: ${f.error}`);
          setErrors((prev) => [...prev, ...failedErrors]);
          onUploadError?.(failed);
        }

        if (successful.length > 0) {
          onImagesUploaded?.(successful.map((s) => s.result));
        }
      } catch (error) {
        console.error("Error en upload batch:", error);
        setErrors((prev) => [...prev, `Error general: ${error.message}`]);
        onUploadError?.(error);
      } finally {
        setIsUploading(false);
        setUploadProgress(0);
      }
    },
    [
      validateFiles,
      autoResize,
      resizeOptions,
      folder,
      onUploadStart,
      onImagesUploaded,
      onUploadError,
    ],
  );

  // Manejadores de eventos
  const handleFileSelect = useCallback(
    (e) => {
      const files = e.target.files;
      if (files && files.length > 0) {
        uploadFiles(files);
      }
    },
    [uploadFiles],
  );

  const handleDrop = useCallback(
    (e) => {
      e.preventDefault();
      setIsDragging(false);

      const files = e.dataTransfer.files;
      if (files && files.length > 0) {
        uploadFiles(files);
      }
    },
    [uploadFiles],
  );

  const handleDragOver = useCallback((e) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e) => {
    e.preventDefault();
    setIsDragging(false);
  }, []);

  const handleClick = useCallback(() => {
    fileInputRef.current?.click();
  }, []);

  const removeUploadedFile = useCallback((index) => {
    setUploadedFiles((prev) => prev.filter((_, i) => i !== index));
  }, []);

  const clearErrors = useCallback(() => {
    setErrors([]);
  }, []);

  const clearAll = useCallback(() => {
    setUploadedFiles([]);
    setErrors([]);
    setUploadProgress(0);
  }, []);

  return (
    <div className={cn("cloudinary-uploader", className)}>
      {/* Input oculto */}
      <input
        ref={fileInputRef}
        type="file"
        accept={accept}
        multiple={multiple}
        onChange={handleFileSelect}
        className="hidden"
      />

      {/* Área de drop */}
      <div
        onClick={handleClick}
        onDrop={handleDrop}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        className={`relative cursor-pointer rounded-card border-2 border-dashed p-6 text-center transition-all duration-300 sm:p-8 ${
          isDragging
            ? "scale-105 border-accent/25 bg-accent/10"
            : "border-border-subtle bg-window hover:border-accent/25 hover:bg-accent/10"
        } ${isUploading ? "pointer-events-none opacity-50" : ""} `}
      >
        {/* Contenido del área de drop */}
        {children || (
          <div className="space-y-4">
            {isUploading ? (
              <div className="flex flex-col items-center">
                <FiLoader className="mb-4 h-12 w-12 animate-spin text-accent" />
                <p className="text-lg font-medium text-accent">
                  Subiendo {multiple ? "imágenes" : "imagen"}...
                </p>
                <div className="mt-4 h-2 w-full max-w-xs rounded-full bg-divider">
                  <div
                    className="h-2 rounded-full bg-accent-bg transition-all duration-300"
                    style={{ width: `${uploadProgress}%` }}
                  />
                </div>
                <p className="mt-2 text-sm text-muted">{uploadProgress}%</p>
              </div>
            ) : (
              <>
                <FiUpload className="mx-auto h-12 w-12 text-muted" />
                <div>
                  <p className="text-lg font-medium text-fg">
                    Arrastra {multiple ? "las imágenes" : "la imagen"} aquí
                  </p>
                  <p className="mt-1 text-sm text-muted">
                    o haz clic para seleccionar{" "}
                    {multiple ? "archivos" : "un archivo"}
                  </p>
                  <p className="mt-2 text-xs text-muted">
                    JPG, PNG, WebP, GIF • Máximo 10MB{" "}
                    {multiple && `• Máximo ${maxFiles} archivos`}
                  </p>
                </div>
              </>
            )}
          </div>
        )}
      </div>

      {/* Errores */}
      {errors.length > 0 && (
        <div className="mt-4 rounded-card border border-destructive/25 bg-destructive/10 p-4">
          <div className="flex items-start justify-between">
            <div className="flex">
              <FiAlertCircle className="mt-0.5 mr-3 h-5 w-5 flex-shrink-0 text-destructive" />
              <div>
                <h4 className="mb-2 text-sm font-medium text-destructive">
                  Errores durante la subida:
                </h4>
                <ul className="space-y-1 text-sm text-destructive">
                  {errors.map((error, index) => (
                    <li key={index} className="list-inside list-disc">
                      {error}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
            <button
              onClick={clearErrors}
              className="text-destructive transition-colors hover:text-destructive"
            >
              <FiX className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}

      {/* Preview de archivos subidos */}
      {showPreviews && uploadedFiles.length > 0 && (
        <div className="mt-6">
          <div className="mb-4 flex items-center justify-between">
            <h4 className="text-lg font-medium text-fg">
              Imágenes subidas ({uploadedFiles.length})
            </h4>
            <button
              onClick={clearAll}
              className="text-sm text-destructive transition-colors hover:text-destructive"
            >
              Limpiar todo
            </button>
          </div>

          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4">
            {uploadedFiles.map((upload, index) => (
              <div key={index} className="group relative">
                <div className="relative overflow-hidden rounded-control bg-divider">
                  <OptimizedImage
                    src={upload.result.url}
                    alt={`Imagen subida ${index + 1}`}
                    width={200}
                    height={200}
                    className="h-32 w-full object-cover"
                  />

                  {/* Overlay con acciones */}
                  <div className="bg-opacity-0 group-hover:bg-opacity-50 absolute inset-0 flex items-center justify-center bg-fg transition-all duration-300">
                    <div className="space-x-2 opacity-0 transition-opacity duration-300 group-hover:opacity-100">
                      <button
                        onClick={() => removeUploadedFile(index)}
                        className="rounded-full bg-destructive-bg p-2 text-white transition-colors hover:bg-destructive-bg"
                        title="Eliminar"
                      >
                        <FiX className="h-4 w-4" />
                      </button>
                    </div>
                  </div>

                  {/* Indicador de éxito */}
                  <div className="absolute top-2 right-2 rounded-full bg-success-bg p-1 text-white">
                    <FiCheckCircle className="h-3 w-3" />
                  </div>
                </div>

                <div className="mt-2 truncate text-xs text-muted">
                  {upload.result.public_id}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Información adicional */}
      <div className="mt-4 text-center text-xs text-muted">
        <p>
          Las imágenes se subirán automáticamente a Cloudinary y se optimizarán
          para web.
        </p>
        {autoResize && (
          <p className="mt-1">
            Redimensionado automático: {resizeOptions.maxWidth}x
            {resizeOptions.maxHeight}px, calidad{" "}
            {Math.round(resizeOptions.quality * 100)}%
          </p>
        )}
      </div>
    </div>
  );
};

export default CloudinaryImageUploader;
