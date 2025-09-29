import React from 'react';
import { motion } from 'framer-motion';

/**
 * ErrorBoundary Component
 * 
 * Catches JavaScript errors and displays a fallback UI
 */
class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { 
      hasError: false, 
      error: null, 
      errorInfo: null 
    };
  }

  static getDerivedStateFromError(error) {
    // Update state so the next render will show the fallback UI
    return { hasError: true };
  }

  componentDidCatch(error, errorInfo) {
    // Log error details
    console.error('ErrorBoundary caught an error:', error, errorInfo);
    
    this.setState({
      error,
      errorInfo,
    });

    // Report error to monitoring service (e.g., Sentry)
    if (window.Sentry) {
      window.Sentry.captureException(error);
    }
  }

  handleRetry = () => {
    this.setState({ 
      hasError: false, 
      error: null, 
      errorInfo: null 
    });
  };

  render() {
    if (this.state.hasError) {
      // Custom fallback UI
      const { fallback: Fallback, showDetails = false } = this.props;
      
      if (Fallback) {
        return <Fallback error={this.state.error} retry={this.handleRetry} />;
      }

      return (
        <ErrorFallback 
          error={this.state.error} 
          errorInfo={this.state.errorInfo}
          retry={this.handleRetry}
          showDetails={showDetails}
        />
      );
    }

    return this.props.children;
  }
}

/**
 * ErrorFallback Component
 * 
 * Default error fallback UI
 */
const ErrorFallback = ({ error, errorInfo, retry, showDetails = false }) => {
  return (
    <motion.div
      className="min-h-screen bg-gradient-to-br from-red-50 to-orange-50 flex items-center justify-center p-4"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.5 }}
    >
      <div className="max-w-md w-full bg-white rounded-lg shadow-lg p-8 text-center">
        {/* Error Icon */}
        <motion.div
          className="w-16 h-16 bg-red-100 rounded-full mx-auto mb-6 flex items-center justify-center"
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ delay: 0.2, type: 'spring' }}
        >
          <svg
            className="w-8 h-8 text-red-500"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.963-.833-2.732 0L4.082 16.5c-.77.833.192 2.5 1.732 2.5z"
            />
          </svg>
        </motion.div>

        <h2 className="text-2xl font-semibold text-gray-800 mb-4">
          Oops! Something went wrong
        </h2>

        <p className="text-gray-600 mb-6">
          We're sorry, but something unexpected happened. Our team has been notified.
        </p>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <motion.button
            onClick={retry}
            className="px-6 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 transition-colors duration-200 font-medium"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            Try Again
          </motion.button>

          <motion.button
            onClick={() => window.location.href = '/'}
            className="px-6 py-2 bg-gray-500 text-white rounded-lg hover:bg-gray-600 transition-colors duration-200 font-medium"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            Go Home
          </motion.button>
        </div>

        {/* Error Details (for development) */}
        {showDetails && error && (
          <details className="mt-6 text-left">
            <summary className="cursor-pointer text-sm text-gray-500 hover:text-gray-700">
              Technical Details
            </summary>
            <div className="mt-2 p-4 bg-gray-100 rounded-lg text-xs font-mono overflow-auto max-h-40">
              <div className="text-red-600 font-semibold mb-2">
                {error.toString()}
              </div>
              {errorInfo && (
                <div className="text-gray-700">
                  {errorInfo.componentStack}
                </div>
              )}
            </div>
          </details>
        )}
      </div>
    </motion.div>
  );
};

/**
 * ApiErrorDisplay Component
 * 
 * Specialized component for displaying API errors
 */
export const ApiErrorDisplay = ({ 
  error, 
  retry, 
  className = '',
  size = 'normal'
}) => {
  const getErrorMessage = (error) => {
    if (typeof error === 'string') return error;
    if (error?.message) return error.message;
    if (error?.data?.message) return error.data.message;
    return 'An unexpected error occurred';
  };

  const getErrorCode = (error) => {
    if (error?.status) return error.status;
    if (error?.code) return error.code;
    return null;
  };

  const sizeClasses = {
    small: 'p-4 text-sm',
    normal: 'p-6',
    large: 'p-8 text-lg',
  };

  return (
    <motion.div
      className={`bg-red-50 border border-red-200 rounded-lg ${sizeClasses[size]} ${className}`}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
    >
      <div className="flex items-start">
        <div className="flex-shrink-0">
          <svg
            className="w-5 h-5 text-red-400 mt-1"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
            />
          </svg>
        </div>
        <div className="ml-3 flex-1">
          <h3 className="text-red-800 font-medium">
            Error {getErrorCode(error) && `(${getErrorCode(error)})`}
          </h3>
          <p className="text-red-700 mt-1">
            {getErrorMessage(error)}
          </p>
          {retry && (
            <motion.button
              onClick={retry}
              className="mt-3 text-sm text-red-600 hover:text-red-800 font-medium underline"
              whileHover={{ scale: 1.05 }}
            >
              Try again
            </motion.button>
          )}
        </div>
      </div>
    </motion.div>
  );
};

/**
 * NetworkErrorDisplay Component
 * 
 * Specialized component for network connectivity issues
 */
export const NetworkErrorDisplay = ({ retry, className = '' }) => {
  return (
    <motion.div
      className={`bg-orange-50 border border-orange-200 rounded-lg p-6 text-center ${className}`}
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.3 }}
    >
      <div className="w-12 h-12 bg-orange-100 rounded-full mx-auto mb-4 flex items-center justify-center">
        <svg
          className="w-6 h-6 text-orange-500"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8"
          />
        </svg>
      </div>
      
      <h3 className="text-orange-800 font-medium mb-2">
        Connection Problem
      </h3>
      
      <p className="text-orange-700 mb-4">
        Please check your internet connection and try again.
      </p>
      
      {retry && (
        <motion.button
          onClick={retry}
          className="px-4 py-2 bg-orange-500 text-white rounded-lg hover:bg-orange-600 transition-colors duration-200"
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
        >
          Retry Connection
        </motion.button>
      )}
    </motion.div>
  );
};

export { ErrorBoundary };
export default ErrorBoundary;