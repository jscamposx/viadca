import { useMemo, useState } from "react";
import {
  FiSave,
  FiRefreshCw,
  FiSettings,
  FiPhone,
  FiMail,
  FiMapPin,
  FiClock,
  FiInstagram,
  FiFacebook,
  FiYoutube,
  FiLink,
  FiInfo,
  FiCheckCircle,
  FiAlertCircle,
  FiEye,
} from "react-icons/fi";
import { useContactAdmin } from "@/features/admin/hooks/useContactAdmin";
import type { ComponentType } from "react";

/** Los nueve campos del contacto, que son las claves de `EMPTY`. */
type CampoDeContacto = keyof typeof EMPTY;

type MetaDeCampo = {
  key: CampoDeContacto;
  label: string;
  icon: ComponentType<{ className?: string }>;
  type: string;
  placeholder: string;
  group: "contacto" | "redes";
};

const EMPTY = {
  telefono: "",
  email: "",
  whatsapp: "",
  direccion: "",
  horario: "",
  facebook: "",
  instagram: "",
  tiktok: "",
  youtube: "",
};

const fieldMeta: MetaDeCampo[] = [
  {
    key: "telefono",
    label: "Teléfono",
    icon: FiPhone,
    type: "tel",
    placeholder: "+51 999 999 999",
    group: "contacto",
  },
  {
    key: "email",
    label: "Email",
    icon: FiMail,
    type: "email",
    placeholder: "contacto@viadca.app",
    group: "contacto",
  },
  {
    key: "whatsapp",
    label: "WhatsApp",
    icon: FiPhone,
    type: "tel",
    placeholder: "+51 999 999 999",
    group: "contacto",
  },
  {
    key: "direccion",
    label: "Dirección",
    icon: FiMapPin,
    type: "text",
    placeholder: "Av. Principal 123",
    group: "contacto",
  },
  {
    key: "horario",
    label: "Horario",
    icon: FiClock,
    type: "text",
    placeholder: "L-V 9:00-18:00",
    group: "contacto",
  },
  {
    key: "facebook",
    label: "Facebook",
    icon: FiFacebook,
    type: "url",
    placeholder: "https://facebook.com/viadca",
    group: "redes",
  },
  {
    key: "instagram",
    label: "Instagram",
    icon: FiInstagram,
    type: "url",
    placeholder: "https://instagram.com/viadca",
    group: "redes",
  },
  {
    key: "tiktok",
    label: "TikTok",
    icon: FiLink,
    type: "url",
    placeholder: "https://tiktok.com/@viadca",
    group: "redes",
  },
  {
    key: "youtube",
    label: "YouTube",
    icon: FiYoutube,
    type: "url",
    placeholder: "https://youtube.com/@viadca",
    group: "redes",
  },
];

const normalizarContacto = (origen: Record<string, unknown>) => ({
  ...EMPTY,
  ...Object.fromEntries(Object.entries(origen).map(([k, v]) => [k, v ?? ""])),
});

