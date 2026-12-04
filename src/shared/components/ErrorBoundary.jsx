import React from "react";

/**
 * ErrorBoundary: captura errores de render, ciclo de vida y descendientes.
 * Uso: envolver la parte alta de la app (Routes) para mostrar un fallback limpio.
 */
class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, info) {
    if (process.env.NODE_ENV !== "production") {
      // eslint-disable-next-line no-console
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
        <div className="flex min-h-screen flex-col items-center justify-center bg-accent/10 px-6 text-center">
          <div className="max-w-md rounded-card border border-accent/25 bg-white/80 p-8 backdrop-blur">
            <h1 className="mb-3 text-2xl font-bold text-fg">
              Ha ocurrido un error
            </h1>
            <p className="mb-6 text-sm text-muted">
              Algo inesperado impidió mostrar esta sección. Puedes intentar
              recargar o volver al inicio.
            </p>
            <div className="flex flex-col justify-center gap-3 sm:flex-row">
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
            </div>
            {process.env.NODE_ENV !== "production" && this.state.error && (
              <pre className="mt-6 max-h-40 overflow-auto rounded-control border border-border-subtle bg-fg/90 p-3 text-left text-xs whitespace-pre-wrap text-destructive">
                {this.state.error?.toString()}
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
