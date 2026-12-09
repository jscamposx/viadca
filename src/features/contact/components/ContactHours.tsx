import { FiCalendar, FiClock } from "react-icons/fi";
import { BoxedList, BoxedListRow } from "@/shared/components/ui";
import type { FilaDeHorario } from "../contactTypes";

const estaCerrado = (horario: string) =>
  horario.toLowerCase().includes("cerrado");

const ContactHours = ({ horarios }: { horarios: FilaDeHorario[] }) => (
  <section aria-labelledby="horario-titulo">
    <div className="mb-3 flex items-center gap-2">
      <FiClock className="h-4 w-4 text-muted" aria-hidden="true" />
      <h2 id="horario-titulo" className="text-sm font-semibold text-fg">
        Horario de atención
      </h2>
    </div>
    <BoxedList>
      {horarios.map((item) => (
        <BoxedListRow key={item.dia}>
          <FiCalendar className="h-4 w-4 text-muted" aria-hidden="true" />
          <span className="flex-1 text-sm font-medium text-fg">{item.dia}</span>
          <span
            className={
              estaCerrado(item.horario)
                ? "text-sm text-muted"
                : "text-sm font-medium text-fg"
            }
          >
            {item.horario || "—"}
          </span>
        </BoxedListRow>
      ))}
    </BoxedList>
  </section>
);

export default ContactHours;
