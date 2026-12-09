import type { ComponentType } from "react";

/** Un canal de contacto pintable: WhatsApp, teléfono o correo. */
export type CanalDeContacto = {
  id: string;
  icon: ComponentType<{ className?: string }>;
  title: string;
  description: string;
  value?: string;
  action: () => void;
  show: boolean;
};

/** Una fila del horario de atención. */
export type FilaDeHorario = { dia: string; horario: string };
