import React from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';

/**
 * LogoutButton Component
 * 
 * Reusable logout button with consistent styling and functionality
 */
const LogoutButton = ({ className = '', size = 'default', forceVisible = false }) => {
  const { logout, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    try {
      await logout();
      navigate('/'); // Redirect to landing page
    } catch (error) {
      console.error('Logout failed:', error);
      // Still redirect even if logout API fails
      navigate('/');
    }
  };

  // For development: Show button even when not authenticated if forceVisible is true
  // TODO: Remove forceVisible prop once authentication is fully connected
  if (!isAuthenticated && !forceVisible) {
    console.log('LogoutButton: User not authenticated, hiding button');
    return null;
  }

  // Size variants
  const sizeClasses = {
    small: 'px-3 py-2 text-sm',
    default: 'px-4 py-2 text-sm',
    large: 'px-6 py-3 text-base',
    xl: 'px-6 py-3 text-base' // Matches New Donation button
  };

  // Font weight variants
  const fontClasses = {
    small: 'font-medium',
    default: 'font-medium', 
    large: 'font-semibold',
    xl: 'font-semibold' // Matches New Donation button
  };

  // Border radius variants
  const radiusClasses = {
    small: 'rounded-lg',
    default: 'rounded-lg',
    large: 'rounded-xl',
    xl: 'rounded-xl' // Matches New Donation button
  };

  // Shadow variants
  const shadowClasses = {
    small: 'shadow-md hover:shadow-lg',
    default: 'shadow-md hover:shadow-lg',
    large: 'shadow-lg hover:shadow-xl',
    xl: 'shadow-lg hover:shadow-xl' // Matches New Donation button
  };

  return (
    <motion.button
      onClick={handleLogout}
      className={`
        flex items-center space-x-2 
        bg-red-500 hover:bg-red-600 
        text-white 
        transition-all duration-200
        ${sizeClasses[size]}
        ${fontClasses[size]}
        ${radiusClasses[size]}
        ${shadowClasses[size]}
        ${className}
      `}
      whileHover={{ 
        scale: 1.05, 
        y: -1
      }}
      whileTap={{ scale: 0.95 }}
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.3 }}
    >
      {/* Logout Icon */}
      <svg
        className="w-4 h-4"
        fill="none"
        stroke="currentColor"
        viewBox="0 0 24 24"
        xmlns="http://www.w3.org/2000/svg"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={2}
          d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"
        />
      </svg>
      <span>Logout</span>
    </motion.button>
  );
};

export default LogoutButton;