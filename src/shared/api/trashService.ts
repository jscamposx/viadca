import apiClient from "./axiosConfig";
import { desempaquetarLista } from "./parseResponse";
import type { IdEntidad } from "./queryKeys";

export type TipoColeccionPapelera = "paquetes" | "mayoristas" | "usuarios";
export type TipoElementoPapelera = "paquete" | "mayorista" | "usuario";

const ENDPOINTS_LISTA: Record<TipoColeccionPapelera, string> = {
  paquetes: "/admin/paquetes/deleted/list",
  mayoristas: "/admin/mayoristas/deleted/list",
  usuarios: "/admin/usuarios/deleted/list",
};

const ENDPOINTS_RESTORE: Record<
  TipoElementoPapelera,
  (id: IdEntidad) => string
> = {
  paquete: (id) => `/admin/paquetes/${id}/restore`,
  mayorista: (id) => `/admin/mayoristas/${id}/restore`,
  usuario: (id) => `/admin/usuarios/${id}/restore`,
};

export const getDeletedByType = async <T = Record<string, unknown>>(
  tipo: TipoColeccionPapelera,
): Promise<T[]> => {
  const endpoint = ENDPOINTS_LISTA[tipo];
  if (!endpoint) {
    throw new Error(`Tipo de papelera desconocido: ${tipo}`);
  }
  const res = await apiClient.get<unknown>(endpoint);
  return desempaquetarLista<T>(res);
};

export const restoreTrashItem = async (
  itemId: IdEntidad,
  itemType: TipoElementoPapelera,
) => {
  const buildEndpoint = ENDPOINTS_RESTORE[itemType];
  if (!buildEndpoint) {
    throw new Error(`Tipo de elemento desconocido: ${itemType}`);
  }
  const res = await apiClient.patch<unknown>(buildEndpoint(itemId));
  return res.data;
};

export const hardDeleteTrashItem = async (
  itemId: IdEntidad,
  itemType: TipoElementoPapelera,
) => {
  if (itemType === "usuario") {
    const res = await apiClient.post<unknown>(
      `/admin/usuarios/${itemId}/hard-delete`,
    );
    return res.data;
  }
  if (itemType === "paquete") {
    const res = await apiClient.delete<unknown>(
      `/admin/paquetes/${itemId}/hard`,
    );
    return res.data;
  }
  if (itemType === "mayorista") {
    const res = await apiClient.delete<unknown>(
      `/admin/mayoristas/${itemId}/hard`,
    );
    return res.data;
  }
  throw new Error(`Tipo de elemento desconocido: ${String(itemType)}`);
};

export const emptyTrashAll = async () => {
  const res = await apiClient.post<unknown>("/admin/cleanup/hard-delete");
  return res.data;
};
