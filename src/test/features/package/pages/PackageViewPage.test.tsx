import { act, fireEvent, render, screen } from "@testing-library/react";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from "vite-plus/test";

import PackageViewPage from "@/features/package/pages/PackageViewPage";

/**
 * Qué lleva la ficha, en qué orden entra y qué la vuelve a calcular.
 *
 * La posición del scroll cambia en cada fotograma. Mientras vivía en la página,
 * cada cambio recalculaba la ficha entera: el mapa, los precios y los iconos.
 */
const rastro = vi.hoisted(() => ({ scroll: undefined as number | undefined }));
const consulta = vi.hoisted(() => ({ error: null as string | null }));
const contenido = vi.hoisted(() => vi.fn());
/** Pulsar la segunda foto de cada carrusel, por el texto que enseña sin fotos. */
const ampliar = vi.hoisted((): Record<string, () => void> => ({}));

vi.mock("@/app/rastro", async (original) => ({
  ...(await original<typeof import("@/app/rastro")>()),
  indiceActual: () => 3,
  scrollDe: (indice: number) => (indice === 3 ? rastro.scroll : undefined),
}));
/** Siempre el mismo objeto, como lo da la caché: si no, `memo` no serviría de nada. */
const paquete = vi.hoisted(() => ({
  titulo: "Caribe a tu ritmo",
  codigoUrl: "L7hki",
  activo: true,
  precio_total: "51900",
  moneda: "MXN",
  destinos: [{ ciudad: "Cancún", destino_lat: 21.1, destino_lng: -86.8 }],
  itinerarios: [{ dia_numero: 1, descripcion: "Llegada" }],
  hotel: {
    nombre: "Hotel Coral",
    estrellas: 5,
    imagenes: ["cuarto", "alberca"].map((n) => ({
      url: `https://fotos.test/${n}.jpg`,
    })),
  },
  notas: "Trae bloqueador",
  requisitos: "Identificación oficial",
  incluye: "Vuelo redondo",
  no_incluye: "Propinas",
  imagenes: ["uno", "dos", "tres"].map((n) => ({
    url: `https://fotos.test/${n}.jpg`,
  })),
}));
vi.mock("@/features/package/hooks/usePackage", () => ({
  usePackage: () => ({
    paquete,
    loading: false,
    error: consulta.error,
    accessDenied: false,
    refetch: vi.fn(),
  }),
}));
const contacto = vi.hoisted(() => ({ whatsapp: "+52 618 109 8565" }));
vi.mock("@/shared/hooks/useContactInfo", () => ({
  useContactInfo: () => ({ contactInfo: contacto, loading: false }),
}));
vi.mock("@/features/package/components/ImageCarousel", () => ({
  default: ({
    emptyStateTitle,
    onRequestFullscreen,
  }: {
    emptyStateTitle: string;
    onRequestFullscreen: (foto: number) => void;
  }) => {
    ampliar[emptyStateTitle] = () => onRequestFullscreen(1);
    return null;
  },
}));
vi.mock("@/features/package/components/WeatherForecast", () => ({
  default: () => null,
}));
vi.mock("@/features/package/components/RouteMapDeferred", () => ({
  default: () => <p>mapa</p>,
}));
vi.mock("@/features/package/components/PackageInfo", () => ({
  default: () => {
    contenido();
    return <p>información</p>;
  },
}));
vi.mock("@/features/package/components/RecommendedPackages", () => ({
  default: () => <p>recomendados</p>,
}));
vi.mock("@/shared/components/ui/TrustBar", () => ({ default: () => null }));
vi.mock("@/app/layout/Footer", () => ({ default: () => <p>pie</p> }));

const ficha = () => (
  <BrowserRouter useTransitions={false}>
    <Routes>
      <Route path="/paquetes/:url" element={<PackageViewPage />} />
    </Routes>
  </BrowserRouter>
);
const abrir = () => render(ficha());

beforeEach(() => {
  window.history.replaceState(null, "", "/paquetes/L7hki");
  rastro.scroll = undefined;
  consulta.error = null;
  contenido.mockReset();
  vi.useFakeTimers();
});
afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  Reflect.deleteProperty(navigator, "clipboard");
});

const bajarA = (y: number) => {
  vi.spyOn(window, "scrollY", "get").mockReturnValue(y);
  fireEvent.scroll(window);
};

describe("Qué lleva la ficha", () => {
  it("todas las secciones del paquete, en orden", () => {
    rastro.scroll = 800;
    abrir();
    const titulares = screen.getByRole("main").querySelectorAll("h2, h3");
    expect(
      [...titulares]
        .filter((t) => !t.closest("aside"))
        .map((t) => t.textContent),
    ).toEqual([
      "Información del Paquete",
      "Pronóstico del Clima",
      "Ruta del Viaje",
      "Itinerario Detallado",
      "Día 1",
      "Tu Alojamiento",
      "Hotel Coral",
      "Notas Importantes",
      "Requisitos",
      "¿Qué Incluye?",
      "No Incluye",
    ]);
    expect(screen.getByText("mapa")).toBeInTheDocument();
  });

  it("la barra, que comparte el enlace", () => {
    const copiar = vi.fn(() => Promise.resolve());
    Object.defineProperty(navigator, "clipboard", {
      configurable: true,
      value: { writeText: copiar },
    });
    abrir();
    fireEvent.click(screen.getByRole("button", { name: "Compartir paquete" }));
    expect(copiar).toHaveBeenCalledWith(window.location.href);
  });

  it.each([
    [
      "en un escritorio la portada se mueve al bajar",
      false,
      "translateY(60px)",
    ],
    ["en un teléfono se queda quieta", true, ""],
  ])("%s", (_, telefono, movimiento) => {
    vi.stubGlobal("matchMedia", (consulta: string) => ({
      matches: telefono && consulta === "(max-width: 767px)",
      addEventListener: () => {},
      removeEventListener: () => {},
    }));
    abrir();
    bajarA(300);
    const portada = screen.getByRole("main").firstElementChild as HTMLElement;
    expect(portada.style.transform).toBe(movimiento);
  });
});

