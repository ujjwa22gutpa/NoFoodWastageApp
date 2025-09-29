// Donor Profile API endpoint
export const getDonorProfile = async () => {
  return api.get('/api/donor/profile');
};
/**
 * API Service Layer
 * 
 * Centralized HTTP client for all backend communication using Axios.
 * Handles authentication, error handling, and request/response formatting.
 */

import axios from 'axios';

// API Configuration
const API_BASE_URL = 'http://localhost:5000';

// Create axios instance
const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to add auth token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('authToken');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor for error handling
api.interceptors.response.use(
  (response) => {
    return response.data;
  },
  (error) => {
    // Handle different error types
    if (error.response) {
      // Server responded with error status
      const { status, data } = error.response;
      
      // If 401, clear token and redirect to login
      if (status === 401) {
        localStorage.removeItem('authToken');
        localStorage.removeItem('user');
        window.location.href = '/auth';
      }
      
      // Return error message from backend
      throw new Error(data.message || `HTTP ${status}: ${data.error || 'Server Error'}`);
    } else if (error.request) {
      // Network error
      throw new Error('Network error: Unable to connect to server');
    } else {
      // Something else happened
      throw new Error(error.message || 'An unexpected error occurred');
    }
  }
);

// Authentication API endpoints
export const authAPI = {
  // Register new user
  register: async (userData) => {
    return api.post('/api/auth/register', userData);
  },

  // Login user
  login: async (email, password, role = 'donor') => {
    return api.post('/api/auth/login', { email, password, role });
  },

  // Get user profile
  getProfile: async () => {
    return api.get('/api/auth/profile');
  },

  // Refresh token
  refreshToken: async () => {
    return api.post('/api/auth/refresh');
  },

  // Logout user
  logout: async () => {
    return api.post('/api/auth/logout');
  },

  // Forgot password
  forgotPassword: async (email) => {
    return api.post('/api/auth/forgot-password', { email });
  },

  // Reset password with token
  resetPassword: async (token, newPassword) => {
    return api.post('/api/auth/reset-password', { token, newPassword });
  },

  // Request password reset OTP
  requestPasswordResetOTP: async (email) => {
    return api.post('/api/auth/request-password-reset-otp', { email });
  },

  // Reset password with OTP
  resetPasswordWithOTP: async (email, otp, newPassword) => {
    return api.post('/api/auth/reset-password-otp', { email, otp, newPassword });
  },

  // Check OTP status
  checkOTPStatus: async (email) => {
    return api.post('/api/auth/check-otp-status', { email });
  },
};

// Donor Analytics API endpoints
export const donorAPI = {
  getProfile: getDonorProfile,
  // Get donor statistics (monthly and all-time)
  getStats: async () => {
    return api.get('/api/analytics/donor/stats');
  },

  // Get donor badges and achievements
  getBadges: async () => {
    return api.get('/api/analytics/badges');
  },

  // Get donation history
  getDonations: async (page = 1, limit = 10) => {
    return api.get(`/api/donations?page=${page}&limit=${limit}`);
  },

  // Get specific donation by ID
  getDonation: async (donationId) => {
    return api.get(`/api/donations/${donationId}`);
  },

  // Create new donation
  createDonation: async (donationData) => {
    return api.post('/api/donations', donationData);
  },

  // Update donation (if still editable)
  updateDonation: async (donationId, donationData) => {
    return api.put(`/api/donations/${donationId}`, donationData);
  },

  // Cancel donation (if still cancellable)
  cancelDonation: async (donationId) => {
    return api.delete(`/api/donations/${donationId}`);
  },
};

// Leaderboard API endpoints
export const leaderboardAPI = {
  // Get leaderboard (both city and global)
  getLeaderboard: async () => {
    return api.get('/api/analytics/leaderboard');
  },

  // Get city leaderboard
  getCityLeaderboard: async (limit = 10) => {
    return api.get(`/api/analytics/leaderboard?type=city&limit=${limit}`);
  },

  // Get global leaderboard
  getGlobalLeaderboard: async (limit = 10) => {
    return api.get(`/api/analytics/leaderboard?type=global&limit=${limit}`);
  },

  // Get donor's rank information
  getDonorRank: async () => {
    return api.get('/api/analytics/donor/ranking');
  },
};

// Helper functions for token management
export const tokenUtils = {
  // Store token
  setToken: (token) => {
    localStorage.setItem('authToken', token);
  },

  // Get token
  getToken: () => {
    return localStorage.getItem('authToken');
  },

  // Remove token
  removeToken: () => {
    localStorage.removeItem('authToken');
    localStorage.removeItem('user');
  },

  // Check if user is authenticated
  isAuthenticated: () => {
    return !!localStorage.getItem('authToken');
  },
};

export default api;