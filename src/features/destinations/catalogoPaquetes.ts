import type { PaqueteDeCatalogo } from "@/features/package";
import { aTexto } from "@/shared/utils/aTexto";
import { sanitizeMoneda } from "@/shared/utils/priceUtils";
import type { MonedaSoportada } from "@/shared/utils/priceUtils";

/**
 * El catálogo de `/paquetes` como funciones puras.
 *
 * Todo el listado se filtra en el cliente (el backend sirve el catálogo
 * público entero de una vez). Lo caro de filtrar no es comparar, es
 * **preparar**: normalizar acentos, armar el texto buscable, deducir el país.
 * Antes eso se rehacía en cada tecla para cada paquete; ahora se hace una vez
 * por respuesta de la API en `indexarPaquete`, y teclear solo compara cadenas
 * ya hechas.
 */

/** Un paquete con todo lo que el filtro y la tarjeta necesitan ya calculado. */
export type PaqueteIndexado = {
  paquete: PaqueteDeCatalogo;
  /** Clave estable para React. */
  clave: string;
  /** Título y destinos sin acentos ni puntuación: lo que la búsqueda compara. */
  texto: string;
  /** El destino principal legible: "Roma Capitale, Italia". */
  destino: string;
  /** Cuántos destinos más recorre, además del principal. */
  destinosExtra: number;
  esMexico: boolean;
  tipo: string;
  continente: string;
  /** `null` si el backend no manda un número utilizable. */
  precio: number | null;
  moneda: MonedaSoportada;
  dias: number | null;
  enOferta: boolean;
  favorito: boolean;
};

/** Minúsculas y sin diacríticos: "Perú" y "peru" tienen que encontrarse. */
export const normalizar = (texto: string) =>
  texto
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();

/** Palabras sueltas con un espacio a cada lado, para comparar por palabra. */
const enPalabras = (texto: string) =>
  ` ${normalizar(texto)
    .split(/[^\p{L}\p{N}]+/u)
    .filter(Boolean)
    .join(" ")} `;

const aNumero = (valor: unknown): number | null => {
  if (valor === null || valor === undefined || valor === "") return null;
  const n = Number(valor);
  return Number.isFinite(n) ? n : null;
};

const primerTramo = (texto: string) => texto.split(",")[0]?.trim() ?? "";

const NOMBRES_DE_MEXICO = new Set(["mexico", "mejico"]);

/**
 * El país del paquete, del dato más fiable al menos fiable: el del primer
 * destino, el de cualquier destino, y por último la cola de
 * `destinos_nombres` ("Cancún, Quintana Roo, México").
 */
const paisDe = (p: PaqueteDeCatalogo): string => {
  const directo = aTexto(p.destinos?.[0]?.pais) || aTexto(p.destino_pais);
  if (directo.trim()) return directo.trim();
  const otro = (p.destinos ?? [])
    .map((d) => aTexto(d.pais).trim())
    .find(Boolean);
  if (otro) return otro;
  const nombres = aTexto(p.destinos_nombres);
  if (nombres.includes(",")) {
    const ultimo = nombres
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean)
      .at(-1);
    if (ultimo) return ultimo;
  }
  return "";
};

/**
 * El destino como se lee en una tarjeta.
 *
 * Los datos reales vienen sucios: la ciudad llega como "Roma Capitale, Lacio,
 * Italia" con el estado repetido aparte. Se toma el primer tramo de la ciudad
 * y se le añade el país si no lo repite.
 */
const destinoDe = (p: PaqueteDeCatalogo, pais: string): string => {
  const d0 = p.destinos?.[0];
  const ciudad = primerTramo(
    aTexto(d0?.ciudad) ||
      aTexto(d0?.destino) ||
      aTexto(d0?.estado) ||
      aTexto(p.destino_ciudad) ||
      aTexto(p.destino) ||
      aTexto(p.destinos_nombres),
  );
  if (ciudad && pais && normalizar(ciudad) !== normalizar(pais)) {
    return `${ciudad}, ${pais}`;
  }
  return ciudad || pais;
};

const tipoDe = (p: PaqueteDeCatalogo) =>
  (
    aTexto(p.tipo_producto) ||
    aTexto(p.tipo) ||
    aTexto(p.mayoristas_tipos?.[0])
  ).trim();

