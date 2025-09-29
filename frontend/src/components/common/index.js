// Export all common components from a central location
export { default as LoadingSpinner, LoadingDots, LoadingCard, LoadingTable, PageLoading } from './LoadingSpinner.jsx';
export { default as ErrorBoundary, ApiErrorDisplay, NetworkErrorDisplay } from './ErrorBoundary.jsx';
export { default as LogoutButton } from './LogoutButton.jsx';

/**
 * Common component exports for easy importing
 * 
 * Usage:
 * import { LoadingSpinner, ErrorBoundary } from '../components/common';
 * import { LoadingDots, ApiErrorDisplay } from '../components/common';
 */