describe("La ficha no se vuelve a calcular entera", () => {
  it("al bajar", () => {
    rastro.scroll = 800;
    abrir();
    const alAbrir = contenido.mock.calls.length;
    for (const y of [40, 150, 900]) bajarA(y);
    expect(contenido).toHaveBeenCalledTimes(alAbrir);
  });

  it("al abrir una foto y pasar a otra, que cambian la dirección", () => {
    rastro.scroll = 800;
    abrir();
    const alAbrir = contenido.mock.calls.length;
    // Si se reescribiera el `<head>`, volvería el título. Lleva la hora, así que
    // hay que moverla: con el reloj parado saldría igual y no se vería.
    document.title = "sin tocar";
    act(() => void vi.advanceTimersByTime(1000));
    act(() => ampliar["Sin fotos del paquete"]!());
    fireEvent.keyDown(document, { key: "ArrowRight" });
    expect(window.location.search).toBe("?foto=3");
    expect(contenido).toHaveBeenCalledTimes(alAbrir);
    expect(document.title).toBe("sin tocar");
  });
});

describe("El favorito", () => {
  const corazon = () => screen.queryByRole("button", { name: /favoritos/ });

  it("se marca y se desmarca, y lo anuncia", () => {
    abrir();
    expect(corazon()).toHaveAttribute("aria-pressed", "false");
    fireEvent.click(corazon()!);
    expect(corazon()).toHaveAttribute("aria-pressed", "true");
    expect(corazon()).toHaveAccessibleName("Quitar de favoritos");
    fireEvent.click(corazon()!);
    expect(corazon()).toHaveAttribute("aria-pressed", "false");
  });

  it("sigue marcado si la ficha se quita y vuelve", () => {
    const { rerender } = abrir();
    fireEvent.click(corazon()!);
    consulta.error = "Ya no existe";
    rerender(ficha());
    expect(corazon()).toBeNull();
    consulta.error = null;
    rerender(ficha());
    expect(corazon()).toHaveAttribute("aria-pressed", "true");
  });
});

describe("El visor de fotos", () => {
  it.each([
    ["el de la portada", "Sin fotos del paquete", "dos.jpg"],
    ["el del hotel", "Sin fotos del hotel", "alberca.jpg"],
  ])("%s abre en la que se está viendo", (_, carrusel, archivo) => {
    rastro.scroll = 800;
    abrir();
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    act(() => ampliar[carrusel]!());
    const foto = screen.getByRole("dialog").querySelector("img");
    expect(foto?.src).toContain(archivo);
  });
});

describe("Cómo entra la ficha", () => {
  const puesto = (texto: string) => screen.queryByText(texto) !== null;

  it("en una visita, por tandas: la portada y la primera sección delante", () => {
    abrir();
    expect(screen.getByRole("heading", { level: 1 })).toBeInTheDocument();
    expect(puesto("información")).toBe(true);
    expect(puesto("Vuelo redondo")).toBe(false);

    // La tarjeta del precio va detrás de todas las secciones: en un teléfono
    // está debajo de ellas, y si entra antes salta con cada una que llega.
    const partes = {
      secciones: () => screen.queryByText("Vuelo redondo"),
      precio: () => screen.queryByRole("complementary"),
      recomendados: () => screen.queryByText("recomendados"),
      pie: () => screen.queryByText("pie"),
    };
    const orden: string[] = [];
    for (let i = 0; i < 20; i++) {
      act(() => {
        vi.advanceTimersToNextFrame();
        vi.advanceTimersByTime(1);
      });
      const nuevas = Object.entries(partes)
        .filter(([parte, buscar]) => !orden.includes(parte) && buscar())
        .map(([parte]) => parte);
      expect(nuevas.length).toBeLessThan(2);
      orden.push(...nuevas);
    }
    expect(orden).toEqual(Object.keys(partes));
  });

  it("si se pulsa Fin nada más abrirla, entera en el acto", () => {
    abrir();
    fireEvent.keyDown(window, { key: "End" });
    expect(puesto("pie")).toBe(true);
  });

  it("al volver a una que se dejó a medias, toda de golpe", () => {
    rastro.scroll = 800;
    abrir();
    expect(puesto("Vuelo redondo")).toBe(true);
    expect(puesto("pie")).toBe(true);
  });
});

describe("Pedir información por WhatsApp", () => {
  it("todos los botones mandan el mismo mensaje, con el viaje y su código", () => {
    rastro.scroll = 800;
    const abierta = vi.spyOn(window, "open").mockReturnValue(null);
    abrir();
    const botones = screen
      .getAllByRole("button")
      .filter((b) => /reserv|whatsapp/i.test(b.ariaLabel ?? b.textContent));
    expect(botones.length).toBeGreaterThan(1);
    for (const boton of botones) fireEvent.click(boton);

    const mensajes = abierta.mock.calls.map(([url]) =>
      new URL(String(url)).searchParams.get("text"),
    );
    expect(mensajes).toHaveLength(botones.length);
    expect(new Set(mensajes).size).toBe(1);
    expect(mensajes[0]).toContain('"Caribe a tu ritmo" (código L7hki)');
  });
});
