import { Component, ErrorInfo, ReactNode } from 'react';

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('Application error:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-canvas text-ink flex flex-col items-center justify-center px-6 text-center">
          <h1 className="font-serif text-[32px] font-medium text-ink">
            Something went wrong
          </h1>
          <p className="mt-3 text-[15px] text-ink-muted max-w-md">
            We could not load this section right now. Please refresh the page to try again.
          </p>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="mt-6 px-6 py-3 bg-ink text-canvas text-[14px] font-medium hover:bg-brass transition-colors rounded-xs cursor-pointer"
          >
            Refresh page
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}
