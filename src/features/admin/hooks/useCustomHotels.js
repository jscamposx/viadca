import { useQuery } from "@tanstack/react-query";
import api from "@/shared/api";
import { desempaquetarLista } from "@/shared/api/parseResponse";
import { queryKeys } from "@/shared/api/queryKeys";

const slugifyName = (str) =>
  (str || "")
    .toString()
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

const agruparHotelesCustom = (lista = []) => {
  const groups = new Map();
  lista.forEach((item, idx) => {
    const h = item.hotel || item;
    const key =
      h.placeId ||
      h.place_id ||
      (h.nombre ? `name:${slugifyName(h.nombre)}` : h.id || `custom-${idx}`);
    const normalizedHotel = {
      id: h.id || `custom-${idx}`,
      place_id: h.placeId || h.place_id || null,
      nombre: h.nombre,
      estrellas: h.estrellas || 0,
      total_calificaciones: h.total_calificaciones || 0,
      imagenes: (h.imagenes || []).map((img, i) => ({
        orden: img.orden || i + 1,
        tipo: img.tipo || (img.cloudinary_url ? "cloudinary" : "url"),
        contenido: img.contenido || img.cloudinary_url || img.url,
        cloudinary_public_id: img.cloudinary_public_id,
        cloudinary_url: img.cloudinary_url,
        mime_type: img.mime_type || "image/jpeg",
        nombre: img.nombre || `hotel-${i + 1}.jpg`,
      })),
      isCustom: true,
      paquetes: [],
    };

    const pkg = item.paquete || null;
    if (!groups.has(key)) {
      normalizedHotel.paquetes = pkg ? [pkg] : [];
      groups.set(key, normalizedHotel);
    } else {
      const existing = groups.get(key);
      if (pkg) existing.paquetes.push(pkg);
    }
  });
  return Array.from(groups.values());
};

/** Catálogo de hoteles personalizados creados previamente en paquetes. */
export const useCustomHotels = () => {
  const { data, isPending } = useQuery({
    queryKey: queryKeys.paquetes.hotelesCustom,
    queryFn: async () =>
      agruparHotelesCustom(
        desempaquetarLista(await api.packages.getCustomHotelsFull()),
      ),
    staleTime: 5 * 60_000,
  });

  return {
    customHotels: data ?? [],
    loadingCustom: isPending,
  };
};
