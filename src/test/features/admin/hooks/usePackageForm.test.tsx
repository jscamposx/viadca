import { StrictMode } from "react";
import { MemoryRouter } from "react-router-dom";
import { act, renderHook } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vite-plus/test";
import type { RenderHookResult } from "@testing-library/react";
import type { Path, PathValue } from "react-hook-form";
import type { DatosDeFormularioDePaquete } from "@/features/admin/packageFormTypes";
import type { PaqueteDetallado } from "@/features/package";
import type { ErrorDeValidacion } from "@/features/admin/hooks/usePackageSubmit";

// Los parametros van declarados: sin ellos `mock.calls[0]` es una tupla
// vacia y leer el payload es un error de tipo.
const actualizarPaquete = vi.fn(
  (_id?: unknown, _payload?: Record<string, unknown>) => undefined,
);
const crearPaquete = vi.fn((_payload?: Record<string, unknown>) => ({
  data: { id: "nuevo-1" },
}));

vi.mock("@/shared/api", () => ({
  default: {
    packages: {
      updatePaquete: (id?: unknown, payload?: Record<string, unknown>) =>
        actualizarPaquete(id, payload),
      createPaquete: (payload?: Record<string, unknown>) =>
        crearPaquete(payload),
    },
  },
}));

vi.mock("@/shared/services/cloudinaryService", () => ({
  default: { uploadImage: vi.fn() },
  cloudinaryService: { uploadImage: vi.fn() },
}));

vi.mock("@/shared/services/geocodingService", () => ({
  reverseGeocode: vi.fn(),
}));

const navegar = vi.fn();
vi.mock("react-router-dom", async () => ({
  ...(await vi.importActual("react-router-dom")),
  useNavigate: () => navegar,
}));

const { usePackageForm } =
  await import("@/features/admin/hooks/usePackageForm");

/**
 * El hook compuesto, bajo StrictMode.
 *
 * Son pruebas de costura, no de cobertura: que la hidratación rellene,
 * que el cambio de un campo no pise los demás, que la validación pare
 * antes de la red, y que crear mande el payload que el backend espera.
 * Es la única verificación posible del panel sin credenciales.
 */

const PAQUETE_VALIDO = {
  titulo: "Cancún todo incluido",
  origen: "Durango, México",
  origen_lat: 24.0277,
  origen_lng: -104.6532,
  fecha_inicio: "2027-01-10",
  fecha_fin: "2027-01-17",
  precio_total: "15999",
  destino: "Cancún, México",
  destino_ciudad: "Cancún",
  destino_pais: "México",
  destino_lat: 21.16,
  destino_lng: -86.85,
  mayoristasIds: [],
  // El backend siempre manda estos tres. Si faltan, el mapeo los rellena
  // por defecto y el primer guardado los ve como cambio: comportamiento
  // de siempre, pero por eso el fixture tiene que ser completo.
  activo: true,
  esPublico: true,
  favorito: false,
};

/** El `result` de `renderHook`, para no repetir el tipo en cada ayudante. */
type Montado = RenderHookResult<
  ReturnType<typeof usePackageForm>,
  unknown
>["result"];

const montar = (paquete: PaqueteDetallado | null = null) =>
  renderHook(() => usePackageForm(paquete), {
    wrapper: ({ children }) => (
      <StrictMode>
        <MemoryRouter>{children}</MemoryRouter>
      </StrictMode>
    ),
  });

// Escribir un campo es lo que hace un subformulario registrado: los
// nueve lo hacen por React Hook Form, no por un `onChange` del hook.
const cambiar = <K extends Path<DatosDeFormularioDePaquete>>(
  result: Montado,
  name: K,
  value: PathValue<DatosDeFormularioDePaquete, K>,
) => act(() => result.current.form.setValue(name, value));

const enviar = async (
  result: Montado,
  avisar?: (mensaje: string, tipo?: string) => void,
): Promise<ErrorDeValidacion | null> => {
  let error: ErrorDeValidacion | null = null;
  await act(async () => {
    try {
      await result.current.handleSubmit({ preventDefault: () => {} }, avisar);
    } catch (e) {
      error = e as ErrorDeValidacion;
    }
  });
  return error;
};

