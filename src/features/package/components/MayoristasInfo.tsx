import { FiUsers, FiPackage, FiTag } from "react-icons/fi";
import type { MayoristaDePaquete } from "@/features/package/packageTypes";

const MayoristaCard = ({ mayorista }: { mayorista: MayoristaDePaquete }) => {
  const tipo = mayorista.tipo_producto ?? "";
  const getTipoIcon = (tipo: string) => {
    switch (tipo.toLowerCase()) {
      case "circuito":
        return <FiPackage className="h-5 w-5" />;
      case "crucero":
        return <FiUsers className="h-5 w-5" />;
      default:
        return <FiTag className="h-5 w-5" />;
    }
  };

  const getTipoColor = (tipo: string) => {
    switch (tipo.toLowerCase()) {
      case "circuito":
        return "bg-accent/10 text-accent border-accent/25";
      case "crucero":
        return "bg-accent/10 text-accent border-accent/25";
      default:
        return "bg-divider text-fg border-border-subtle";
    }
  };

  return (
    <div className="rounded-card border border-border-subtle bg-card p-4 transition-all duration-300 hover:border-border-subtle sm:p-6">
      <div className="mb-3 flex items-start justify-between">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-control bg-window">
            <FiUsers className="h-5 w-5 text-muted" />
          </div>
          <div>
            <h3 className="text-lg font-semibold text-fg">
              {mayorista.nombre}
            </h3>
            <p className="text-sm text-muted">Clave: {mayorista.clave}</p>
          </div>
        </div>
      </div>

      <div className="flex items-center justify-between">
        <div
          className={`inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-sm font-medium ${getTipoColor(tipo)}`}
        >
          {getTipoIcon(tipo)}
          <span>{mayorista.tipo_producto}</span>
        </div>
      </div>
    </div>
  );
};

const MayoristasInfo = ({
  mayoristas = [],
}: {
  mayoristas?: MayoristaDePaquete[] | null;
}) => {
  if (!mayoristas || mayoristas.length === 0) {
    return null;
  }

  return (
    <div className="space-y-4">
      <div className="space-y-2 text-center">
        <h3 className="text-xl font-bold text-fg">Operadores turísticos</h3>
        <p className="text-muted">
          Mayoristas certificados que operan este paquete
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {mayoristas.map((mayorista, idx) => (
          <MayoristaCard key={mayorista.id ?? idx} mayorista={mayorista} />
        ))}
      </div>

      <div className="rounded-card border border-accent/25 bg-accent/10 p-4">
        <div className="flex items-start gap-3">
          <div className="mt-1 flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full bg-accent/10">
            <svg
              className="h-4 w-4 text-accent"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
              />
            </svg>
          </div>
          <div>
            <h4 className="mb-1 font-semibold text-accent">
              ✓ Operadores certificados
            </h4>
            <p className="text-sm leading-relaxed text-accent">
              Todos nuestros mayoristas están certificados y cuentan con los
              permisos necesarios para operar viajes turísticos de forma segura
              y legal.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default MayoristasInfo;
