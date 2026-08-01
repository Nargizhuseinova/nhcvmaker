import React, { Component, ErrorInfo, ReactNode } from 'react';

interface Props {
  children: ReactNode;
  fallbackMessage?: string;
}

interface State {
  hasError: boolean;
  error?: Error;
}

export class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false
  };

  public static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('ErrorBoundary caught an error:', error, errorInfo);
  }

  public render() {
    if (this.state.hasError) {
      return (
        <div style={{
          padding: '40px 24px',
          textAlign: 'center',
          background: 'var(--surface)',
          borderRadius: 'var(--radius-lg)',
          margin: '40px auto',
          maxWidth: '500px',
          boxShadow: 'var(--shadow-md)',
          border: '1px solid var(--border)'
        }}>
          <h3 style={{ fontSize: '1.25rem', fontWeight: 'bold', marginBottom: '8px', color: 'var(--text)' }}>
            Xəta baş verdi / Something went wrong
          </h3>
          <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', marginBottom: '20px' }}>
            {this.props.fallbackMessage || 'Komponent yüklənərkən xəta baş verdi.'}
          </p>
          <button 
            className="btn btn-primary"
            onClick={() => this.setState({ hasError: false })}
          >
            Yenidən cəhd et / Retry
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}
