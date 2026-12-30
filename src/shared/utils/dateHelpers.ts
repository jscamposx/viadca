export const formatDateForBackend = (date?: Date | string | null): string => {
  if (!date) return "";

  if (typeof date === "string" && /^\d{4}-\d{2}-\d{2}$/.test(date)) {
    return date;
  }

  try {
    if (typeof date === "string" && date.includes("T")) {
      return date.split("T")[0] ?? "";
    }

    if (date instanceof Date) {
      const year = date.getFullYear();
      const month = String(date.getMonth() + 1).padStart(2, "0");
      const day = String(date.getDate()).padStart(2, "0");
      return `${year}-${month}-${day}`;
    }

    console.warn("⚠️ Formato de fecha no reconocido:", date);
    return "";
  } catch (error) {
    console.error("❌ Error al formatear fecha:", date, error);
    return "";
  }
};

export const formatDateForInput = (dateString?: string | null): string => {
  if (!dateString) return "";

  try {
    if (dateString.includes("T")) {
      return dateString.split("T")[0] ?? "";
    }

    if (/^\d{4}-\d{2}-\d{2}$/.test(dateString)) {
      return dateString;
    }

    const date = new Date(dateString);
    if (!isNaN(date.getTime())) {
      return date.toISOString().split("T")[0] ?? "";
    }

    return "";
  } catch (error) {
    console.error("❌ Error al formatear fecha para input:", dateString, error);
    return "";
  }
};

export const isValidDate = (dateString?: string | null): boolean => {
  if (!dateString || typeof dateString !== "string") return false;

  try {
    const date = new Date(dateString);
    return !isNaN(date.getTime());
  } catch {
    return false;
  }
};

export const isValidISODate = (dateString?: string | null): boolean => {
  if (!dateString || typeof dateString !== "string") return false;

  const regex = /^\d{4}-\d{2}-\d{2}$/;
  if (!regex.test(dateString)) return false;

  const date = new Date(dateString);
  return !isNaN(date.getTime());
};

export const validateDateRange = (
  fechaInicio?: string | null,
  fechaFin?: string | null,
): boolean => {
  if (!fechaInicio || !fechaFin) return false;

  try {
    const inicio = new Date(fechaInicio);
    const fin = new Date(fechaFin);

    if (isNaN(inicio.getTime()) || isNaN(fin.getTime())) {
      return false;
    }

    return fin > inicio;
  } catch {
    return false;
  }
};

export const getDateValidationError = (
  fechaInicio?: string | null,
  fechaFin?: string | null,
): string | null => {
  if (!fechaInicio || !fechaInicio.trim()) {
    return "La fecha de inicio es obligatoria";
  }

  if (!fechaFin || !fechaFin.trim()) {
    return "La fecha de fin es obligatoria";
  }

  if (!isValidISODate(fechaInicio)) {
    return "La fecha de inicio no tiene un formato válido (YYYY-MM-DD)";
  }

  if (!isValidISODate(fechaFin)) {
    return "La fecha de fin no tiene un formato válido (YYYY-MM-DD)";
  }

  if (!validateDateRange(fechaInicio, fechaFin)) {
    return "La fecha de fin debe ser posterior a la fecha de inicio";
  }

  return null;
};

export const formatDateForDisplay = (dateString?: string | null): string => {
  if (!dateString) return "";

  try {
    const [year, month, day] = dateString.split("-");
    return `${day}/${month}/${year}`;
  } catch {
    return dateString;
  }
};

/*
  Las fechas que lee el visitante se escriben a mano, y no con `Intl`, por lo
  mismo que `formatPrecio`. Las pruebas las comparan con `Intl`.
*/
const MESES = [
  "enero",
  "febrero",
  "marzo",
  "abril",
  "mayo",
  "junio",
  "julio",
  "agosto",
  "septiembre",
  "octubre",
  "noviembre",
  "diciembre",
];
const DIAS = ["dom", "lun", "mar", "mié", "jue", "vie", "sáb"];

/** `1 de mayo de 2027`. */
export const formatFechaLarga = (fecha: Date): string =>
  `${fecha.getDate()} de ${MESES[fecha.getMonth()]} de ${fecha.getFullYear()}`;

/** `mié`. */
export const formatDiaCorto = (fecha: Date): string =>
  DIAS[fecha.getDay()] ?? "";

/** `05:30 p.m.`. */
export const formatHora = (fecha: Date): string => {
  const dosCifras = (n: number) => String(n).padStart(2, "0");
  const horas = fecha.getHours();
  return `${dosCifras(horas % 12 || 12)}:${dosCifras(fecha.getMinutes())} ${horas < 12 ? "a.m." : "p.m."}`;
};

export const getDateDuration = (
  fechaInicio?: string | null,
  fechaFin?: string | null,
): number => {
  if (!fechaInicio || !fechaFin) return 0;

  try {
    const inicio = new Date(fechaInicio);
    const fin = new Date(fechaFin);

    if (isNaN(inicio.getTime()) || isNaN(fin.getTime())) {
      return 0;
    }

    const diffTime = Math.abs(fin.getTime() - inicio.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    return diffDays;
  } catch {
    return 0;
  }
};
