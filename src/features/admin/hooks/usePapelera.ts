import { useCallback, useMemo } from "react";
import { useMutation, useQueries, useQueryClient } from "@tanstack/react-query";
import api from "@/shared/api";
import { mensajeDeError } from "@/shared/api/parseResponse";
import { queryKeys } from "@/shared/api/queryKeys";
import type { IdEntidad } from "@/shared/api/queryKeys";
import type { ElementoDePapelera } from "@/features/admin/adminTypes";
import type {
  TipoColeccionPapelera,
  TipoElementoPapelera,
} from "@/shared/api/trashService";

const TIPOS: TipoColeccionPapelera[] = ["paquetes", "mayoristas", "usuarios"];

const CLAVE_DOMINIO: Record<TipoElementoPapelera, readonly string[]> = {
  paquete: queryKeys.paquetes.all,
  mayorista: queryKeys.mayoristas.all,
  usuario: queryKeys.usuarios.all,
};

/**
 * Papelera del panel: las tres colecciones eliminadas y sus acciones.
 *
 * Antes eran 266 líneas con dos objetos globales de caché y promesas en vuelo
 * (`trashCache`, `trashInFlight`) más una ref para esquivar StrictMode. Además,
 * restaurar un elemento limpiaba el array local pero no avisaba a las listas
 * vivas, así que al volver a `/admin/paquetes` el elemento restaurado no
 * aparecía hasta recargar. Ahora la restauración invalida también el dominio.
 */
export const usePapelera = () => {
  const queryClient = useQueryClient();

  const consultas = useQueries({
    queries: TIPOS.map((tipo) => ({
      queryKey: queryKeys.papelera.tipo(tipo),
      queryFn: () => api.trash.getDeletedByType<ElementoDePapelera>(tipo),
    })),
  });

  // `TIPOS` tiene tres elementos, asi que las tres consultas existen; el
  // tipo de `useQueries` no lo sabe.
  const [paquetesQuery, mayoristasQuery, usuariosQuery] = consultas as [
    (typeof consultas)[number],
    (typeof consultas)[number],
    (typeof consultas)[number],
  ];

  const paquetesEliminados = useMemo(
    () => paquetesQuery.data ?? [],
    [paquetesQuery.data],
  );
  const mayoristasEliminados = useMemo(
    () => mayoristasQuery.data ?? [],
    [mayoristasQuery.data],
  );
  const usuariosEliminados = useMemo(
    () => usuariosQuery.data ?? [],
    [usuariosQuery.data],
  );

  const loading = consultas.some((q) => q.isPending || q.isFetching);
  const primerError = consultas.find((q) => q.error)?.error ?? null;
  const ultimaMarca = Math.max(
    ...consultas.map((q) => q.dataUpdatedAt || 0),
    0,
  );

  const invalidarPapelera = useCallback(
    (itemType?: TipoElementoPapelera) => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.papelera.all });
      const claveDominio = itemType ? CLAVE_DOMINIO[itemType] : null;
      if (claveDominio) {
        void queryClient.invalidateQueries({ queryKey: claveDominio });
      }
    },
    [queryClient],
  );

  const { mutateAsync: restaurarAsync } = useMutation({
    mutationFn: ({
      itemId,
      itemType,
    }: {
      itemId: IdEntidad;
      itemType: TipoElementoPapelera;
    }) => api.trash.restoreTrashItem(itemId, itemType),
    onSuccess: (_data, variables) => invalidarPapelera(variables.itemType),
  });

  const { mutateAsync: eliminarDefinitivoAsync } = useMutation({
    mutationFn: ({
      itemId,
      itemType,
    }: {
      itemId: IdEntidad;
      itemType: TipoElementoPapelera;
    }) => api.trash.hardDeleteTrashItem(itemId, itemType),
    onSuccess: () => invalidarPapelera(),
  });

  const { mutateAsync: vaciarAsync } = useMutation({
    mutationFn: () => api.trash.emptyTrashAll(),
    onSuccess: () => invalidarPapelera(),
  });

  /**
   * Las tres `refetch` por nombre, no recorriendo `consultas`.
   *
   * Es exactamente lo mismo —las tres variables **son** las tres entradas
   * de `consultas`, desestructuradas arriba— pero asi las dependencias
   * son las que el callback usa, y sobra el `eslint-disable` que habia
   * aqui sin razon escrita. Recorrer `consultas` obligaba a depender de
   * ella, y `useQueries` devuelve un array nuevo en cada render.
   */
  const { refetch: recargarPaquetes } = paquetesQuery;
  const { refetch: recargarMayoristas } = mayoristasQuery;
  const { refetch: recargarUsuarios } = usuariosQuery;

  const loadDeletedData = useCallback(async () => {
    await Promise.all([
      recargarPaquetes(),
      recargarMayoristas(),
      recargarUsuarios(),
    ]);
  }, [recargarPaquetes, recargarMayoristas, recargarUsuarios]);

  const restoreItem = useCallback(
    async (itemId: IdEntidad, itemType: TipoElementoPapelera) => {
      try {
        await restaurarAsync({ itemId, itemType });
        return true;
      } catch {
        return false;
      }
    },
    [restaurarAsync],
  );

  const hardDeleteItem = useCallback(
    async (itemId: IdEntidad, itemType: TipoElementoPapelera) => {
      try {
        await eliminarDefinitivoAsync({ itemId, itemType });
        return true;
      } catch {
        return false;
      }
    },
    [eliminarDefinitivoAsync],
  );

  const emptyTrash = useCallback(async () => {
    try {
      await vaciarAsync();
      return true;
    } catch {
      return false;
    }
  }, [vaciarAsync]);

  const stats = useMemo(() => {
    const totalPaquetes = paquetesEliminados.length;
    const totalMayoristas = mayoristasEliminados.length;
    const totalUsuarios = usuariosEliminados.length;
    const total = totalPaquetes + totalMayoristas + totalUsuarios;
    return {
      totalPaquetes,
      totalMayoristas,
      totalUsuarios,
      total,
      isEmpty: total === 0,
    };
  }, [paquetesEliminados, mayoristasEliminados, usuariosEliminados]);

  const getAllItems = useCallback((): ElementoDePapelera[] => {
    const paquetes: ElementoDePapelera[] = paquetesEliminados.map((p) => ({
      ...p,
      type: "paquete",
      name: p.titulo,
      eliminadoEn: p.eliminadoEn || p.eliminado_en,
    }));

    const mayoristas: ElementoDePapelera[] = mayoristasEliminados.map((m) => ({
      ...m,
      type: "mayorista",
      name: m.nombre,
      eliminadoEn: m.eliminadoEn || m.eliminado_en,
    }));

    const usuarios: ElementoDePapelera[] = usuariosEliminados.map((u) => ({
      ...u,
      type: "usuario",
      name: u.usuario,
      eliminadoEn: u.eliminadoEn || u.eliminado_en,
    }));

    return [...paquetes, ...mayoristas, ...usuarios];
  }, [paquetesEliminados, mayoristasEliminados, usuariosEliminados]);

  return {
    loading,
    error: mensajeDeError(
      primerError,
      "Error al cargar los elementos eliminados",
    ),
    paquetesEliminados,
    mayoristasEliminados,
    usuariosEliminados,
    stats,
    lastUpdated: ultimaMarca > 0 ? new Date(ultimaMarca) : null,
    loadDeletedData,
    restoreItem,
    hardDeleteItem,
    emptyTrash,
    getAllItems,
  };
};

export default usePapelera;
