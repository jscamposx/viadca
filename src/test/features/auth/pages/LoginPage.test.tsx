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

const login = vi.fn();
vi.mock("@/app/AuthContext", () => ({ useAuth: () => ({ login }) }));
vi.mock("@/app/usePageSeo", () => ({ usePageSeo: () => undefined }));

import LoginPage from "@/features/auth/pages/LoginPage";

/** Envía el formulario y devuelve cómo hacer que el servidor conteste. */
const enviar = async () => {
  let contestar = (_: unknown) => {};
  login.mockReturnValue(
    new Promise((resolver) => {
      contestar = resolver;
    }),
  );
  window.history.pushState(null, "", ROUTES.login);
  render(
    <BrowserRouter>
      <Routes>
        <Route path={ROUTES.login} element={<LoginPage />} />
        <Route path={ROUTES.home} element={<p>portada</p>} />
        <Route path={ROUTES.admin} element={<p>panel</p>} />
      </Routes>
    </BrowserRouter>,
  );
  fireEvent.change(screen.getByPlaceholderText("Usuario o correo"), {
    target: { value: "ana" },
  });
  fireEvent.change(screen.getByPlaceholderText("••••••••"), {
    target: { value: "secreta" },
  });
  fireEvent.submit(document.querySelector("form")!);
  await waitFor(() => expect(login).toHaveBeenCalledOnce());
  return () =>
    act(() => {
      contestar({ usuario: { rol: "admin" } });
      return Promise.resolve();
    });
};

beforeEach(() => {
  login.mockReset();
});

describe("LoginPage", () => {
  it("al entrar lleva al administrador al panel", async () => {
    const contestar = await enviar();
    await contestar();
    expect(screen.getByText("panel")).toBeInTheDocument();
  });

  it("si la persona se va mientras responde el servidor, no la trae de vuelta", async () => {
    const contestar = await enviar();
    fireEvent.click(screen.getByText("Ir al inicio"));
    await contestar();
    expect(screen.getByText("portada")).toBeInTheDocument();
  });
});
