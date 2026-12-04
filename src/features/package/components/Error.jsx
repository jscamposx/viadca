const Error = ({ message }) => (
  <div className="rounded-xl border border-red-100 bg-white p-6 text-center shadow-sm">
    <div className="mb-3 inline-flex h-12 w-12 items-center justify-center rounded-full bg-red-50">
      <span className="text-xl text-red-500">❌</span>
    </div>
    <h3 className="mb-1 text-lg font-semibold text-gray-800">Error</h3>
    <p className="text-red-500">{message}</p>
  </div>
);

export default Error;
