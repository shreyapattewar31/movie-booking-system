/**
 * Error Boundary Component
 * Catches JavaScript errors in child components and displays fallback UI
 * Handles cold-start errors from Render gracefully
 */

import { Component } from 'react';

class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = {
      hasError: false,
      error: null,
      errorInfo: null,
      retryCount: 0,
    };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true };
  }

  componentDidCatch(error, errorInfo) {
    console.error('[ErrorBoundary] Caught error:', error, errorInfo);
    this.setState({
      error,
      errorInfo,
    });
  }

  handleRetry = () => {
    this.setState({
      hasError: false,
      error: null,
      errorInfo: null,
      retryCount: this.state.retryCount + 1,
    });
  };

  render() {
    if (this.state.hasError) {
      const isColdStart = this.state.error?.message?.includes('timeout') || 
                         this.state.error?.message?.includes('503') ||
                         this.state.error?.message?.includes('service unavailable');

      return (
        <div className="error-boundary" style={styles.container}>
          <div style={styles.content}>
            <h2 style={styles.title}>Oops! Something went wrong</h2>
            <p style={styles.message}>
              {isColdStart
                ? 'The server is waking up. Please try again in a few seconds.'
                : 'An unexpected error occurred. Please try again.'}
            </p>
            {process.env.NODE_ENV === 'development' && (
              <details style={styles.details}>
                <summary>Error details (development only)</summary>
                <pre style={styles.error}>
                  {this.state.error?.toString()}
                  {this.state.errorInfo?.componentStack}
                </pre>
              </details>
            )}
            <button
              onClick={this.handleRetry}
              style={styles.button}
            >
              Try Again {this.state.retryCount > 0 && `(${this.state.retryCount})`}
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

const styles = {
  container: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: '100vh',
    backgroundColor: '#0b0f17',
    padding: '20px',
  },
  content: {
    textAlign: 'center',
    maxWidth: '500px',
    color: '#f1f5f9',
  },
  title: {
    fontSize: '24px',
    fontWeight: '700',
    marginBottom: '12px',
    color: '#f1f5f9',
  },
  message: {
    fontSize: '16px',
    color: '#94a3b8',
    marginBottom: '24px',
    lineHeight: '1.6',
  },
  details: {
    textAlign: 'left',
    marginBottom: '24px',
    padding: '12px',
    backgroundColor: '#1b2230',
    borderRadius: '8px',
    cursor: 'pointer',
  },
  error: {
    overflow: 'auto',
    padding: '12px',
    backgroundColor: '#131924',
    color: '#94a3b8',
    fontSize: '12px',
    marginTop: '12px',
  },
  button: {
    padding: '12px 24px',
    backgroundColor: '#3AAFA9',
    color: '#fff',
    border: 'none',
    borderRadius: '8px',
    fontSize: '16px',
    fontWeight: '600',
    cursor: 'pointer',
    transition: 'background-color 0.2s',
  },
};

export default ErrorBoundary;
