import React from "react";
import type { ErrorInfo, ReactNode } from "react";

type ErrorBoundaryProps = {
  children?: ReactNode;
  /** La portada. La ruta llega de fuera: `shared` no conoce las de la app. */
  inicio: string;
};
type ErrorBoundaryState = { hasError: boolean; error: unknown };

/**
 * ErrorBoundary: captura errores de render, ciclo de vida y descendientes.
 * Uso: envolver la parte alta de la app (Routes) para mostrar un fallback limpio.
 */
class ErrorBoundary extends React.Component<
  ErrorBoundaryProps,
  ErrorBoundaryState
> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: unknown): ErrorBoundaryState {
    return { hasError: true, error };
  }

  componentDidCatch(error: unknown, info: ErrorInfo) {
    if (import.meta.env.DEV) {
      console.error("[ErrorBoundary]", error, info);
    }
  }

  handleRecover = () => {
    // Intento de recuperación ligera: resetea estado local
    this.setState({ hasError: false, error: null });
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-dvh flex-col items-center justify-center bg-accent/10 px-6 text-center">
          <div className="max-w-md rounded-card border border-accent/25 bg-card p-8 backdrop-blur">
            <h1 className="mb-3 text-2xl font-bold text-fg">
              Ha ocurrido un error
            </h1>
            <p className="mb-6 text-sm text-muted">
              Algo inesperado impidió mostrar esta sección. Puedes intentar
              recargar o ir al inicio.
            </p>
            <div className="flex flex-col flex-wrap justify-center gap-3 sm:flex-row">
              <button
                onClick={this.handleRecover}
                className="rounded-control bg-accent-bg px-5 py-2.5 font-medium text-white transition hover:bg-accent-bg"
              >
                Reintentar
              </button>
              <button
                onClick={() => window.location.reload()}
                className="rounded-control border border-border-subtle px-5 py-2.5 font-medium text-fg transition hover:bg-divider"
              >
                Recargar
              </button>
              {/* Un `<a>`, no un `<Link>`: hay que cargar la app de cero. */}
              <a
                href={this.props.inicio}
                className="rounded-control border border-border-subtle px-5 py-2.5 font-medium text-fg transition hover:bg-divider"
              >
                Ir al inicio
              </a>
            </div>
            {import.meta.env.DEV && Boolean(this.state.error) && (
              <pre className="mt-6 max-h-40 overflow-auto rounded-control border border-border-subtle bg-window p-3 text-left text-xs whitespace-pre-wrap text-destructive">
                {String(this.state.error)}
              </pre>
            )}
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

export default ErrorBoundary;
