import ImageCarousel from "./ImageCarousel";
import { useState } from "react";
import LightboxModal from "@/shared/components/ui/LightboxModal";
import { FiStar } from "react-icons/fi";
import type { HotelDePaquete } from "@/features/package/packageTypes";

const Star = ({ filled }: { filled: boolean }) => (
  <FiStar
    className={`h-5 w-5 ${filled ? "fill-current text-warning" : "text-muted"}`}
  />
);

const StarRatingDisplay = ({ rating }: { rating: number }) => {
  return (
    <div className="flex">
      {Array.from({ length: 5 }, (_, index) => (
        <Star key={index} filled={index < rating} />
      ))}
    </div>
  );
};

const HotelInfo = ({ hotel }: { hotel?: HotelDePaquete | null }) => {
  const [open, setOpen] = useState(false);
  const [index, setIndex] = useState(0);

  // El corte va despues de los hooks: estaba antes, asi que al llegar el
  // hotel cambiaba el numero de hooks del componente entre dos renders.
  if (!hotel) {
    return null;
  }

  return (
    <div className="flex h-full flex-col">
      <div>
        <h3 className="text-lg font-semibold text-fg">{hotel.nombre}</h3>
        <div className="my-2 flex items-center">
          <StarRatingDisplay rating={Number(hotel.estrellas ?? 0)} />
          <span className="ml-2 text-sm text-muted">
            {hotel.estrellas} estrellas
          </span>
        </div>
        {hotel.total_calificaciones !== null && (
          <p className="text-sm text-muted">
            {hotel.total_calificaciones} calificaciones
          </p>
        )}
      </div>
      {/* Ajuste: se quita el redondeado superior para que no parezca una card independiente */}
      <div className="mt-2 min-h-[16rem] flex-grow overflow-hidden rounded-b-card sm:mt-3 sm:min-h-[18rem] md:min-h-[22rem]">
        <ImageCarousel
          imagenes={hotel.imagenes || []}
          emptyStateTitle="Sin fotos del hotel"
          emptyStateDescription="Las imágenes del hotel no están disponibles"
          enableSnap={true}
          onRequestFullscreen={(_urls, i) => {
            setIndex(i);
            setOpen(true);
          }}
        />
      </div>

      <LightboxModal
        images={(hotel.imagenes || []).map((img) =>
          img?.contenido?.startsWith("data:")
            ? img.contenido
            : img?.url?.startsWith("http") || img?.url?.startsWith("data:")
              ? img.url
              : img?.contenido?.startsWith("http") ||
                  img?.contenido?.includes("://")
                ? img.contenido
                : img?.contenido &&
                    !img?.contenido?.includes("://") &&
                    !img?.contenido?.startsWith("http")
                  ? `data:image/jpeg;base64,${img.contenido}`
                  : img?.ruta
                    ? `${import.meta.env.VITE_API_BASE_URL}${img.ruta}`
                    : img?.nombre
                      ? `${import.meta.env.VITE_API_BASE_URL}/uploads/images/${img.nombre.startsWith("/") ? img.nombre.slice(1) : img.nombre}`
                      : img?.url
                        ? `${import.meta.env.VITE_API_BASE_URL}${img.url}`
                        : "",
        )}
        startIndex={index}
        isOpen={open}
        onClose={() => setOpen(false)}
        onIndexChange={setIndex}
      />
    </div>
  );
};

export default HotelInfo;
