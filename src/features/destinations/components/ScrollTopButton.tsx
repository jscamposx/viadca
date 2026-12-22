import { createPortal } from "react-dom";
import { FiArrowUp } from "react-icons/fi";
import Button from "@/shared/components/ui/Button";
import { useScrolledPast } from "@/shared/hooks/useWindowScroll";
import { comportamientoDeScroll } from "@/shared/utils/viewTransition";

/** Botón flotante para volver arriba. No existe en el DOM hasta que sirve. */
const ScrollTopButton = () => {
  const visible = useScrolledPast(800);
  if (!visible) return null;
  return createPortal(
    <Button
      size="icon"
      pill
      onClick={() =>
        window.scrollTo({ top: 0, behavior: comportamientoDeScroll() })
      }
      aria-label="Volver arriba"
      className="fixed right-4 bottom-6 z-40 bg-view sm:right-6"
    >
      <FiArrowUp className="h-5 w-5" aria-hidden="true" />
    </Button>,
    document.body,
  );
};

export default ScrollTopButton;
