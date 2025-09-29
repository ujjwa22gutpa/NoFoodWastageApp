import React, { createContext, useContext, useReducer, useEffect } from 'react';
import authService from '../services/authService.js';

/**
 * Authentication State Management
 * 
 * Provides centralized authentication state and functions
 */

// Initial authentication state
const initialState = {
  user: null,
  token: null,
  role: null,
  isAuthenticated: false,
  isLoading: true,
  error: null,
};

// Authentication action types
const AUTH_ACTIONS = {
  LOADING: 'AUTH_LOADING',
  LOGIN_SUCCESS: 'LOGIN_SUCCESS',
  LOGOUT: 'LOGOUT',
  UPDATE_USER: 'UPDATE_USER',
  SET_ERROR: 'SET_ERROR',
  CLEAR_ERROR: 'CLEAR_ERROR',
};

// Authentication reducer
const authReducer = (state, action) => {
  switch (action.type) {
    case AUTH_ACTIONS.LOADING:
      return {
        ...state,
        isLoading: action.payload,
      };

    case AUTH_ACTIONS.LOGIN_SUCCESS:
      return {
        ...state,
        user: action.payload.user,
        token: action.payload.token,
        role: action.payload.role,
        isAuthenticated: true,
        isLoading: false,
        error: null,
      };

    case AUTH_ACTIONS.LOGOUT:
      return {
        ...initialState,
        isLoading: false,
      };

    case AUTH_ACTIONS.UPDATE_USER:
      return {
        ...state,
        user: { ...state.user, ...action.payload },
        error: null,
      };

    case AUTH_ACTIONS.SET_ERROR:
      return {
        ...state,
        error: action.payload,
        isLoading: false,
      };

    case AUTH_ACTIONS.CLEAR_ERROR:
      return {
        ...state,
        error: null,
      };

    default:
      return state;
  }
};

// Create Auth Context
const AuthContext = createContext();

/**
 * AuthProvider Component
 * 
 * Wraps the app and provides authentication state and functions
 */
