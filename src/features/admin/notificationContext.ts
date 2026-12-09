import { createContext, useContext } from "react";
import type { ReactNode } from "react";

/**
 * El contexto de avisos del panel, aparte de `AdminLayout`.
 *
 * Vive en su propio archivo y no junto al proveedor porque un archivo que
 * exporta un componente no puede exportar nada más
 * (`react-refresh/only-export-components`), y `useNotification` lo usan
 * once páginas.
 */

/** Los tonos de aviso que pinta `Notification`. */
export type TipoDeAviso =
  | "success"
  | "error"
  | "warning"
  | "info"
  | "loading"
  | "urgent";

/** Lo que se puede ajustar al lanzar un aviso. */
export type OpcionesDeAviso = {
  title?: string;
  /** Sin autocierre: se queda hasta que alguien lo descarta. */
  persistent?: boolean;
  duration?: number;
  /** El boton opcional del aviso. `Notification` lo pinta como tal. */
  action?: { label: string; onClick: () => void };
};

/** Un aviso ya en la pila. */
export type Aviso = OpcionesDeAviso & {
  id: number;
  message: ReactNode;
  type: TipoDeAviso;
};

export type ContextoDeAvisos = {
  addNotification: (
    message: ReactNode,
    type?: TipoDeAviso,
    options?: OpcionesDeAviso,
  ) => number;
  removeNotification: (id: number) => void;
  clearAll: () => void;
  updateNotification: (id: number, updates: Partial<Aviso>) => void;
  notifications: Aviso[];
};

const sinProveedor = () => {
  throw new Error("useNotification fuera de <NotificationProvider>");
};

export const NotificationContext = createContext<ContextoDeAvisos>({
  addNotification: () => sinProveedor(),
  removeNotification: sinProveedor,
  clearAll: sinProveedor,
  updateNotification: sinProveedor,
  notifications: [],
});

export const useNotification = () => useContext(NotificationContext);
