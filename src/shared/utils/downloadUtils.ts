/**
 * Descarga de archivos generados por la API (Excel, PDF).
 *
 * Estaba copiado tres veces —dos en `AdminPackagesPage`, una en
 * `PackageLookupPanel`— y las copias ya habían divergido: solo la del PDF
 * liberaba el object URL. Las otras dos filtraban un blob por descarga.
 */

/** Texto a nombre de archivo seguro. Vacío o sin letras cae al respaldo. */
import { aTexto } from "./aTexto";

export const slugify = (texto: unknown, respaldo = "archivo"): string =>
  aTexto(texto)
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .substring(0, 80) || respaldo;

/** Dispara la descarga de un blob con el nombre dado. */
export const descargarBlob = (datos: BlobPart, nombreArchivo: string): void => {
  const url = window.URL.createObjectURL(new Blob([datos]));
  const enlace = document.createElement("a");
  enlace.href = url;
  enlace.setAttribute("download", nombreArchivo);
  document.body.appendChild(enlace);
  enlace.click();
  enlace.remove();
  window.URL.revokeObjectURL(url);
};
