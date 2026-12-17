import { StrictMode, useEffect } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import "./index.css";
import App from "./App";
import ErrorBoundary from "@/shared/components/ErrorBoundary"; // añadido
import { useMotionStore } from "@/app/motionStore";

function Root() {
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      // Ctrl+Alt+M para alternar animaciones aun con prefers-reduced-motion
      if (e.ctrlKey && e.altKey && e.key.toLowerCase() === "m") {
        const { preferencia, cambiarMovimiento } = useMotionStore.getState();
        cambiarMovimiento(preferencia === "normal" ? "sistema" : "normal");
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, []);

  return (
    <BrowserRouter>
      <ErrorBoundary>
        <App />
      </ErrorBoundary>
    </BrowserRouter>
  );
}

const contenedor = document.getElementById("root");
if (!contenedor) throw new Error("Falta el nodo #root en index.html");

createRoot(contenedor).render(
  <StrictMode>
    <Root />
  </StrictMode>,
);
