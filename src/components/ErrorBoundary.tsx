import { Component, type ReactNode } from "react";

interface Props {
  children: ReactNode;
  routePath?: string;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

export class ErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4 p-8">
          <div className="text-6xl">⚠️</div>
          <h2 className="text-xl font-bold text-foreground">خطا در بارگذاری صفحه</h2>
          <p className="text-sm text-muted-foreground text-center max-w-md">
            صفحه مورد نظر بارگذاری نشد. لطفاً صفحه را رفرش کنید.
          </p>
          {this.state.error && (
            <p className="text-xs text-muted-foreground bg-muted px-3 py-2 rounded-lg font-mono">
              {this.state.error.message}
            </p>
          )}
          <button
            onClick={() => window.location.reload()}
            className="clay-button px-6 py-2 text-sm font-semibold"
          >
            رفرش صفحه
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}
