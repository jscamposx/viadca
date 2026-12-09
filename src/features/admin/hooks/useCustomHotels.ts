import { useQuery } from "@tanstack/react-query";
import api from "@/shared/api";
import { desempaquetarLista } from "@/shared/api/parseResponse";
import { queryKeys } from "@/shared/api/queryKeys";
import { aTexto } from "@/shared/utils/aTexto";
import type { HotelDePaquete, ImagenDePaquete } from "@/features/package";

/**
 * Un hotel del catálogo, con los paquetes donde se ha usado.
 *
 * El endpoint devuelve una fila por par hotel-paquete; aquí se agrupan por
 * hotel, que es como lo pinta `HotelFinder`.
 */
/** El paquete donde se uso un hotel, como lo pinta `HotelFinder`. */
export type PaqueteDelHotel = {
  id?: string | number;
  titulo?: string | null;
  codigoUrl?: string | null;
};

export type HotelPersonalizado = HotelDePaquete & {
  place_id?: string | null;
  isCustom: true;
  paquetes: PaqueteDelHotel[];
};

/** Una fila cruda del endpoint: el hotel, y el paquete donde se uso. */
type FilaDeHotel = {
  hotel?: Record<string, unknown> | null;
  paquete?: PaqueteDelHotel | null;
  [clave: string]: unknown;
};

const slugifyName = (str?: unknown) =>
  aTexto(str)
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

const agruparHotelesCustom = (lista: FilaDeHotel[] = []) => {
  const groups = new Map<string, HotelPersonalizado>();
  lista.forEach((item, idx) => {
    const h = item.hotel || item;
    const key =
      aTexto(h.placeId) ||
      aTexto(h.place_id) ||
      (h.nombre
        ? `name:${slugifyName(h.nombre)}`
        : aTexto(h.id) || `custom-${idx}`);
    const normalizedHotel: HotelPersonalizado = {
      id: (h.id as string | number) || `custom-${idx}`,
      place_id: (h.placeId || h.place_id || null) as string | null,
      nombre: h.nombre as string | null,
      estrellas: (h.estrellas as number) || 0,
      total_calificaciones: (h.total_calificaciones as number) || 0,
      imagenes: ((h.imagenes || []) as ImagenDePaquete[]).map((img, i) => ({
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
      if (pkg && existing) existing.paquetes.push(pkg);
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
        desempaquetarLista<FilaDeHotel>(
          await api.packages.getCustomHotelsFull(),
        ),
      ),
    staleTime: 5 * 60_000,
  });

  return {
    customHotels: data ?? [],
    loadingCustom: isPending,
  };
};