export const indexarPaquete = (
  paquete: PaqueteDeCatalogo,
  posicion: number,
): PaqueteIndexado => {
  const pais = paisDe(paquete);
  const destinos = paquete.destinos ?? [];
  const textoDeDestinos = destinos
    .map(
      (d) =>
        `${aTexto(d.ciudad)} ${aTexto(d.estado)} ${aTexto(d.pais)} ${aTexto(d.destino)}`,
    )
    .join(" ");

  return {
    paquete,
    clave:
      aTexto(paquete.codigoUrl) || aTexto(paquete.id) || `paquete-${posicion}`,
    texto: enPalabras(
      [
        aTexto(paquete.titulo),
        aTexto(paquete.destino),
        aTexto(paquete.destinos_nombres),
        textoDeDestinos,
        pais,
      ].join(" "),
    ),
    destino: destinoDe(paquete, pais),
    destinosExtra: Math.max(destinos.length - 1, 0),
    esMexico: NOMBRES_DE_MEXICO.has(normalizar(pais)),
    tipo: tipoDe(paquete),
    continente: aTexto(paquete.continente).trim(),
    precio: aNumero(paquete.precio_total),
    moneda: sanitizeMoneda(paquete.moneda),
    dias: aNumero(paquete.duracion_dias),
    enOferta: Boolean(aNumero(paquete.precio_descuento) || paquete.en_oferta),
    favorito: Boolean(paquete.favorito),
  };
};

/* ---------------------------------------------------------------- filtros */

export const CATEGORIAS = [
  { value: "todos", label: "Todos" },
  { value: "ofertas", label: "Ofertas" },
  { value: "mexico", label: "México" },
  { value: "internacionales", label: "Internacionales" },
  { value: "cortos", label: "Escapadas (≤ 5 días)" },
  { value: "larga", label: "Largos (10+ días)" },
] as const;

export type Categoria = (typeof CATEGORIAS)[number]["value"];

const CUMPLE_CATEGORIA: Record<Categoria, (p: PaqueteIndexado) => boolean> = {
  todos: () => true,
  ofertas: (p) => p.enOferta,
  mexico: (p) => p.esMexico,
  internacionales: (p) => !p.esMexico,
  cortos: (p) => p.dias !== null && p.dias > 0 && p.dias <= 5,
  larga: (p) => p.dias !== null && p.dias >= 10,
};

/** Una categoría desconocida en la URL (un enlace viejo) cuenta como "todos". */
export const aCategoria = (valor: string): Categoria =>
  CATEGORIAS.find((c) => c.value === valor)?.value ?? "todos";

/** El orden también es el de la lista al ordenar por precio. */
export const MONEDAS: readonly MonedaSoportada[] = ["MXN", "USD"];

export type FiltrosDeCatalogo = {
  /** Un rango de precio siempre va con su moneda (ver `normalizarFiltros`). */
  moneda?: MonedaSoportada;
  minPrecio?: number;
  maxPrecio?: number;
  minDuracion?: number;
  maxDuracion?: number;
  tipos?: string[];
  continentes?: string[];
};

export const hayRangoDePrecio = (f: FiltrosDeCatalogo) =>
  f.minPrecio !== undefined || f.maxPrecio !== undefined;

/**
 * Los filtros leídos de la URL, con la moneda validada.
 *
 * 1,640 USD no es más barato que 41,769 MXN, y sin tipo de cambio no se
 * pueden comparar: un rango solo tiene sentido dentro de una moneda. Un
 * enlace con rango y sin moneda se lee en pesos.
 */
export const normalizarFiltros = ({
  moneda: cruda,
  ...resto
}: Omit<FiltrosDeCatalogo, "moneda"> & {
  moneda?: string;
}): FiltrosDeCatalogo => {
  const moneda =
    MONEDAS.find((m) => m === cruda) ??
    (hayRangoDePrecio(resto) ? "MXN" : undefined);
  return moneda ? { ...resto, moneda } : resto;
};

/** El rango de precio y su moneda cuentan como un solo filtro. */
export const contarFiltros = (f: FiltrosDeCatalogo) =>
  [
    f.moneda,
    f.minDuracion ?? f.maxDuracion,
    ...(f.tipos ?? []),
    ...(f.continentes ?? []),
  ].filter((v) => v !== undefined).length;

/** Búsqueda y filtros del panel, sin la categoría. */
export const filtrarPaquetes = (
  paquetes: PaqueteIndexado[],
  busqueda: string,
  filtros: FiltrosDeCatalogo,
): PaqueteIndexado[] => {
  // Cada palabra tiene que aparecer, en cualquier orden: "europa semana"
  // encuentra "Eco Europa Semana Santa".
  const palabras = enPalabras(busqueda).split(" ").filter(Boolean);
  const tipos = (filtros.tipos ?? []).map(normalizar);
  const continentes = filtros.continentes ?? [];
  const { moneda, minPrecio, maxPrecio, minDuracion, maxDuracion } = filtros;

  const encontrados = paquetes.filter((p) => {
    // Por el principio de la palabra, para que sirva a medio teclear.
    if (palabras.some((w) => !p.texto.includes(` ${w}`))) return false;
    if (moneda && p.moneda !== moneda) return false;
    // Un paquete sin precio o sin duración no puede cumplir un rango sobre
    // ese dato, pero sí aparece cuando no hay rango.
    if (minPrecio !== undefined && (p.precio === null || p.precio < minPrecio))
      return false;
    if (maxPrecio !== undefined && (p.precio === null || p.precio > maxPrecio))
      return false;
    if (minDuracion !== undefined && (p.dias === null || p.dias < minDuracion))
      return false;
    if (maxDuracion !== undefined && (p.dias === null || p.dias > maxDuracion))
      return false;
    if (tipos.length && !tipos.some((t) => normalizar(p.tipo).includes(t)))
      return false;
    if (continentes.length && !continentes.includes(p.continente)) return false;
    return true;
  });
  if (!palabras.length) return encontrados;

  // Las palabras completas primero: "peru" también es el principio de
  // "Perugia", y quien busca Perú no quiere ver Italia antes.
  const exacto = (p: PaqueteIndexado) =>
    palabras.every((w) => p.texto.includes(` ${w} `));
  return [
    ...encontrados.filter(exacto),
    ...encontrados.filter((p) => !exacto(p)),
  ];
};

