import { Component, type ErrorInfo, type ReactNode } from "react";

interface Props {
  children: ReactNode;
}

interface State {
  error: Error | null;
}

export class ErrorBoundary extends Component<Props, State> {
  state: State = { error: null };

  static getDerivedStateFromError(error: Error) {
    return { error };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error(error, info);
  }

  render() {
    if (this.state.error) {
      return (
        <main id="main" tabIndex={-1} className="mx-auto max-w-lg p-6" role="alert">
          <h1 className="text-2xl font-semibold">Something broke on this screen</h1>
          <p className="muted mt-2">
            Your progress is still saved on this device. Reload the page. If it keeps happening, export
            your data from Settings first.
          </p>
          <pre className="card mt-4 overflow-auto p-3 text-sm">{this.state.error.message}</pre>
          <button type="button" className="mt-4 min-h-11 rounded-xl bg-indigo-600 px-4 py-2 text-white" onClick={() => location.reload()}>
            Reload
          </button>
        </main>
      );
    }
    return this.props.children;
  }
}
