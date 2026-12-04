const Error = ({ message }) => (
  <div className="rounded-xl border border-destructive/25 bg-white p-6 text-center shadow-sm">
    <div className="mb-3 inline-flex h-12 w-12 items-center justify-center rounded-full bg-destructive/10">
      <span className="text-xl text-destructive">❌</span>
    </div>
    <h3 className="mb-1 text-lg font-semibold text-fg">Error</h3>
    <p className="text-destructive">{message}</p>
  </div>
);

export default Error;
