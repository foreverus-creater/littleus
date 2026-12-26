import React from 'react';

interface State {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<{ children: React.ReactNode }, State> {
  public state: State = { hasError: false, message: '' };

  public static getDerivedStateFromError(error: Error): State {
    let displayMessage = error.message || 'Something unexpected happened.';
    try {
      const parsed = JSON.parse(displayMessage);
      if (parsed && typeof parsed.error === 'string') {
        displayMessage = parsed.error;
      }
    } catch {
      // Not a structured JSON error; keep original message
    }
    return { hasError: true, message: displayMessage };
  }

  public componentDidCatch(error: Error) {
    console.error('Application ErrorBoundary caught:', error);
  }

  public render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center px-6 py-12 bg-[#090507] text-[#f8efea]">
          <div className="glass-velvet max-w-md w-full rounded-2xl p-8 text-center">
            <h1 className="font-display text-3xl text-[#e6c79c] mb-3">
              A Quiet Pause
            </h1>
            <p className="text-sm text-[#e7d4cf]/80 leading-relaxed mb-6">
              {this.state.message}
            </p>
            <button
              type="button"
              onClick={() => {
                this.setState({ hasError: false, message: '' });
                window.location.assign('/');
              }}
              className="btn-gold-glow px-6 py-2.5 rounded-full text-sm font-medium whitespace-nowrap"
            >
              Return Home
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
