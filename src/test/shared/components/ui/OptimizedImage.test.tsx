import { fireEvent, render, screen } from "@testing-library/react";
import { expect, it } from "vite-plus/test";
import OptimizedImage from "@/shared/components/ui/OptimizedImage";

const SRC =
  "https://res.cloudinary.com/otra-cuenta/image/upload/v123/paquetes/foto.jpg";

const montar = () =>
  render(<OptimizedImage src={SRC} alt="Foto" lazy={false} responsive />);

it("optimiza contra la cuenta dueña de la imagen", () => {
  montar();
  const img = screen.getByAltText("Foto");
  expect(img.getAttribute("src")).toContain("/otra-cuenta/");
  for (const url of img.getAttribute("srcset")!.split(", ")) {
    expect(url).toContain("/otra-cuenta/");
  }
});

it("cuando el respaldo carga, se queda en él", () => {
  montar();
  fireEvent.error(screen.getByAltText("Foto")); // con versión
  fireEvent.error(screen.getByAltText("Foto")); // optimizada sin versión
  const respaldo = screen.getByAltText("Foto").getAttribute("src");
  expect(respaldo).toBe(SRC.replace("/v123", ""));
  fireEvent.load(screen.getByAltText("Foto"));
  expect(screen.getByAltText("Foto").getAttribute("src")).toBe(respaldo);
});
