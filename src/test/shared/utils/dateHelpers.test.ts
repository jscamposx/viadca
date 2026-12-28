import { describe, expect, it } from "vite-plus/test";

import {
  formatDiaCorto,
  formatFechaLarga,
  formatHora,
} from "@/shared/utils/dateHelpers";

/** Dos años seguidos: todos los meses, los siete días y un 29 de febrero. */
const DIAS = Array.from({ length: 731 }, (_, i) => new Date(2027, 0, 1 + i));

/** Como se escribían antes, y como se tienen que seguir escribiendo. */
const conIntl = (opciones: Intl.DateTimeFormatOptions) =>
  new Intl.DateTimeFormat("es-MX", opciones);

describe("Fechas para el visitante", () => {
  it("la fecha larga se escribe como en Intl", () => {
    const intl = conIntl({ year: "numeric", month: "long", day: "numeric" });
    for (const d of DIAS) expect(formatFechaLarga(d)).toBe(intl.format(d));
  });

  it("el día de la semana, también", () => {
    const intl = conIntl({ weekday: "short" });
    for (const d of DIAS) expect(formatDiaCorto(d)).toBe(intl.format(d));
  });

  it("y la hora, con la medianoche y el mediodía como 12", () => {
    const intl = conIntl({ hour: "2-digit", minute: "2-digit" });
    for (let minutos = 0; minutos < 24 * 60; minutos += 7) {
      const d = new Date(2027, 0, 1, 0, minutos);
      expect(formatHora(d)).toBe(intl.format(d));
    }
  });
});
