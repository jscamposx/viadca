import { fireEvent, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vite-plus/test";

vi.mock("@/features/admin/hooks/useNonAdminUsers", () => ({
  useNonAdminUsers: () => ({
    usuarios: [
      {
        id: "u1",
        nombre_completo: "Ana Pérez",
        usuario: "ana",
        correo: "ana@example.com",
      },
    ],
    loading: false,
    error: null,
  }),
}));

const { montarSubformulario } = await import("@/test/packageFormHarness");
const { default: UsuariosVisibilidadForm } =
  await import("@/features/admin/components/UsuariosVisibilidadForm");

// El nombre accesible de cada tarjeta es todo su texto, y "Privado"
// aparece dentro de "Link Privado": se busca por el encabezado, que sí
// es exacto, y se sube a su botón.
const opcion = (titulo: string) => {
  const boton = screen.getByRole("heading", { name: titulo }).closest("button");
  if (!boton) throw new Error(`No hay boton para la opcion "${titulo}"`);
  return boton;
};

/**
 * `tipoAcceso` es la etiqueta de la pantalla y `esPublico` el booleano
 * del backend: se guardan juntos, y un link privado además vacía la
 * lista de autorizados. Esa regla estaba repartida en tres llamadas a
 * `onFormChange`.
 */
describe("UsuariosVisibilidadForm", () => {
  it("elegir privado guarda también el booleano del backend", () => {
    const { valores } = montarSubformulario(<UsuariosVisibilidadForm />);

    fireEvent.click(opcion("Privado"));

    expect(valores().tipoAcceso).toBe("privado");
    expect(valores().esPublico).toBe(false);
  });

  it("volver a público lo deja en true", () => {
    const { valores } = montarSubformulario(<UsuariosVisibilidadForm />, {
      tipoAcceso: "privado",
      esPublico: false,
    });

    fireEvent.click(opcion("Público"));

    expect(valores().tipoAcceso).toBe("publico");
    expect(valores().esPublico).toBe(true);
  });

  it("el link privado vacía la lista de autorizados", () => {
    const { valores } = montarSubformulario(<UsuariosVisibilidadForm />, {
      tipoAcceso: "privado",
      esPublico: false,
      usuariosAutorizadosIds: ["u1"],
    });

    fireEvent.click(opcion("Link Privado"));

    expect(valores().tipoAcceso).toBe("link-privado");
    expect(valores().usuariosAutorizadosIds).toEqual([]);
  });
});
