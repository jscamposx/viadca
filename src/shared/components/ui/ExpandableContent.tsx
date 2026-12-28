import { useCallback, useId, useState } from "react";
import type { ReactNode } from "react";

import { useRecordado } from "@/shared/hooks/useRecordado";

/**
 * ExpandableContent
 * - Limita la altura del contenido y muestra un botón "Ver más/Ver menos" para expandir/contraer.
 * - Útil para mantener tarjetas con alturas consistentes.
 *
 */
export type ExpandableContentProps = {
  /** Único en la página: con él se recuerda, al volver, si estaba abierto. */
  nombre: string;
  children?: ReactNode;
  /** Altura máxima en px mientras está contraído. */
  collapsedHeight?: number;
  className?: string;
  buttonPosition?: "right" | "center";
  labels?: { more: string; less: string };
};

export default function ExpandableContent({
  nombre,
  children,
  collapsedHeight = 192,
  className = "",
  buttonPosition = "right",
  labels = { more: "Ver más", less: "Ver menos" },
}: ExpandableContentProps) {
  const [expanded, setExpanded] = useRecordado(nombre, false);
  const [canExpand, setCanExpand] = useState(false);
  const internalId = useId();
  const contentId = `expandable-${internalId}`;
  const isExpanded = expanded && canExpand;

  const btnAlign =
    buttonPosition === "center" ? "justify-center" : "justify-end";

  const contentRef = useCallback(
    (el: HTMLDivElement | null) => {
      if (!el) return;

      const check = () => {
        const full = el.scrollHeight || 0;
        setCanExpand(full > collapsedHeight + 1); // tolerancia
      };

      check();
      if (typeof ResizeObserver === "undefined") return;

      const ro = new ResizeObserver(check);
      ro.observe(el);
      return () => ro.disconnect();
    },
    [collapsedHeight],
  );

  return (
    <div className={className}>
      <div className="relative">
        <div
          id={contentId}
          ref={contentRef}
          className={`${isExpanded ? "max-h-none" : "overflow-hidden"}`}
          style={isExpanded ? undefined : { maxHeight: `${collapsedHeight}px` }}
        >
          {children}
        </div>
        {!isExpanded && canExpand && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 h-16 rounded-b-card bg-gradient-to-t from-card to-transparent"
          />
        )}
      </div>

      {canExpand && (
        <div className={`mt-3 flex ${btnAlign}`}>
          <button
            type="button"
            onClick={() => setExpanded((v) => !v)}
            className="inline-flex items-center gap-2 rounded-control px-2 py-1 text-sm font-semibold text-accent hover:underline focus-visible:ring-2 focus-visible:ring-accent/30 focus-visible:ring-offset-2 focus-visible:outline-none"
            aria-expanded={isExpanded}
            aria-controls={contentId}
          >
            {isExpanded ? labels.less : labels.more}
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className={`h-4 w-4 transition-transform ${isExpanded ? "rotate-180" : "rotate-0"}`}
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <polyline points="6 9 12 15 18 9" />
            </svg>
          </button>
        </div>
      )}
    </div>
  );
}