const AdminConfigPage = () => {
  const {
    contacto,
    loading,
    error: fetchError,
    saving,
    createOrReplace,
    updatePartial,
    refetch,
  } = useContactAdmin();
  const [prevContacto, setPrevContacto] = useState(contacto);
  const [data, setData] = useState<typeof EMPTY>(() =>
    contacto ? normalizarContacto(contacto) : EMPTY,
  );
  const [initial, setInitial] = useState<typeof EMPTY>(() =>
    contacto ? normalizarContacto(contacto) : EMPTY,
  );
  const [message, setMessage] = useState<{
    text: string;
    type: "" | "error" | "success";
  }>({ text: "", type: "" });

  if (contacto !== prevContacto) {
    setPrevContacto(contacto);
    if (contacto) {
      const next = normalizarContacto(contacto);
      setData(next);
      setInitial(next);
    }
  }

  const displayMessage = message.text
    ? message
    : fetchError
      ? { text: fetchError, type: "error" as const }
      : message;

  const dirty = useMemo(
    () => JSON.stringify(data) !== JSON.stringify(initial),
    [data, initial],
  );

  const fetchData = async () => {
    setMessage({ text: "", type: "" });
    await refetch();
  };

  const handleChange = (key: CampoDeContacto, value: string) => {
    setData((prev) => ({ ...prev, [key]: value }));
  };

  const getDiff = (next: typeof EMPTY, prev: typeof EMPTY) => {
    const diff: Partial<typeof EMPTY> = {};
    (Object.keys(next) as CampoDeContacto[]).forEach((k) => {
      if ((prev[k] ?? "").trim() !== (next[k] ?? "").trim()) {
        diff[k] = next[k];
      }
    });
    return diff;
  };

  const handleSave = async () => {
    setMessage({ text: "", type: "" });
    try {
      const hasAny = Object.values(initial).some((v) => (v ?? "") !== "");
      if (!hasAny) {
        const res = await createOrReplace(data);
        const normalized = Object.fromEntries(
          Object.entries(res).map(([k, v]) => [k, v ?? ""]),
        );
        setInitial({ ...EMPTY, ...normalized });
        setData({ ...EMPTY, ...normalized });
        setMessage({ text: "Contacto creado exitosamente", type: "success" });
      } else {
        const partial = getDiff(data, initial);
        const res = await updatePartial(partial);
        const normalized = Object.fromEntries(
          Object.entries(res).map(([k, v]) => [k, v ?? ""]),
        );
        setInitial({ ...EMPTY, ...normalized });
        setData({ ...EMPTY, ...normalized });
        setMessage({
          text: "Cambios guardados correctamente",
          type: "success",
        });
      }
    } catch (e) {
      setMessage({ text: "Error al guardar los cambios", type: "error" });
      console.error(e);
    }
  };

  // Reemplaza "Limpiar" por vista previa del sitio (footer) en nueva pestaña
  const handlePreview = () => {
    const url = `${window.location.origin}/#footer`;
    window.open(url, "_blank", "noopener,noreferrer");
  };

  // Agrupar campos por categoría
  const groupedFields = {
    contacto: fieldMeta.filter((f) => f.group === "contacto"),
    redes: fieldMeta.filter((f) => f.group === "redes"),
  };

  return (
    <div className="min-h-dvh bg-window px-4 pt-4 pb-20 sm:px-6 sm:pt-6 lg:px-8 lg:pt-8">
      <div className="mx-auto max-w-5xl">
        {/* Header */}
        <div className="mb-6 rounded-card border border-border-subtle bg-card p-4 sm:p-6">
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center sm:gap-4">
            <div className="flex items-center gap-3 sm:gap-4">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-card bg-accent-bg text-white ring-1 ring-white/70 sm:h-12 sm:w-12">
                <FiSettings className="h-5 w-5 flex-none sm:h-6 sm:w-6" />
              </div>
              <div className="min-w-0">
                <h1 className="text-lg leading-tight font-bold text-fg sm:text-2xl">
                  Configuración de Contacto
                </h1>
                <p className="text-sm text-muted sm:text-base">
                  Administra la información de contacto pública
                </p>
              </div>
            </div>

            {/* Botones: mejor responsive en móvil */}
            <div className="grid w-full grid-cols-2 gap-2 sm:flex sm:w-auto sm:flex-wrap sm:justify-center sm:gap-3">
              <button
                onClick={() => fetchData()}
                disabled={loading || saving}
                className="col-span-1 flex w-full items-center justify-center gap-2 rounded-control bg-divider px-3 py-2.5 text-sm text-fg transition-colors hover:bg-divider disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto sm:px-4 sm:text-base"
              >
                <FiRefreshCw className={"h-4 w-4"} />
                <span>Recargar</span>
              </button>
              <button
                onClick={handlePreview}
                disabled={saving || loading}
                className="col-span-1 flex w-full items-center justify-center gap-2 rounded-control border border-accent/25 bg-card px-3 py-2.5 text-sm text-accent transition-colors hover:bg-accent/10 disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto sm:px-4 sm:text-base"
                title="Abrir vista previa del footer en una nueva pestaña"
              >
                <FiEye className="h-4 w-4" />
                <span>Vista previa</span>
              </button>
              <button
                onClick={handleSave}
                disabled={!dirty || saving || loading}
                className="col-span-2 flex w-full items-center justify-center gap-2 rounded-control bg-accent-bg px-3 py-2.5 text-sm text-white transition-all disabled:cursor-not-allowed disabled:opacity-70 sm:w-auto sm:px-4 sm:text-base"
              >
                <FiSave className="h-4 w-4" />
                <span>Guardar</span>
              </button>
            </div>
          </div>

          {/* Status Bar */}
          <div className="mt-5 flex flex-col items-start justify-between gap-3 border-t border-border-subtle pt-4 sm:flex-row sm:items-center">
            <div className="flex items-center gap-2">
              <div
                className={`h-3 w-3 rounded-full ${
                  loading || saving
                    ? "animate-pulse bg-accent-bg"
                    : dirty
                      ? "bg-warning-bg"
                      : "bg-success-bg"
                }`}
              ></div>
              <span className="text-sm font-medium text-fg">
                {loading || saving
                  ? "Procesando..."
                  : dirty
                    ? "Cambios sin guardar"
                    : "Todo guardado"}
              </span>
            </div>

            {displayMessage.text && (
              <div
                className={`flex items-center gap-2 rounded-control px-3 py-2 text-sm font-medium ${
                  displayMessage.type === "error"
                    ? "bg-destructive/10 text-destructive"
                    : "bg-success/10 text-success"
                }`}
              >
                {displayMessage.type === "error" ? (
                  <FiAlertCircle className="h-5 w-5" />
                ) : (
                  <FiCheckCircle className="h-5 w-5" />
                )}
                {displayMessage.text}
              </div>
            )}
          </div>
        </div>

        {/* Form Sections */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          {/* Sección de Contacto */}
          <div className="overflow-hidden rounded-card border border-border-subtle bg-card">
            <div className="border-b border-border-subtle bg-accent/10 px-6 py-4">
              <h2 className="flex items-center gap-2 text-lg font-semibold text-fg">
                <FiPhone className="text-accent" />
                Información de Contacto
              </h2>
              <p className="mt-1 text-sm text-muted">
                Detalles para que los clientes puedan contactarte
              </p>
            </div>

            <div className="grid grid-cols-1 gap-5 p-6">
              {groupedFields.contacto.map(
                ({ key, label, icon: Icon, type, placeholder }) => (
                  <div key={key} className="space-y-2">
                    <label
                      htmlFor={key}
                      className="block text-sm font-medium text-fg"
                    >
                      {label}
                    </label>
                    <div className="relative">
                      <div className="absolute top-1/2 left-3 -translate-y-1/2 text-muted">
                        <Icon className="h-4 w-4" />
                      </div>
                      <input
                        id={key}
                        name={key}
                        type={type}
                        value={data[key]}
                        onChange={(e) => handleChange(key, e.target.value)}
                        placeholder={placeholder}
                        disabled={loading || saving}
                        className="w-full rounded-control border border-border-subtle bg-card py-3 pr-4 pl-10 transition-colors hover:bg-window focus:border-accent focus:ring-2 focus:ring-accent/30 disabled:cursor-not-allowed disabled:bg-divider"
                      />
                    </div>
                  </div>
                ),
              )}
            </div>
          </div>

          {/* Sección de Redes Sociales */}
          <div className="overflow-hidden rounded-card border border-border-subtle bg-card">
            <div className="border-b border-border-subtle bg-accent/10 px-6 py-4">
              <h2 className="flex items-center gap-2 text-lg font-semibold text-fg">
                <FiInstagram className="text-accent" />
                Redes Sociales
              </h2>
              <p className="mt-1 text-sm text-muted">
                Enlaces a tus perfiles en redes sociales
              </p>
            </div>

            <div className="grid grid-cols-1 gap-5 p-6">
              {groupedFields.redes.map(
                ({ key, label, icon: Icon, type, placeholder }) => (
                  <div key={key} className="space-y-2">
                    <label
                      htmlFor={key}
                      className="block text-sm font-medium text-fg"
                    >
                      {label}
                    </label>
                    <div className="relative">
                      <div className="absolute top-1/2 left-3 -translate-y-1/2 text-muted">
                        <Icon className="h-4 w-4" />
                      </div>
                      <input
                        id={key}
                        name={key}
                        type={type}
                        value={data[key]}
                        onChange={(e) => handleChange(key, e.target.value)}
                        placeholder={placeholder}
                        disabled={loading || saving}
                        className="w-full rounded-control border border-border-subtle bg-card py-3 pr-4 pl-10 transition-colors hover:bg-window focus:border-accent focus:ring-2 focus:ring-accent/30 disabled:cursor-not-allowed disabled:bg-divider"
                      />
                    </div>
                  </div>
                ),
              )}
            </div>
          </div>
        </div>

        {/* Nota informativa */}
        <div className="mt-6 flex items-start gap-3 rounded-card border border-accent/25 bg-accent/10 p-4">
          <div className="mt-1">
            <FiInfo className="h-5 w-5 text-accent" />
          </div>
          <p className="text-sm text-accent">
            Todos los campos son opcionales. Los cambios se aplicarán
            inmediatamente después de guardar. Las URLs deben incluir el
            protocolo (ej: https://).
          </p>
        </div>
      </div>
    </div>
  );
};

export default AdminConfigPage;
