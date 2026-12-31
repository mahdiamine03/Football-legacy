import React, { Component, ErrorInfo, ReactNode } from "react";
import { getGameStorage } from "../utils/storage";

interface Props {
  children: ReactNode;
  fallback?: ReactNode;
}

interface State {
  hasError: boolean;
  error?: Error | null;
}

export class ErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = {
      hasError: false,
      error: null,
    };
  }

  public static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error("Uncaught error:", error, errorInfo);
  }

  public render() {
    if (this.state.hasError) {
      const errMsg = this.state.error
        ? `${this.state.error.name}: ${this.state.error.message}`
        : "";
      const isChunkError =
        /Failed to fetch dynamically imported module|Importing a module script failed|Loading chunk|ChunkLoadError|Outdated Optimize Dep/i.test(
          errMsg,
        );
      return (
        this.props.fallback || (
          <div className="flex items-center justify-center min-h-[100dvh] paper-darker text-[var(--text-primary)] p-4 sm:p-8">
            <div className="paper-bg border border-[var(--border-color)] p-6 sm:p-8 rounded-2xl max-w-lg w-full text-center shadow-xl">
              <h2 className="text-2xl font-bold mb-2">
                {isChunkError ? "Module update required." : "Something went wrong."}
              </h2>
              <p className="text-[var(--text-muted)] text-sm mb-4">
                {isChunkError
                  ? "A screen module failed to load because the app updated or the connection dropped. Reload to fetch the latest files (your saves are kept)."
                  : "The application encountered an error while loading your data."}
              </p>
              {this.state.error && (
                <div className="mb-6 p-3 bg-rose-500/10 border border-rose-500/30 rounded text-left overflow-auto max-h-48 text-xs font-mono text-rose-700 dark:text-rose-300">
                  <p className="font-bold mb-1">{this.state.error.name}: {this.state.error.message}</p>
                  {this.state.error.stack && (
                    <pre className="whitespace-pre-wrap text-[10px] opacity-80">{this.state.error.stack}</pre>
                  )}
                </div>
              )}
              <div className="flex flex-col sm:flex-row gap-3 justify-center">
                <button
                  type="button"
                  onClick={() => {
                    if (isChunkError) {
                      window.location.reload();
                      return;
                    }
                    this.setState({ hasError: false, error: null });
                  }}
                  className="min-h-[44px] paper-darker hover:bg-[var(--bg-tertiary)] border border-[var(--border-color)] text-[var(--text-primary)] font-bold py-2.5 px-4 rounded-xl transition-colors text-sm cursor-pointer"
                >
                  {isChunkError ? "Reload App" : "Try Again"}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    try {
                      getGameStorage().setItem(
                        "legacy_active_game_state",
                        "MENU",
                      );
                    } catch {}
                    this.setState({ hasError: false, error: null });
                    window.location.reload();
                  }}
                  className="min-h-[44px] bg-indigo-600 hover:bg-indigo-500 text-white font-bold py-2.5 px-4 rounded-xl transition-colors text-sm cursor-pointer"
                >
                  Return to Main Menu (Keep Saves)
                </button>
              </div>
            </div>
          </div>
        )
      );
    }

    return this.props.children;
  }
}
