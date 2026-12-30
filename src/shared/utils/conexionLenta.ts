/** Con una red lenta o el ahorro de datos puesto no se descarga nada de más. */
export const conexionLenta = () => {
  const conexion = (
    navigator as Navigator & {
      connection?: { saveData?: boolean; effectiveType?: string };
    }
  ).connection;
  return (
    conexion?.saveData === true ||
    ["slow-2g", "2g", "3g"].includes(conexion?.effectiveType ?? "")
  );
};
