import { StrictMode } from "react";
import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vite-plus/test";

/**
 * Un token de verificacion es de un solo uso. StrictMode invoca los efectos
 * dos veces, asi que sin la guarda de `tokenConsumido` un enlace **valido**
 * se ve como error: la primera llamada consume el token y la segunda recibe
 * "token invalido o expirado".
 *
 * Medido en la pestaña de red antes del arreglo: **dos** POST a
 * `/usuarios/verify-email`. Esta prueba es la version automatica de esa
 * medicion, y corre bajo `StrictMode` a proposito — sin el no detecta nada.
 */
const verifyEmail = vi.fn();

vi.mock("@/app/AuthContext", () => ({
  useAuth: () => ({ verifyEmail }),
}));
vi.mock("@/app/usePageSeo", () => ({ usePageSeo: () => undefined }));

import VerifyEmailPage from "@/features/auth/pages/VerifyEmailPage";

const montar = (consulta: string) =>
  render(
    <StrictMode>
      <MemoryRouter initialEntries={[`/verificar-correo${consulta}`]}>
        <VerifyEmailPage />
      </MemoryRouter>
    </StrictMode>,
  );

describe("VerifyEmailPage", () => {
  beforeEach(() => {
    verifyEmail.mockReset();
    verifyEmail.mockResolvedValue({ message: "Correo verificado" });
  });

  it("consume el token UNA sola vez, aunque StrictMode monte dos veces", async () => {
    montar("?token=abc123");
    // Texto exacto: `/verificado/i` casaba tambien con el <h1> "¡Email
    // Verificado!" y `findByText` falla con dos coincidencias.
    expect(await screen.findByText("Correo verificado")).toBeInTheDocument();
    expect(verifyEmail).toHaveBeenCalledTimes(1);
    expect(verifyEmail).toHaveBeenCalledWith("abc123");
  });

  it("sin token avisa y no llama a la API", async () => {
    montar("");
    expect(await screen.findByText(/no válido/i)).toBeInTheDocument();
    expect(verifyEmail).not.toHaveBeenCalled();
  });

  it("si la API falla, el mensaje del backend llega a la pantalla", async () => {
    verifyEmail.mockRejectedValue({
      response: { data: { message: "El token ya fue usado" } },
    });
    montar("?token=usado");
    expect(
      await screen.findByText("El token ya fue usado"),
    ).toBeInTheDocument();
    expect(verifyEmail).toHaveBeenCalledTimes(1);
  });
});
