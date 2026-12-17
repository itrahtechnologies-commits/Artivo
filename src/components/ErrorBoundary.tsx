import React from 'react';

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      message: error.message || 'An unexpected error occurred.',
    };
  }

  render() {
    if (this.state.hasError) {
      let friendly = this.state.message;
      try {
        const parsed = JSON.parse(this.state.message) as { error?: string };
        if (parsed && typeof parsed.error === 'string') {
          friendly = parsed.error;
        }
      } catch {
        // plain string message
      }

      return (
        <div className="min-h-screen bg-[#FFEFE0] text-[#36312E] flex items-center justify-center p-6">
          <div className="max-w-[460px] w-full bg-white rounded-2xl border border-[#D9826C] p-8 shadow-xl text-center">
            <h2 className="font-serif font-bold text-[26px] text-[#36312E]">
              ARTIVO Notice
            </h2>
            <p className="text-[14px] text-[#5C5551] mt-3 leading-relaxed">
              {friendly}
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="mt-6 rounded-full bg-[#D9826C] hover:bg-[#C46A54] text-white text-[13.5px] font-semibold px-7 py-2.5 transition-colors cursor-pointer"
            >
              Reload Page
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
