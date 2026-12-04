import { FiUsers, FiPackage, FiTag } from "react-icons/fi";

const MayoristaCard = ({ mayorista }) => {
  const getTipoIcon = (tipo) => {
    switch (tipo.toLowerCase()) {
      case "circuito":
        return <FiPackage className="h-5 w-5" />;
      case "crucero":
        return <FiUsers className="h-5 w-5" />;
      default:
        return <FiTag className="h-5 w-5" />;
    }
  };

  const getTipoColor = (tipo) => {
    switch (tipo.toLowerCase()) {
      case "circuito":
        return "bg-blue-100 text-blue-800 border-blue-200";
      case "crucero":
        return "bg-indigo-100 text-indigo-800 border-indigo-200";
      default:
        return "bg-gray-100 text-gray-800 border-gray-200";
    }
  };

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4 transition-all duration-300 hover:border-slate-300 hover:shadow-md sm:p-6">
      <div className="mb-3 flex items-start justify-between">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-gradient-to-br from-slate-100 to-slate-200">
            <FiUsers className="h-5 w-5 text-slate-600" />
          </div>
          <div>
            <h3 className="text-lg font-semibold text-slate-900">
              {mayorista.nombre}
            </h3>
            <p className="text-sm text-slate-500">Clave: {mayorista.clave}</p>
          </div>
        </div>
      </div>

      <div className="flex items-center justify-between">
        <div
          className={`inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-sm font-medium ${getTipoColor(mayorista.tipo_producto)}`}
        >
          {getTipoIcon(mayorista.tipo_producto)}
          <span>{mayorista.tipo_producto}</span>
        </div>
      </div>
    </div>
  );
};

const MayoristasInfo = ({ mayoristas = [] }) => {
  if (!mayoristas || mayoristas.length === 0) {
    return null;
  }

  return (
    <div className="space-y-4">
      <div className="space-y-2 text-center">
        <h3 className="text-xl font-bold text-slate-900">
          Operadores turísticos
        </h3>
        <p className="text-slate-600">
          Mayoristas certificados que operan este paquete
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {mayoristas.map((mayorista) => (
          <MayoristaCard key={mayorista.id} mayorista={mayorista} />
        ))}
      </div>

      <div className="rounded-xl border border-blue-200 bg-blue-50 p-4">
        <div className="flex items-start gap-3">
          <div className="mt-1 flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full bg-blue-100">
            <svg
              className="h-4 w-4 text-blue-600"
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
            <h4 className="mb-1 font-semibold text-blue-900">
              ✓ Operadores certificados
            </h4>
            <p className="text-sm leading-relaxed text-blue-800">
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
