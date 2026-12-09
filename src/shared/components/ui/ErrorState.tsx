import { mensajeDeError } from "@/shared/api/parseResponse";

const ErrorState = ({ message }: { message?: unknown }) => (
  <div className="rounded-card border border-destructive/25 bg-card p-6 text-center">
    <div className="mb-3 inline-flex h-12 w-12 items-center justify-center rounded-full bg-destructive/10">
      <span className="text-xl text-destructive">❌</span>
    </div>
    <h3 className="mb-1 text-lg font-semibold text-fg">Error</h3>
    <p className="text-destructive">
      {mensajeDeError(message, "Ha ocurrido un error inesperado")}
    </p>
  </div>
);

export default ErrorState;