export const AuthProvider = ({ children }) => {
  const [state, dispatch] = useReducer(authReducer, initialState);

  // Initialize authentication state on app load
  useEffect(() => {
    const initializeAuth = () => {
      console.log('\n🔍 === AUTH CONTEXT INITIALIZATION ===');
      
      try {
        const token = localStorage.getItem('authToken');
        const role = localStorage.getItem('userRole');
        const userStr = localStorage.getItem('user');

        console.log('🔑 Token exists:', !!token);
        console.log('👤 Role:', role);
        console.log('📝 User string:', userStr);

        if (token && role && userStr) {
          const user = JSON.parse(userStr);
          console.log('✅ Parsed user data:', user);
          
          dispatch({
            type: AUTH_ACTIONS.LOGIN_SUCCESS,
            payload: { user, token, role },
          });
        } else {
          console.log('❌ Missing auth data, setting loading to false');
          dispatch({ type: AUTH_ACTIONS.LOADING, payload: false });
        }
      } catch (error) {
        console.error('❌ Failed to initialize auth:', error);
        // Clear potentially corrupted data
        localStorage.removeItem('authToken');
        localStorage.removeItem('userRole');
        localStorage.removeItem('user');
        dispatch({ type: AUTH_ACTIONS.LOADING, payload: false });
      }
    };

    initializeAuth();
  }, []);

  // Authentication functions
  const login = async (email, password, role = 'donor') => {
    try {
      dispatch({ type: AUTH_ACTIONS.LOADING, payload: true });
      dispatch({ type: AUTH_ACTIONS.CLEAR_ERROR });

      const result = await authService.login(email, password, role);

      if (result.success) {
        dispatch({
          type: AUTH_ACTIONS.LOGIN_SUCCESS,
          payload: {
            user: result.user,
            token: result.token,
            role: role,
          },
        });

        return { success: true, user: result.user };
      } else {
        dispatch({ type: AUTH_ACTIONS.SET_ERROR, payload: result.message });
        return { success: false, error: result.message };
      }
    } catch (error) {
      const errorMessage = error.message || 'Login failed. Please try again.';
      dispatch({ type: AUTH_ACTIONS.SET_ERROR, payload: errorMessage });
      return { success: false, error: errorMessage };
    }
  };

  const register = async (userData) => {
    try {
      dispatch({ type: AUTH_ACTIONS.LOADING, payload: true });
      dispatch({ type: AUTH_ACTIONS.CLEAR_ERROR });

      const result = await authService.register(userData);

      if (result.success) {
        dispatch({
          type: AUTH_ACTIONS.LOGIN_SUCCESS,
          payload: {
            user: result.user,
            token: result.token,
            role: userData.role,
          },
        });

        return { success: true, user: result.user };
      } else {
        dispatch({ type: AUTH_ACTIONS.SET_ERROR, payload: result.message });
        return { success: false, error: result.message };
      }
    } catch (error) {
      const errorMessage = error.message || 'Registration failed. Please try again.';
      dispatch({ type: AUTH_ACTIONS.SET_ERROR, payload: errorMessage });
      return { success: false, error: errorMessage };
    }
  };

  const logout = async () => {
    try {
      await authService.logout();
    } catch (error) {
      console.warn('Logout API call failed:', error);
    } finally {
      dispatch({ type: AUTH_ACTIONS.LOGOUT });
    }
  };

  const updateUser = (userData) => {
    try {
      dispatch({ type: AUTH_ACTIONS.UPDATE_USER, payload: userData });
      
      // Update localStorage
      const updatedUser = { ...state.user, ...userData };
      localStorage.setItem('user', JSON.stringify(updatedUser));
    } catch (error) {
      console.error('Failed to update user:', error);
      dispatch({ 
        type: AUTH_ACTIONS.SET_ERROR, 
        payload: 'Failed to update user information' 
      });
    }
  };

  const refreshToken = async () => {
    try {
      const response = await authService.refreshToken();
      
      // Update token in state (user and role remain the same)
      dispatch({
        type: AUTH_ACTIONS.LOGIN_SUCCESS,
        payload: {
          user: state.user,
          token: response.token,
          role: state.role,
        },
      });

      return true;
    } catch (error) {
      console.error('Token refresh failed:', error);
      // Force logout on token refresh failure
      dispatch({ type: AUTH_ACTIONS.LOGOUT });
      return false;
    }
  };

  const clearError = () => {
    dispatch({ type: AUTH_ACTIONS.CLEAR_ERROR });
  };

  // Helper functions
  const hasRole = (requiredRole) => {
    return state.role === requiredRole;
  };

  const hasAnyRole = (requiredRoles) => {
    return requiredRoles.includes(state.role);
  };

  const isUserType = (userType) => {
    return state.role === userType;
  };

  // Context value
  const value = {
    // State
    ...state,
    
    // Actions
    login,
    register,
    logout,
    updateUser,
    refreshToken,
    clearError,
    
    // Helpers
    hasRole,
    hasAnyRole,
    isUserType,
    isDonor: state.role === 'donor',
    isNGO: state.role === 'ngo',
    isAdmin: state.role === 'admin',
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

/**
 * useAuth Hook
 * 
 * Custom hook to access authentication context
 */
export const useAuth = () => {
  const context = useContext(AuthContext);
  
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  
  return context;
};

/**
 * Authentication Route Guards
 * 
 * Higher-order components for protecting routes
 */

// Require authentication
export const RequireAuth = ({ children, fallback = null }) => {
  const { isAuthenticated, isLoading } = useAuth();
  
  if (isLoading) {
    return fallback || <div>Loading...</div>;
  }
  
  if (!isAuthenticated) {
    return fallback || <div>Please log in to access this page.</div>;
  }
  
  return children;
};

// Require specific role
export const RequireRole = ({ role, children, fallback = null }) => {
  const { hasRole, isLoading } = useAuth();
  
  if (isLoading) {
    return fallback || <div>Loading...</div>;
  }
  
  if (!hasRole(role)) {
    return fallback || <div>You don't have permission to access this page.</div>;
  }
  
  return children;
};

// Require any of specified roles
export const RequireAnyRole = ({ roles, children, fallback = null }) => {
  const { hasAnyRole, isLoading } = useAuth();
  
  if (isLoading) {
    return fallback || <div>Loading...</div>;
  }
  
  if (!hasAnyRole(roles)) {
    return fallback || <div>You don't have permission to access this page.</div>;
  }
  
  return children;
};

export default AuthContext;