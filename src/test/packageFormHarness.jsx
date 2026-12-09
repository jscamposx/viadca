import { StrictMode } from "react";
import { render } from "@testing-library/react";
import { FormProvider, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { PaqueteFormSchema } from "@/features/admin/schemas";
import { FORMULARIO_VACIO } from "@/features/admin/utils/packageFormMapper";

/**
 * Montar un subformulario de paquete con el mismo React Hook Form que
 * le da `usePackageForm`: los mismos valores por defecto, el mismo
 * resolver y el mismo `mode`.
 *
 * Está en un solo sitio a propósito: si el hook cambiara de modo, estas
 * pruebas dejarían de valer y hay que verlo en un archivo, no en tres.
 */
export const montarSubformulario = (componente, valores = {}) => {
  let form;
  const Anfitrion = ({ children }) => {
    form = useForm({
      defaultValues: { ...FORMULARIO_VACIO, ...valores },
      resolver: zodResolver(PaqueteFormSchema),
      mode: "onTouched",
    });
    return <FormProvider {...form}>{children}</FormProvider>;
  };

  const utilidades = render(
    <StrictMode>
      <Anfitrion>{componente}</Anfitrion>
    </StrictMode>,
  );

  return { ...utilidades, valores: () => form.getValues() };
};