export const filtrarPorCategoria = (
  paquetes: PaqueteIndexado[],
  categoria: Categoria,
) =>
  categoria === "todos"
    ? paquetes
    : paquetes.filter(CUMPLE_CATEGORIA[categoria]);

/** Cuántos paquetes caen en cada categoría, sobre lo ya buscado y filtrado. */
export const contarPorCategoria = (
  paquetes: PaqueteIndexado[],
): Record<Categoria, number> => {
  const cuentas = {} as Record<Categoria, number>;
  for (const { value } of CATEGORIAS) {
    cuentas[value] = paquetes.filter(CUMPLE_CATEGORIA[value]).length;
  }
  return cuentas;
};

/* ------------------------------------------------------------------ orden */

export const ORDENES = [
  { value: "recomendados", label: "Recomendados" },
  { value: "precio-asc", label: "Precio: menor a mayor" },
  { value: "precio-desc", label: "Precio: mayor a menor" },
  { value: "duracion-asc", label: "Duración: más cortos" },
  { value: "duracion-desc", label: "Duración: más largos" },
] as const;

export type Orden = (typeof ORDENES)[number]["value"];

export const aOrden = (valor: string): Orden =>
  ORDENES.find((o) => o.value === valor)?.value ?? "recomendados";

/** Lo que no tiene el dato va al final en los dos sentidos. */
const porDato =
  (dato: (p: PaqueteIndexado) => number | null, sentido: 1 | -1) =>
  (a: PaqueteIndexado, b: PaqueteIndexado) => {
    const x = dato(a);
    const y = dato(b);
    if (x === null) return y === null ? 0 : 1;
    if (y === null) return -1;
    return (x - y) * sentido;
  };

/** Por precio dentro de cada moneda: primero todos los MXN, luego los USD. */
const porPrecio = (sentido: 1 | -1) => {
  const comparar = porDato((p) => p.precio, sentido);
  return (a: PaqueteIndexado, b: PaqueteIndexado) =>
    a.precio === null || b.precio === null || a.moneda === b.moneda
      ? comparar(a, b)
      : MONEDAS.indexOf(a.moneda) - MONEDAS.indexOf(b.moneda);
};

const COMPARADORES: Record<
  Orden,
  (a: PaqueteIndexado, b: PaqueteIndexado) => number
> = {
  // Los favoritos del equipo primero; el resto, en el orden de la API.
  recomendados: (a, b) => Number(b.favorito) - Number(a.favorito),
  "precio-asc": porPrecio(1),
  "precio-desc": porPrecio(-1),
  "duracion-asc": porDato((p) => p.dias, 1),
  "duracion-desc": porDato((p) => p.dias, -1),
};

/** No muta, y `sort` es estable: los empates conservan el orden de la API. */
export const ordenarPaquetes = (paquetes: PaqueteIndexado[], orden: Orden) =>
  [...paquetes].sort(COMPARADORES[orden]);

/* ----------------------------------------------- opciones del panel */

const unicos = (valores: string[]) =>
  [...new Set(valores.filter(Boolean))].sort((a, b) =>
    a.localeCompare(b, "es"),
  );

export const monedasDe = (paquetes: PaqueteIndexado[]) =>
  MONEDAS.filter((m) => paquetes.some((p) => p.moneda === m));

export type OpcionesDeCatalogo = {
  monedas: MonedaSoportada[];
  tipos: string[];
  continentes: string[];
};

/**
 * Los tipos y continentes que existen de verdad en el catálogo.
 *
 * El panel ofrecía una lista fija de ocho tipos y cinco continentes, y el
 * listado público **no manda ninguno de los dos campos**: elegir cualquiera
 * dejaba la página vacía. Ahora se ofrece lo que hay, y un grupo sin
 * opciones no se pinta.
 */
export const opcionesDisponibles = (
  paquetes: PaqueteIndexado[],
): OpcionesDeCatalogo => ({
  monedas: monedasDe(paquetes),
  tipos: unicos(paquetes.map((p) => p.tipo)),
  continentes: unicos(paquetes.map((p) => p.continente)),
});
