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
        <div className="flex min-h-screen flex-col items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-50 px-6 text-center">
          <div className="max-w-md rounded-2xl border border-blue-100 bg-white/80 p-8 shadow-xl backdrop-blur">
            <h1 className="mb-3 text-2xl font-bold text-slate-800">
              Ha ocurrido un error
            </h1>
            <p className="mb-6 text-sm text-slate-600">
              Algo inesperado impidió mostrar esta sección. Puedes intentar
              recargar o volver al inicio.
            </p>
            <div className="flex flex-col justify-center gap-3 sm:flex-row">
              <button
                onClick={this.handleRecover}
                className="rounded-lg bg-blue-600 px-5 py-2.5 font-medium text-white transition hover:bg-blue-700"
              >
                Reintentar
              </button>
              <button
                onClick={() => window.location.reload()}
                className="rounded-lg border border-slate-300 px-5 py-2.5 font-medium text-slate-700 transition hover:bg-slate-100"
              >
                Recargar
              </button>
            </div>
            {process.env.NODE_ENV !== "production" && this.state.error && (
              <pre className="mt-6 max-h-40 overflow-auto rounded-md border border-slate-700 bg-slate-900/90 p-3 text-left text-xs whitespace-pre-wrap text-rose-200">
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
