const Loading = () => (
  <div className="flex h-screen w-full flex-col items-center justify-center p-10">
    <div className="relative mb-4 h-12 w-12">
      <div className="absolute inset-0 animate-spin rounded-full border-4 border-blue-500 border-t-transparent"></div>
    </div>
    <p className="text-gray-600">Cargando paquete...</p>
  </div>
);

export default Loading;
