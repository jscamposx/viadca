import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import "./index.css";
import App from "./App";
import ErrorBoundary from "@/shared/components/ErrorBoundary"; // añadido
import { useMotionStore } from "@/app/motionStore";

if (typeof window !== "undefined") {
  const alPulsarAtajo = (e: KeyboardEvent) => {
    // Ctrl+Alt+M para alternar animaciones aun con prefers-reduced-motion
    if (e.ctrlKey && e.altKey && e.key.toLowerCase() === "m") {
      const { preferencia, cambiarMovimiento } = useMotionStore.getState();
      cambiarMovimiento(preferencia === "normal" ? "sistema" : "normal");
    }
  };
  window.addEventListener("keydown", alPulsarAtajo);
  import.meta.hot?.dispose(() =>
    window.removeEventListener("keydown", alPulsarAtajo),
  );
}

const contenedor = document.getElementById("root");
if (!contenedor) throw new Error("Falta el nodo #root en index.html");

createRoot(contenedor).render(
  <StrictMode>
    <BrowserRouter>
      <ErrorBoundary>
        <App />
      </ErrorBoundary>
    </BrowserRouter>
  </StrictMode>,
);
