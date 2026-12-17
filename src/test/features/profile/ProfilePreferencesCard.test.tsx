import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it } from "vite-plus/test";

import { useMotionStore } from "@/app/motionStore";
import { useThemeStore } from "@/app/themeStore";
import ProfilePreferencesCard from "@/features/profile/components/ProfilePreferencesCard";

describe("ProfilePreferencesCard", () => {
  beforeEach(() => {
    localStorage.clear();
    delete document.documentElement.dataset.theme;
    delete document.documentElement.dataset.acento;
    delete document.documentElement.dataset.movimiento;
    useThemeStore.setState({ preferencia: "sistema", acento: "viadca" });
    useMotionStore.setState({ preferencia: "sistema" });
  });

  it("renderiza los tres grupos de preferencias con sus valores por defecto", () => {
    render(<ProfilePreferencesCard />);

    expect(
      screen.getByRole("radiogroup", { name: "Apariencia" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("radiogroup", { name: "Color de acento" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("radiogroup", { name: "Animaciones" }),
    ).toBeInTheDocument();

    const automaticos = screen.getAllByRole("radio", { name: "Automático" });
    expect(automaticos).toHaveLength(2);
    for (const opcion of automaticos) {
      expect(opcion).toBeChecked();
    }
    expect(screen.getByRole("radio", { name: "Azul Viadca" })).toBeChecked();
  });

  it("actualiza el tema, el acento y las animaciones en el DOM y en el estado", () => {
    render(<ProfilePreferencesCard />);

    fireEvent.click(screen.getByRole("radio", { name: "Oscuro" }));
    fireEvent.click(screen.getByRole("radio", { name: "Verde" }));
    fireEvent.click(screen.getByRole("radio", { name: "Reducidas" }));

    expect(document.documentElement.dataset.theme).toBe("dark");
    expect(document.documentElement.dataset.acento).toBe("verde");
    expect(document.documentElement.dataset.movimiento).toBe("reducido");

    expect(screen.getByRole("radio", { name: "Oscuro" })).toBeChecked();
    expect(screen.getByRole("radio", { name: "Verde" })).toBeChecked();
    expect(screen.getByRole("radio", { name: "Reducidas" })).toBeChecked();
  });
});
