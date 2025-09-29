/**
 * Environment Configuration
 * 
 * Centralized access to environment variables with type safety and defaults
 */

// Validate required environment variables
const requiredEnvVars = [
  'VITE_API_BASE_URL',
];

const missingEnvVars = requiredEnvVars.filter(
  (envVar) => !import.meta.env[envVar]
);

if (missingEnvVars.length > 0) {
  console.error(
    `Missing required environment variables: ${missingEnvVars.join(', ')}`
  );
  console.error('Please create a .env file based on .env.example');
}

// Environment configuration object
export const config = {
  // API Configuration
  apiBaseUrl: import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api',
  
  // Authentication
  jwtSecret: import.meta.env.VITE_JWT_SECRET || 'fallback-secret',
  tokenExpiry: import.meta.env.VITE_TOKEN_EXPIRY || '24h',
  
  // File Upload
  maxFileSize: import.meta.env.VITE_MAX_FILE_SIZE || '5MB',
  allowedFileTypes: import.meta.env.VITE_ALLOWED_FILE_TYPES?.split(',') || [
    'image/jpeg',
    'image/png',
    'image/gif',
    'image/webp',
  ],
  
  // Maps
  googleMapsApiKey: import.meta.env.VITE_GOOGLE_MAPS_API_KEY || '',
  defaultLocation: {
    lat: parseFloat(import.meta.env.VITE_DEFAULT_LOCATION_LAT) || 28.6139,
    lng: parseFloat(import.meta.env.VITE_DEFAULT_LOCATION_LNG) || 77.2090,
  },
  
  // App Information
  appName: import.meta.env.VITE_APP_NAME || 'Food Connect',
  appVersion: import.meta.env.VITE_APP_VERSION || '1.0.0',
  appDescription: import.meta.env.VITE_APP_DESCRIPTION || 'Connecting food donors with NGOs',
  
  // Feature Flags
  features: {
    geolocation: import.meta.env.VITE_ENABLE_GEOLOCATION === 'true',
    realTimeNotifications: import.meta.env.VITE_ENABLE_REAL_TIME_NOTIFICATIONS === 'true',
    imageUpload: import.meta.env.VITE_ENABLE_IMAGE_UPLOAD === 'true',
    analytics: import.meta.env.VITE_ENABLE_ANALYTICS === 'true',
  },
  
  // Development
  debugMode: import.meta.env.VITE_DEBUG_MODE === 'true',
  mockApi: import.meta.env.VITE_MOCK_API === 'true',
  isDevelopment: import.meta.env.DEV,
  isProduction: import.meta.env.PROD,
  
  // Contact Information
  contactEmail: import.meta.env.VITE_CONTACT_EMAIL || 'support@foodconnect.org',
  feedbackEmail: import.meta.env.VITE_FEEDBACK_EMAIL || 'feedback@foodconnect.org',
  
  // Social Media
  socialMedia: {
    facebook: import.meta.env.VITE_FACEBOOK_URL || '',
    twitter: import.meta.env.VITE_TWITTER_URL || '',
    instagram: import.meta.env.VITE_INSTAGRAM_URL || '',
  },
  
  // Analytics
  analytics: {
    googleAnalyticsId: import.meta.env.VITE_GA_TRACKING_ID || '',
    hotjarId: import.meta.env.VITE_HOTJAR_ID || '',
  },
  
  // Error Reporting
  sentryDsn: import.meta.env.VITE_SENTRY_DSN || '',
  
  // Security
  security: {
    csrfTokenName: import.meta.env.VITE_CSRF_TOKEN_NAME || '_token',
    secureCookies: import.meta.env.VITE_SECURE_COOKIES === 'true',
  },
};

// Environment-specific logging
if (config.debugMode) {
  console.log('🔧 Environment Configuration:', config);
}

// Helper functions
export const utils = {
  /**
   * Check if a feature is enabled
   */
  isFeatureEnabled: (featureName) => {
    return config.features[featureName] || false;
  },
  
  /**
   * Get file size in bytes from string (e.g., "5MB" -> 5242880)
   */
  parseFileSize: (sizeStr) => {
    const units = { B: 1, KB: 1024, MB: 1024 * 1024, GB: 1024 * 1024 * 1024 };
    const match = sizeStr.match(/^(\d+(?:\.\d+)?)\s*(B|KB|MB|GB)$/i);
    
    if (!match) return 0;
    
    const value = parseFloat(match[1]);
    const unit = match[2].toUpperCase();
    
    return value * units[unit];
  },
  
  /**
   * Validate file type
   */
  isValidFileType: (fileType) => {
    return config.allowedFileTypes.includes(fileType);
  },
  
  /**
   * Build API URL
   */
  buildApiUrl: (endpoint) => {
    const baseUrl = config.apiBaseUrl.endsWith('/') 
      ? config.apiBaseUrl.slice(0, -1) 
      : config.apiBaseUrl;
    const cleanEndpoint = endpoint.startsWith('/') ? endpoint : `/${endpoint}`;
    
    return `${baseUrl}${cleanEndpoint}`;
  },
};

export default config;