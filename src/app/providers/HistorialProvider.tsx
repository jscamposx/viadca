import type { ReactNode } from "react";

import { RastroContext } from "@/app/rastro";
import type { Previa } from "@/app/rastro";
import { RecuerdosContext } from "@/shared/hooks/useRecordado";
import type { Recuerdos } from "@/shared/hooks/useRecordado";

/** Lo que la página que se ve necesita del historial: qué hay detrás y cómo se dejó. */
const HistorialProvider = ({
  previas,
  recuerdos,
  children,
}: {
  previas: Previa[];
  recuerdos: Recuerdos | undefined;
  children: ReactNode;
}) => (
  <RastroContext.Provider value={previas}>
    <RecuerdosContext.Provider value={recuerdos}>
      {children}
    </RecuerdosContext.Provider>
  </RastroContext.Provider>
);

export default HistorialProvider;
