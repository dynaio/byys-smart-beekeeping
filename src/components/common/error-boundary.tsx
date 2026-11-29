import { Component, type ReactNode } from "react";
import { AlertTriangle, RefreshCw } from "lucide-react";

interface Props {
  children: ReactNode;
}
interface State {
  hasError: boolean;
  error?: Error;
  /** Increments each time we reset; used as key to remount children. */
  resetKey: number;
}

/**
 * Application-level error boundary.
 *
 * Catches errors that escape route-level error elements (e.g. errors
 * thrown during render of providers, or errors inside non-route trees).
 * Provides a friendly recovery UI with a "Reload" button.
 */
export class ErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false, resetKey: 0 };

  static getDerivedStateFromError(error: Error): Partial<State> {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, info: unknown) {
    // Avoid exposing sensitive information in logs — log only the message
    // and the component stack hint, never credentials or tokens.
    console.error("[BYYS] Render error:", error.message, info);
  }

  handleReset = () => {
    this.setState((s) => ({ hasError: false, error: undefined, resetKey: s.resetKey + 1 }));
  };

  handleReload = () => {
    window.location.reload();
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex flex-col items-center justify-center gap-5 p-6 text-center bg-background">
          <div className="mx-auto w-fit rounded-full bg-destructive/10 p-5">
            <AlertTriangle className="h-10 w-10 text-destructive" />
          </div>
          <div className="max-w-md">
            <h1 className="font-display text-xl font-bold">Something went wrong.</h1>
            <p className="mt-2 text-sm text-muted-foreground">
              {this.state.error?.message ?? "An unexpected error occurred."}
            </p>
          </div>
          <div className="flex flex-wrap justify-center gap-3">
            <button
              onClick={this.handleReset}
              className="inline-flex items-center gap-2 rounded-md border border-border bg-card px-4 py-2 text-sm font-medium hover:bg-accent"
            >
              {this.state.resetKey > 0 ? "Try again" : "Retry"}
            </button>
            <button
              onClick={this.handleReload}
              className="inline-flex items-center gap-2 rounded-md bg-honey-500 px-4 py-2 text-sm font-semibold text-navy-950 hover:bg-honey-400"
            >
              <RefreshCw className="h-4 w-4" />
              Reload page
            </button>
          </div>
        </div>
      );
    }
    return <div key={this.state.resetKey}>{this.props.children}</div>;
  }
}
