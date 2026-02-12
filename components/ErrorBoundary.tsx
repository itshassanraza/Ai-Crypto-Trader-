'use client';

import React, { ReactNode, useState, useEffect } from 'react';
import { AlertTriangle } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface ErrorBoundaryProps {
  children: ReactNode;
  fallback?: (error: Error, reset: () => void) => ReactNode;
}

interface ErrorBoundaryState {
  error: Error | null;
  hasError: boolean;
}

export class ErrorBoundary extends React.Component<
  ErrorBoundaryProps,
  ErrorBoundaryState
> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { error: null, hasError: false };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    console.error('[v0] Error caught by boundary:', error, errorInfo);
  }

  resetError = () => {
    this.setState({ error: null, hasError: false });
  };

  render() {
    if (this.state.hasError) {
      if (this.props.fallback) {
        return this.props.fallback(this.state.error!, this.resetError);
      }

      return (
        <div className="flex items-center justify-center min-h-screen bg-slate-900">
          <div className="bg-slate-800 border border-red-500/30 rounded-lg p-8 max-w-md">
            <div className="flex items-center gap-3 mb-4">
              <AlertTriangle className="w-6 h-6 text-red-400" />
              <h2 className="text-xl font-semibold text-white">Something went wrong</h2>
            </div>
            <p className="text-slate-300 mb-4 text-sm">
              {this.state.error?.message || 'An unexpected error occurred'}
            </p>
            <Button
              onClick={this.resetError}
              className="w-full bg-blue-600 hover:bg-blue-700"
            >
              Try again
            </Button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

interface ErrorNotificationProps {
  error: string | null;
  onClose: () => void;
}

export function ErrorNotification({ error, onClose }: ErrorNotificationProps) {
  const [visible, setVisible] = useState(!!error);

  useEffect(() => {
    setVisible(!!error);
    if (error) {
      const timer = setTimeout(() => {
        setVisible(false);
        onClose();
      }, 5000);
      return () => clearTimeout(timer);
    }
  }, [error, onClose]);

  if (!visible || !error) return null;

  return (
    <div className="fixed top-4 right-4 max-w-sm z-50 animate-in slide-in-from-top-2">
      <div className="bg-red-900/80 border border-red-500/30 rounded-lg p-4 backdrop-blur">
        <div className="flex items-start gap-3">
          <AlertTriangle className="w-5 h-5 text-red-400 flex-shrink-0 mt-0.5" />
          <div className="flex-1">
            <p className="text-sm font-semibold text-red-100">Error</p>
            <p className="text-xs text-red-200 mt-1">{error}</p>
          </div>
          <button
            onClick={() => {
              setVisible(false);
              onClose();
            }}
            className="text-red-300 hover:text-red-100 text-lg leading-none"
          >
            ×
          </button>
        </div>
      </div>
    </div>
  );
}
