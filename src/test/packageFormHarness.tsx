import { StrictMode } from "react";
import { render } from "@testing-library/react";
import { FormProvider, useForm } from "react-hook-form";
import type { Resolver, UseFormReturn } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { PaqueteFormSchema } from "@/features/admin/schemas";
import { FORMULARIO_VACIO } from "@/features/admin/utils/packageFormMapper";
import type { ReactNode } from "react";
import type { DatosDeFormularioDePaquete } from "@/features/admin/packageFormTypes";

/**
 * Montar un subformulario de paquete con el mismo React Hook Form que
 * le da `usePackageForm`: los mismos valores por defecto, el mismo
 * resolver y el mismo `mode`.
 *
 * Está en un solo sitio a propósito: si el hook cambiara de modo, estas
 * pruebas dejarían de valer y hay que verlo en un archivo, no en tres.
 */
export const montarSubformulario = (
  componente: ReactNode,
  valores: Partial<DatosDeFormularioDePaquete> = {},
) => {
  let form: UseFormReturn<DatosDeFormularioDePaquete> | undefined;
  const Anfitrion = ({ children }: { children: ReactNode }) => {
    form = useForm<DatosDeFormularioDePaquete>({
      defaultValues: { ...FORMULARIO_VACIO, ...valores },
      // El mismo motivo que en `usePackageForm`: el esquema se comprueba
      // entero en un `superRefine`, asi que su tipo inferido es el indice
      // laxo y no la forma del formulario.
      resolver: zodResolver(
        PaqueteFormSchema,
      ) as unknown as Resolver<DatosDeFormularioDePaquete>,
      mode: "onTouched",
    });
    return <FormProvider {...form}>{children}</FormProvider>;
  };

  const utilidades = render(
    <StrictMode>
      <Anfitrion>{componente}</Anfitrion>
    </StrictMode>,
  );

  return {
    ...utilidades,
    valores: () => form!.getValues(),
  };
};
