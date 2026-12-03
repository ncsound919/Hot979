/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Component, type ReactNode, type ErrorInfo } from 'react';
import MPCPlayer from './components/MPCPlayer';

interface ErrorBoundaryProps {
  children: ReactNode;
}
interface ErrorBoundaryState {
  hasError: boolean;
}

class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  public state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('App crashed:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex h-full flex-col items-center justify-center gap-4 px-6 text-center">
          <p className="font-mono text-[10px] uppercase tracking-[0.3em] text-hot">
            Something broke the signal
          </p>
          <p className="text-sm text-white/50">The app hit an unexpected error.</p>
          <button
            onClick={() => window.location.reload()}
            className="rounded-full bg-white px-5 py-2.5 text-[11px] font-bold uppercase tracking-[0.2em] text-ink transition-transform active:scale-95"
          >
            Reload app
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

export default function App() {
  return (
    <div className="relative h-[100dvh] w-full overflow-hidden bg-ink">
      <div aria-hidden className="pointer-events-none fixed inset-0">
        <div className="absolute -top-40 left-1/2 h-80 w-[38rem] -translate-x-1/2 rounded-full bg-hot/10 blur-[120px]" />
        <div className="absolute -bottom-32 -right-24 h-72 w-72 rounded-full bg-violet/[0.07] blur-[110px]" />
        <div
          className="absolute inset-0 opacity-[0.03]"
          style={{
            backgroundImage: 'radial-gradient(rgba(255,255,255,0.8) 0.5px, transparent 0.5px)',
            backgroundSize: '4px 4px',
          }}
        />
      </div>

      <ErrorBoundary>
        <MPCPlayer />
      </ErrorBoundary>
    </div>
  );
}
