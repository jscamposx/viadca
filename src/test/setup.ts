import "@testing-library/jest-dom/vitest";
import { configure } from "@testing-library/react";

// El segundo que trae de fábrica no alcanza con el equipo cargado: hay piezas
// `lazy` que tardan más en llegar. Solo agota el plazo una prueba que falla.
configure({ asyncUtilTimeout: 4000 });
