import React from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';

interface State {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<{ children: React.ReactNode }, State> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): State {
    return {
      hasError: true,
      message: error?.message || 'An unexpected interface error occurred.',
    };
  }

  override componentDidCatch(error: Error): void {
    console.error('ErrorBoundary caught error:', error);
  }

  override render() {
    if (this.state.hasError) {
      let friendly = this.state.message;
      try {
        const parsed = JSON.parse(this.state.message);
        if (parsed.error && parsed.operationType) {
          friendly = `Database access error during ${parsed.operationType} on ${parsed.path}: ${parsed.error}`;
        }
      } catch {
        // leave friendly as raw message
      }

      return (
        <div className="min-h-screen bg-[#090B0A] text-white flex items-center justify-center p-6">
          <div className="max-w-md w-full rounded-2xl bg-[#111512] border border-white/[0.09] p-8 text-center">
            <AlertTriangle className="w-10 h-10 text-[#C6FF3D] mx-auto mb-4" />
            <h1 className="font-display text-3xl font-bold tracking-tight mb-2">Something interrupted this view</h1>
            <p className="text-sm text-[#929A91] leading-relaxed mb-6">{friendly}</p>
            <button
              onClick={() => window.location.reload()}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#C6FF3D] text-[#090B0A] text-sm font-semibold hover:bg-[#D4FF66] transition-colors"
            >
              <RotateCcw className="w-4 h-4" />
              Reload Application
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
