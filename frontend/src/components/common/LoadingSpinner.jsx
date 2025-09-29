import React from 'react';
import { motion } from 'framer-motion';

/**
 * LoadingSpinner Component
 * 
 * Customizable loading spinner matching the existing design system
 */
export const LoadingSpinner = ({ 
  size = 'md', 
  color = 'green', 
  text = '', 
  fullScreen = false,
  className = '',
}) => {
  // Size variants
  const sizeClasses = {
    sm: 'w-4 h-4',
    md: 'w-8 h-8',
    lg: 'w-12 h-12',
    xl: 'w-16 h-16',
  };

  // Color variants (matching existing design system)
  const colorClasses = {
    green: 'border-green-500',
    blue: 'border-blue-500',
    gray: 'border-gray-500',
    white: 'border-white',
  };

  const spinnerClasses = `
    ${sizeClasses[size]}
    ${colorClasses[color]}
    border-2
    border-t-transparent
    rounded-full
    animate-spin
    ${className}
  `;

  const containerClasses = fullScreen
    ? 'fixed inset-0 bg-white bg-opacity-80 flex flex-col items-center justify-center z-50'
    : 'flex flex-col items-center justify-center p-4';

  return (
    <motion.div
      className={containerClasses}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.2 }}
    >
      <div className={spinnerClasses} role="status" aria-label="Loading">
        <span className="sr-only">Loading...</span>
      </div>
      
      {text && (
        <motion.p
          className="mt-3 text-gray-600 text-sm font-medium"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          {text}
        </motion.p>
      )}
    </motion.div>
  );
};

/**
 * LoadingDots Component
 * 
 * Alternative loading animation with bouncing dots
 */
export const LoadingDots = ({ 
  size = 'md', 
  color = 'green',
  className = '',
}) => {
  const sizeClasses = {
    sm: 'w-1 h-1',
    md: 'w-2 h-2',
    lg: 'w-3 h-3',
  };

  const colorClasses = {
    green: 'bg-green-500',
    blue: 'bg-blue-500',
    gray: 'bg-gray-500',
  };

  const dotClasses = `
    ${sizeClasses[size]}
    ${colorClasses[color]}
    rounded-full
    mx-1
  `;

  return (
    <div className={`flex items-center justify-center ${className}`}>
      {[0, 1, 2].map((index) => (
        <motion.div
          key={index}
          className={dotClasses}
          animate={{
            y: ['0%', '-100%', '0%'],
          }}
          transition={{
            duration: 0.6,
            repeat: Infinity,
            delay: index * 0.1,
            ease: 'easeInOut',
          }}
        />
      ))}
    </div>
  );
};

/**
 * LoadingCard Component
 * 
 * Loading placeholder that matches card layouts
 */
export const LoadingCard = ({ className = '' }) => {
  return (
    <div className={`bg-white rounded-lg shadow-md p-6 ${className}`}>
      <div className="animate-pulse">
        {/* Header */}
        <div className="flex items-center space-x-4 mb-4">
          <div className="w-12 h-12 bg-gray-300 rounded-full"></div>
          <div className="flex-1">
            <div className="h-4 bg-gray-300 rounded mb-2"></div>
            <div className="h-3 bg-gray-300 rounded w-2/3"></div>
          </div>
        </div>
        
        {/* Content */}
        <div className="space-y-3">
          <div className="h-4 bg-gray-300 rounded"></div>
          <div className="h-4 bg-gray-300 rounded w-5/6"></div>
          <div className="h-4 bg-gray-300 rounded w-4/6"></div>
        </div>
        
        {/* Footer */}
        <div className="flex justify-between items-center mt-6">
          <div className="h-8 bg-gray-300 rounded w-20"></div>
          <div className="h-8 bg-gray-300 rounded w-24"></div>
        </div>
      </div>
    </div>
  );
};

/**
 * LoadingTable Component
 * 
 * Loading placeholder for table layouts
 */
export const LoadingTable = ({ rows = 5, columns = 4, className = '' }) => {
  return (
    <div className={`bg-white rounded-lg shadow-md overflow-hidden ${className}`}>
      <div className="animate-pulse">
        {/* Table Header */}
        <div className="bg-gray-50 px-6 py-4 border-b border-gray-200">
          <div className="flex space-x-4">
            {Array.from({ length: columns }).map((_, index) => (
              <div key={index} className="h-4 bg-gray-300 rounded flex-1"></div>
            ))}
          </div>
        </div>
        
        {/* Table Rows */}
        {Array.from({ length: rows }).map((_, rowIndex) => (
          <div key={rowIndex} className="px-6 py-4 border-b border-gray-200 last:border-b-0">
            <div className="flex space-x-4">
              {Array.from({ length: columns }).map((_, colIndex) => (
                <div key={colIndex} className="h-4 bg-gray-300 rounded flex-1"></div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

/**
 * PageLoading Component
 * 
 * Full-page loading component with branding
 */
export const PageLoading = ({ message = 'Loading Food Connect...' }) => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-blue-50 flex items-center justify-center">
      <motion.div
        className="text-center"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        {/* Logo placeholder */}
        <motion.div
          className="w-16 h-16 bg-green-500 rounded-full mx-auto mb-6 flex items-center justify-center"
          animate={{ rotate: 360 }}
          transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}
        >
          <span className="text-white font-bold text-xl">FC</span>
        </motion.div>
        
        <h2 className="text-2xl font-semibold text-gray-800 mb-4">Food Connect</h2>
        
        <LoadingSpinner size="lg" color="green" text={message} />
        
        <motion.p
          className="text-gray-600 mt-4 text-sm"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.8 }}
        >
          Connecting donors with NGOs to reduce food waste
        </motion.p>
      </motion.div>
    </div>
  );
};

export default LoadingSpinner;