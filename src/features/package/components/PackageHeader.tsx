const PackageHeader = ({
  nombre_paquete,
  origen,
  destino,
}: {
  nombre_paquete?: string;
  origen?: string;
  destino?: string;
}) => (
  <div className="absolute right-0 bottom-0 left-0 bg-gradient-to-t from-black/80 to-transparent p-6 text-white">
    <div className="container mx-auto">
      <h1 className="mb-2 text-4xl font-bold">{nombre_paquete}</h1>
      <div className="flex items-center">
        <p className="text-lg">
          {origen} <span className="mx-2">→</span> {destino}
        </p>
      </div>
    </div>
  </div>
);

export default PackageHeader;
