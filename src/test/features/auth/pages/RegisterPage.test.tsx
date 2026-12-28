import {
  act,
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vite-plus/test";

import { ROUTES } from "@/app/routes";

const register = vi.fn();
const login = vi.fn();
vi.mock("@/app/AuthContext", () => ({
  useAuth: () => ({ register, login }),
}));
vi.mock("@/app/usePageSeo", () => ({ usePageSeo: () => undefined }));

import RegisterPage from "@/features/auth/pages/RegisterPage";

const CAMPOS = {
  "Ej: juan_perez": "ana_lopez",
  "tu@email.com": "ana@ejemplo.com",
  "Mínimo 6 caracteres": "Nueva123!",
  "Confirma tu contraseña": "Nueva123!",
};

/** Crea la cuenta y se queda en el inicio de sesión, que aún no contesta. */
const registrar = async () => {
  let entrar = (_: unknown) => {};
  let fallar = () => {};
  register.mockResolvedValue({});
  login.mockReturnValue(
    new Promise((resolver, rechazar) => {
      entrar = resolver;
      fallar = () => rechazar(new Error("401"));
    }),
  );
  window.history.pushState(null, "", ROUTES.register);
  render(
    <BrowserRouter>
      <Routes>
        <Route path={ROUTES.register} element={<RegisterPage />} />
        <Route path={ROUTES.home} element={<p>portada</p>} />
        <Route path={ROUTES.login} element={<p>entrar</p>} />
      </Routes>
    </BrowserRouter>,
  );
  Object.entries(CAMPOS).forEach(([marcador, value]) => {
    fireEvent.change(screen.getByPlaceholderText(marcador), {
      target: { value },
    });
  });
  fireEvent.click(screen.getByRole("checkbox"));
  fireEvent.submit(document.querySelector("form")!);
  await waitFor(() => expect(login).toHaveBeenCalledOnce());
  const servidor = (contestar: () => void) => () =>
    act(() => {
      contestar();
      return Promise.resolve();
    });
  return {
    entra: servidor(() => entrar({ usuario: { rol: "usuario" } })),
    falla: servidor(() => fallar()),
  };
};

beforeEach(() => {
  vi.clearAllMocks();
});

describe("RegisterPage", () => {
  // Con la cuenta creada se va a la portada tanto si entra como si no: sin
  // verificar el correo, el servidor puede no dejar entrar todavía.
  it.each(["entra", "falla"] as const)(
    "con la cuenta creada lleva al inicio (el acceso %s)",
    async (acceso) => {
      const servidor = await registrar();
      await servidor[acceso]();
      expect(screen.getByText("portada")).toBeInTheDocument();
    },
  );

  it.each(["entra", "falla"] as const)(
    "si la persona se va antes, no la trae de vuelta (el acceso %s)",
    async (acceso) => {
      const servidor = await registrar();
      fireEvent.click(screen.getByText("Iniciar sesión"));
      await servidor[acceso]();
      expect(screen.getByText("entrar")).toBeInTheDocument();
    },
  );
});