beforeEach(() => {
  vi.clearAllMocks();
  crearPaquete.mockResolvedValue({ data: { id: "nuevo-1" } });
  actualizarPaquete.mockResolvedValue(undefined);
});

describe("usePackageForm", () => {
  it("arranca vacío, con Durango como origen por defecto", () => {
    const { result } = montar();
    expect(result.current.formData.titulo).toBe("");
    expect(result.current.formData.origen).toBe("Durango, México");
    expect(result.current.selectionMode).toBe("destino");
  });

  it("devuelve las 19 claves que espera NewPackagePage", () => {
    const { result } = montar();
    expect(Object.keys(result.current).sort()).toEqual(
      [
        "currentPatchPayload",
        "destination",
        "formData",
        "form",
        "handleAddDestination",
        "handleHotelSelected",
        "handleImagesChange",
        "handlePlaceSelected",
        "handleRemoveDestination",
        "handleSubmit",
        "handleUpdateDestination",
        "hotelImagesProgress",
        "onMapClick",
        "origin",
        "searchValue",
        "selectionMode",
        "setFormData",
        "setSearchValue",
        "setSelectionMode",
      ].sort(),
    );
  });

  it("hidrata desde el paquete que se edita", () => {
    const { result } = montar({
      ...PAQUETE_VALIDO,
      id: "pkg-1",
      destinos: [
        {
          ciudad: "Cancún",
          pais: "México",
          destino_lat: 21.16,
          destino_lng: -86.85,
        },
      ],
      itinerarios: [{ dia_numero: 1, descripcion: "Llegada" }],
    });
    expect(result.current.formData.titulo).toBe("Cancún todo incluido");
    expect(result.current.formData.destino).toBe("Cancún, México");
    expect(result.current.formData.itinerario_texto).toBe("DÍA 1: Llegada");
    expect(result.current.searchValue).toBe("Cancún, México");
  });

  it("cambiar un campo no pisa los demás", () => {
    const { result } = montar();
    cambiar(result, "titulo", "Mazatlán");
    cambiar(result, "precio_total", "9000");
    expect(result.current.formData.titulo).toBe("Mazatlán");
    expect(result.current.formData.precio_total).toBe("9000");
  });

  it("un formulario vacío no llega a la red y marca los campos", async () => {
    const { result } = montar();
    const avisar = vi.fn();
    const error = await enviar(result, avisar);

    expect(crearPaquete).not.toHaveBeenCalled();
    expect(error?.isValidationError).toBe(true);
    expect(error?.validationMap.titulo).toBe("El título no puede estar vacío");
    // Latitud y longitud dan el mismo mensaje: se enseña una vez.
    expect(
      error?.validationErrors.filter(
        (m) => m === "Selecciona el destino en el mapa",
      ),
    ).toHaveLength(1);
    expect(avisar).toHaveBeenCalledWith(expect.any(String), "error");
  });

  it("no envía mientras una imagen sigue subiendo", async () => {
    const { result } = montar();
    act(() =>
      result.current.handleImagesChange([{ id: "a", status: "uploading" }]),
    );
    const avisar = vi.fn();
    const error = await enviar(result, avisar);

    expect(crearPaquete).not.toHaveBeenCalled();
    expect(error?.message).toMatch(/Espera a que terminen de subir 1/);
    expect(avisar).toHaveBeenCalledWith(expect.any(String), "warning");
  });

  it("crea con el payload que espera el backend y navega de vuelta", async () => {
    const { result } = montar();
    act(() => result.current.setFormData((p) => ({ ...p, ...PAQUETE_VALIDO })));
    expect(await enviar(result, vi.fn())).toBeNull();

    expect(crearPaquete).toHaveBeenCalledTimes(1);
    const payload = crearPaquete.mock.calls[0]?.[0] ?? {};
    expect(payload.precio_total).toBe(15999);
    expect(payload.moneda).toBe("MXN");
    expect(payload.notas).toBeNull();
    expect(payload.destinos).toEqual([
      expect.objectContaining({ ciudad: "Cancún", pais: "México", orden: 1 }),
    ]);
    expect(navegar).toHaveBeenCalled();
  });

  it("un destino sin país se para antes de enviar, con su número", async () => {
    const { result } = montar();
    act(() =>
      result.current.setFormData((p) => ({
        ...p,
        ...PAQUETE_VALIDO,
        destino: "Cancún",
        destino_pais: "",
      })),
    );
    const error = await enviar(result, vi.fn());
    expect(crearPaquete).not.toHaveBeenCalled();
    expect(error?.message).toMatch(/destino #1/);
  });

  it("editar sin cambios no manda PATCH", async () => {
    const paquete = { ...PAQUETE_VALIDO, id: "pkg-1" };
    const { result } = montar(paquete);
    const avisar = vi.fn();
    expect(await enviar(result, avisar)).toBeNull();

    expect(actualizarPaquete).not.toHaveBeenCalled();
    expect(avisar).not.toHaveBeenCalledWith(
      expect.stringContaining("Error"),
      "error",
    );
  });

  it("editar manda solo el campo que cambió", async () => {
    const { result } = montar({ ...PAQUETE_VALIDO, id: "pkg-1" });
    cambiar(result, "titulo", "Cancún en oferta");
    expect(await enviar(result, vi.fn())).toBeNull();

    expect(actualizarPaquete).toHaveBeenCalledTimes(1);
    const [id, payload = {}] = actualizarPaquete.mock.calls[0] ?? [];
    expect(id).toBe("pkg-1");
    expect(payload.titulo).toBe("Cancún en oferta");
    expect(Object.keys(payload)).not.toContain("precio_total");
  });

  it("añadir dos destinos los numera, y quitar uno no desordena", () => {
    const { result } = montar();
    act(() => {
      result.current.handleAddDestination({
        name: "Mérida",
        lat: 20.9,
        lng: -89.6,
      });
      result.current.handleAddDestination({
        name: "Tulum",
        lat: 20.2,
        lng: -87.4,
      });
    });
    expect(
      result.current.formData.additionalDestinations.map((d) => d.name),
    ).toEqual(["Mérida", "Tulum"]);

    act(() => result.current.handleRemoveDestination(0));
    expect(result.current.formData.additionalDestinations).toHaveLength(1);
    expect(result.current.formData.additionalDestinationsDetailed).toHaveLength(
      1,
    );
    expect(
      result.current.formData.additionalDestinationsDetailed[0]!.ciudad,
    ).toBe("Tulum");
  });

  it("no añade dos veces el mismo destino", () => {
    const { result } = montar();
    let primera;
    let segunda;
    act(() => {
      primera = result.current.handleAddDestination({
        name: "Mérida",
        lat: 20.9,
        lng: -89.6,
      });
    });
    act(() => {
      segunda = result.current.handleAddDestination({
        name: "Mérida",
        lat: 20.9,
        lng: -89.6,
      });
    });
    expect(primera).toBe(true);
    expect(segunda).toBe(false);
    expect(result.current.formData.additionalDestinations).toHaveLength(1);
  });

  it("elegir un lugar escribe según el modo de selección", () => {
    const { result } = montar();
    act(() =>
      result.current.handlePlaceSelected({
        lat: 21.16,
        lng: -86.85,
        city: "Cancún",
        country: "México",
        displayName: "Cancún, México",
      }),
    );
    expect(result.current.formData.destino_ciudad).toBe("Cancún");
    expect(result.current.formData.origen).toBe("Durango, México");

    act(() => result.current.setSelectionMode("origen"));
    act(() =>
      result.current.handlePlaceSelected({
        lat: 19.4,
        lng: -99.1,
        city: "CDMX",
        displayName: "Ciudad de México",
      }),
    );
    expect(result.current.formData.origen).toBe("Ciudad de México");
    expect(result.current.formData.destino_ciudad).toBe("Cancún");
  });

  it("acepta también el formato de Google Maps, con lat/lng como función", () => {
    const { result } = montar();
    act(() =>
      result.current.handlePlaceSelected({
        geometry: { location: { lat: () => 21.16, lng: () => -86.85 } },
        formatted_address: "Cancún, Quintana Roo, México",
        address_components: [
          { types: ["locality"], long_name: "Cancún" },
          { types: ["country"], long_name: "México" },
        ],
      }),
    );
    expect(result.current.formData.destino_lat).toBe(21.16);
    expect(result.current.formData.destino_ciudad).toBe("Cancún");
    expect(result.current.formData.destino).toBe("Cancún, Quintana Roo");
  });
});
