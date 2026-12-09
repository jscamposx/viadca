import { useCallback } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import contactService from "@/shared/api/contactService";
import { mensajeDeError } from "@/shared/api/parseResponse";
import { queryKeys } from "@/shared/api/queryKeys";

/**
 * Configuración de datos de contacto en el panel de administración.
 *
 * Comparte la clave `queryKeys.contacto` con `useContactInfo`, así que al
 * guardar cambios aquí el nav y el pie de página se actualizan al instante.
 */
export const useContactAdmin = () => {
  const queryClient = useQueryClient();

  const {
    data,
    isPending,
    isFetching,
    error,
    refetch: refetchQuery,
  } = useQuery({
    queryKey: queryKeys.contacto,
    queryFn: () => contactService.getContacto(false),
  });

  const invalidar = useCallback(
    () => queryClient.invalidateQueries({ queryKey: queryKeys.contacto }),
    [queryClient],
  );

  const reemplazar = useMutation({
    mutationFn: (datos: Record<string, unknown>) =>
      contactService.createOrReplaceContacto(datos),
    onSuccess: invalidar,
  });

  const actualizar = useMutation({
    mutationFn: (parcial: Record<string, unknown>) =>
      contactService.updateContacto(parcial),
    onSuccess: invalidar,
  });

  const refetch = useCallback(() => refetchQuery(), [refetchQuery]);

  return {
    contacto: data ?? null,
    loading: isPending || isFetching,
    error: mensajeDeError(error, "No se pudo cargar el contacto"),
    saving: reemplazar.isPending || actualizar.isPending,
    createOrReplace: (datos: Record<string, unknown>) =>
      reemplazar.mutateAsync(datos),
    updatePartial: (parcial: Record<string, unknown>) =>
      actualizar.mutateAsync(parcial),
    refetch,
  };
};
