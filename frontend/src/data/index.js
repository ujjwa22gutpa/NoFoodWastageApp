// Export all mock data from a central location
export * from './donorData.js';
export * from './donationData.js';
export * from './ngoData.js';

/**
 * Central Mock Data Export
 * 
 * Usage:
 * import { mockDonations, mockDonorProfiles, mockNGOProfiles } from '../data';
 * import { DONATION_STATUS, FOOD_TYPES, NGO_CATEGORIES } from '../data';
 */

// Combined statistics for dashboard overview
export const mockAppStats = {
  totalDonors: 1250,
  totalNGOs: 85,
  totalDonations: 2847,
  totalMealsDistributed: 45600,
  totalKgSaved: 12800,
  totalValueSaved: 125000,
  citiesServed: 15,
  activeUsers: 892,
  monthlyGrowth: {
    donors: 12, // percentage
    ngos: 8,
    donations: 15,
    meals: 18
  }
};

// Feature flags for mock data
export const mockFeatureFlags = {
  showRealTimeUpdates: true,
  enableImageUpload: true,
  enableLocationTracking: true,
  showLeaderboards: true,
  enableNotifications: true,
  showAnalytics: false // disable for development
};

// Mock API response templates
export const mockApiResponses = {
  success: (data, message = "Success") => ({
    success: true,
    message,
    data,
    timestamp: new Date().toISOString()
  }),
  
  error: (message = "An error occurred", code = 500) => ({
    success: false,
    message,
    error: {
      code,
      details: message
    },
    timestamp: new Date().toISOString()
  }),
  
  pagination: (data, page = 1, limit = 10, total = null) => ({
    success: true,
    data,
    pagination: {
      page,
      limit,
      total: total || data.length,
      totalPages: Math.ceil((total || data.length) / limit),
      hasNext: page * limit < (total || data.length),
      hasPrev: page > 1
    },
    timestamp: new Date().toISOString()
  })
};

// Utility function to simulate API delay
export const simulateApiDelay = (ms = 1000) => {
  return new Promise(resolve => setTimeout(resolve, ms));
};

// Mock error scenarios for testing
export const mockErrorScenarios = {
  networkError: () => {
    throw new Error("Network connection failed");
  },
  
  serverError: () => {
    throw new Error("Internal server error");
  },
  
  authError: () => {
    throw new Error("Authentication required");
  },
  
  validationError: (field) => {
    throw new Error(`Validation failed: ${field} is required`);
  },
  
  notFoundError: (resource) => {
    throw new Error(`${resource} not found`);
  }
};