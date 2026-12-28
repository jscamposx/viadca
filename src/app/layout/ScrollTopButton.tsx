import type { MouseEvent } from "react";
import { createPortal } from "react-dom";
import { ArrowUp } from "lucide-react";

import { subirAlInicio } from "@/app/scrollDePagina";
import Button from "@/shared/components/ui/Button";
import { useScrolledPast } from "@/shared/hooks/useWindowScroll";

/**
 * Botón flotante para subir. Se monta una vez en `AppRoutes`, así que vale para
 * todas las páginas, y no existe en el DOM hasta que se ha bajado lo bastante.
 *
 * Va por debajo de `z-40` para no flotar sobre el menú móvil abierto.
 *
 * Lo que tape a media página se aparta deslizando; lo del final, no. Por eso
 * una página que acaba en controles deja `pb-20`, y si tiene su propia barra
 * pegada abajo (`data-barra-inferior`, el formulario de paquete) el botón se
 * pone justo encima, en el hueco que deja la tarjeta de los campos.
 */
const ScrollTopButton = () => {
  const visible = useScrolledPast(400);
  if (!visible) return null;

  const subir = (evento: MouseEvent) => {
    subirAlInicio();
    // Al llegar arriba este botón se desmonta. Con teclado (`detail` 0) el foco
    // se quedaría perdido al final del documento, así que sube con la página.
    if (evento.detail !== 0) return;
    document
      .querySelector<HTMLElement>('a[href="#main-content"]')
      ?.focus({ preventScroll: true });
  };

  return createPortal(
    <Button
      size="icon"
      pill
      onClick={subir}
      aria-label="Subir al inicio de la página"
      className="fixed right-4 bottom-6 z-30 bg-view sm:right-6 [body:has([data-barra-inferior])_&]:bottom-21 sm:[body:has([data-barra-inferior])_&]:bottom-30"
    >
      <ArrowUp size={20} aria-hidden="true" />
    </Button>,
    document.body,
  );
};

export default ScrollTopButton;
