import React from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import './index.css';

// Error Boundary Component
class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null, errorInfo: null };
  }

  static getDerivedStateFromError(error) {
    // Update state so the next render will show the fallback UI
    return { hasError: true };
  }

  componentDidCatch(error, errorInfo) {
    // Log the error to console and error reporting service
    console.error('Application Error:', error);
    console.error('Error Info:', errorInfo);
    
    this.setState({
      error: error,
      errorInfo: errorInfo
    });

    // Here you could send error to logging service
    // logErrorToService(error, errorInfo);
  }

  handleReload = () => {
    window.location.reload();
  };

  handleGoHome = () => {
    window.location.href = '/';
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="error-boundary">
          <div className="error-boundary-card">
            <div className="error-boundary-icon">⚠️</div>
            <h1 className="error-boundary-title">Something went wrong</h1>
            <p className="error-boundary-message">
              An unexpected error occurred in the application. Please try reloading the page or contact support if the problem persists.
            </p>
            
            {process.env.NODE_ENV === 'development' && (
              <details className="error-boundary-details">
                <summary>Error Details (Development Only)</summary>
                <div>
                  <strong>Error:</strong> {this.state.error && this.state.error.toString()}
                </div>
                <div>
                  <strong>Stack Trace:</strong>
                  <pre>{this.state.errorInfo.componentStack}</pre>
                </div>
              </details>
            )}

            <div className="error-boundary-actions">
              <button onClick={this.handleReload} className="btn btn-primary">
                Reload Page
              </button>
              <button onClick={this.handleGoHome} className="btn btn-secondary">
                Go to Dashboard
              </button>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

// Network Status Monitor
class NetworkMonitor extends React.Component {
  constructor(props) {
    super(props);
    this.state = {
      isOnline: navigator.onLine,
      showOfflineMessage: false
    };
  }

  componentDidMount() {
    window.addEventListener('online', this.handleOnline);
    window.addEventListener('offline', this.handleOffline);
  }

  componentWillUnmount() {
    window.removeEventListener('online', this.handleOnline);
    window.removeEventListener('offline', this.handleOffline);
  }

  handleOnline = () => {
    this.setState({ isOnline: true, showOfflineMessage: true });
    
    // Hide the "back online" message after 3 seconds
    setTimeout(() => {
      this.setState({ showOfflineMessage: false });
    }, 3000);
  };

  handleOffline = () => {
    this.setState({ isOnline: false, showOfflineMessage: true });
  };

  render() {
    const { isOnline, showOfflineMessage } = this.state;

    return (
      <>
        {this.props.children}
        {showOfflineMessage && (
          <div className={`network-status ${isOnline ? 'online' : 'offline'}`}>
            {isOnline ? (
              <>
                <span>🟢 Back online</span>
              </>
            ) : (
              <>
                <span>🔴 No internet connection</span>
              </>
            )}
          </div>
        )}
      </>
    );
  }
}

// Performance monitoring
const reportWebVitals = (metric) => {
  // Log performance metrics in development
  if (process.env.NODE_ENV === 'development') {
    console.log('Web Vital:', metric);
  }
  
  // In production, you could send metrics to analytics service
  // analytics.track('web-vital', metric);
};

// App initialization
const initializeApp = () => {
  // Set up global error handlers
  window.addEventListener('error', (event) => {
    console.error('Global Error:', event.error);
    // Send to error reporting service in production
  });

  window.addEventListener('unhandledrejection', (event) => {
    console.error('Unhandled Promise Rejection:', event.reason);
    // Send to error reporting service in production
  });

  // Performance observer for monitoring
  if ('PerformanceObserver' in window) {
    try {
      const observer = new PerformanceObserver((list) => {
        list.getEntries().forEach(reportWebVitals);
      });
      observer.observe({ entryTypes: ['navigation', 'paint', 'largest-contentful-paint'] });
    } catch (error) {
      console.warn('Performance Observer not supported:', error);
    }
  }

  // Service Worker registration (if available)
  if ('serviceWorker' in navigator && process.env.NODE_ENV === 'production') {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('/sw.js')
        .then((registration) => {
          console.log('SW registered: ', registration);
        })
        .catch((registrationError) => {
          console.log('SW registration failed: ', registrationError);
        });
    });
  }
};

// Initialize app
initializeApp();

// Get root element and render app
const container = document.getElementById('root');

if (!container) {
  throw new Error('Root element not found. Make sure you have a div with id="root" in your HTML.');
}

const root = createRoot(container);

// Render the app with error boundary and network monitoring
root.render(
  <React.StrictMode>
    <ErrorBoundary>
      <NetworkMonitor>
        <App />
      </NetworkMonitor>
    </ErrorBoundary>
  </React.StrictMode>
);

// Hot Module Replacement (HMR) for development
if (process.env.NODE_ENV === 'development' && module.hot) {
  module.hot.accept('./App', () => {
    const NextApp = require('./App').default;
    root.render(
      <React.StrictMode>
        <ErrorBoundary>
          <NetworkMonitor>
            <NextApp />
          </NetworkMonitor>
        </ErrorBoundary>
      </React.StrictMode>
    );
  });
}

// Export for testing
export { ErrorBoundary, NetworkMonitor };