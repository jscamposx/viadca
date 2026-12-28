import {
  act,
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from "vite-plus/test";

import { ROUTES } from "@/app/routes";

const resetPassword = vi.fn();
vi.mock("@/app/AuthContext", () => ({ useAuth: () => ({ resetPassword }) }));
vi.mock("@/app/usePageSeo", () => ({ usePageSeo: () => undefined }));

import ResetPasswordPage from "@/features/auth/pages/ResetPasswordPage";

/** Envía el formulario y devuelve cómo hacer que el servidor conteste. */
const enviar = async () => {
  let contestar = (_: unknown) => {};
  resetPassword.mockReturnValue(
    new Promise((resolver) => {
      contestar = resolver;
    }),
  );
  window.history.pushState(null, "", "/restablecer?token=abc");
  render(
    <BrowserRouter>
      <Routes>
        <Route path="/restablecer" element={<ResetPasswordPage />} />
        <Route path={ROUTES.home} element={<p>portada</p>} />
        <Route path={ROUTES.login} element={<p>entrar</p>} />
      </Routes>
    </BrowserRouter>,
  );
  const escribir = (marcador: string) =>
    fireEvent.change(screen.getByPlaceholderText(marcador), {
      target: { value: "Nueva123" },
    });
  escribir("Mínimo 6 caracteres");
  escribir("Confirma tu nueva contraseña");
  fireEvent.submit(document.querySelector("form")!);
  await waitFor(() => expect(resetPassword).toHaveBeenCalledOnce());
  return () =>
    act(() => {
      contestar({});
      return Promise.resolve();
    });
};

const esperarElAviso = () =>
  act(async () => {
    await vi.advanceTimersByTimeAsync(3500);
  });

beforeEach(() => {
  vi.useFakeTimers({ shouldAdvanceTime: true });
  resetPassword.mockReset();
});
afterEach(() => {
  vi.useRealTimers();
});

describe("ResetPasswordPage", () => {
  it("al terminar lleva sola a iniciar sesión", async () => {
    const contestar = await enviar();
    await contestar();
    await screen.findByText("Contraseña restablecida correctamente");
    await esperarElAviso();
    expect(screen.getByText("entrar")).toBeInTheDocument();
  });

  it("si la persona se va con el aviso puesto, no la trae de vuelta", async () => {
    const contestar = await enviar();
    await contestar();
    fireEvent.click(screen.getByText("Ir al inicio"));
    await esperarElAviso();
    expect(screen.getByText("portada")).toBeInTheDocument();
  });

  it("ni si se va antes de que responda el servidor", async () => {
    const contestar = await enviar();
    fireEvent.click(screen.getByText("Ir al inicio"));
    await contestar();
    await esperarElAviso();
    expect(screen.getByText("portada")).toBeInTheDocument();
  });
});
