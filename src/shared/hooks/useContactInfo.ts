import { useQuery } from "@tanstack/react-query";
import { CONTACTO_POR_DEFECTO } from "@/shared/api/contactoPorDefecto";
import { mensajeDeError, parseResponse } from "@/shared/api/parseResponse";
import { queryKeys } from "@/shared/api/queryKeys";

/**
 * Datos de contacto. Los usa el nav, el footer y media app.
 *
 * Antes este hook llevaba su propia guarda de StrictMode (`didInitRef`) y
 * su propio dedupe de peticiones en vuelo (`inFlightRef`). Las dos cosas
 * las hace Query de serie.
 */
export const useContactInfo = () => {
  const { data, isPending, error } = useQuery({
    queryKey: queryKeys.contacto,
    queryFn: async () => {
      const [{ default: contactService }, { ContactoSchema }] =
        await Promise.all([
          import("@/shared/api/contactService"),
          import("@/shared/api/schemas/contacto"),
        ]);
      return parseResponse(
        "contacto",
        ContactoSchema,
        await contactService.getContacto(),
      );
    },
    // Cambia poco y lo pide casi cada página: no tiene sentido refrescarlo.
    staleTime: 10 * 60_000,
  });

  return {
    contactInfo: data ?? CONTACTO_POR_DEFECTO,
    loading: isPending,
    error: mensajeDeError(error, "Error al cargar información de contacto"),
  };
};
