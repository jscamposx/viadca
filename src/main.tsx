import { StrictMode, useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import "./index.css";
import App from "./App";
import ErrorBoundary from "@/shared/components/ErrorBoundary"; // añadido
import { ForceMotionContext } from "@/app/motionPreference";

function Root() {
  const [forceMotion, setForceMotion] = useState(false);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      // Ctrl+Alt+M para alternar animaciones aun con prefers-reduced-motion
      if (e.ctrlKey && e.altKey && e.key.toLowerCase() === "m") {
        setForceMotion((v) => !v);
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, []);

  useEffect(() => {
    const rootEl = document.documentElement;
    if (forceMotion) {
      rootEl.classList.add("allow-motion");
    } else {
      rootEl.classList.remove("allow-motion");
    }
  }, [forceMotion]);

  return (
    <ForceMotionContext value={forceMotion}>
      <BrowserRouter>
        <ErrorBoundary>
          <App />
        </ErrorBoundary>
      </BrowserRouter>
    </ForceMotionContext>
  );
}

const contenedor = document.getElementById("root");
if (!contenedor) throw new Error("Falta el nodo #root en index.html");

createRoot(contenedor).render(
  <StrictMode>
    <Root />
  </StrictMode>,
);
