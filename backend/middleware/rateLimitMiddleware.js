/**
 * Rate Limiting Middleware for Food Connect Platform
 * 
 * Implements rate limiting to prevent abuse and ensure fair usage.
 * Different limits for different types of operations.
 */

import rateLimit from 'express-rate-limit';

/**
 * Create rate limit middleware with custom options
 * @param {Object} options - Rate limiting options
 * @returns {Function} Express middleware function
 */
export const rateLimitMiddleware = (options = {}) => {
  const defaultOptions = {
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 100, // Limit each IP to 100 requests per windowMs
    message: {
      success: false,
      message: 'Too many requests from this IP, please try again later.',
      retryAfter: Math.ceil(options.windowMs / 1000) || 900 // in seconds
    },
    standardHeaders: true, // Return rate limit info in the `RateLimit-*` headers
    legacyHeaders: false, // Disable the `X-RateLimit-*` headers
    // Skip rate limiting for certain conditions
    skip: (req) => {
      // Skip rate limiting in test environment
      return process.env.NODE_ENV === 'test';
    },
    // Custom handler for when limit is exceeded
    handler: (req, res) => {
      const retryAfter = Math.ceil(options.windowMs / 1000) || 900;
      
      res.status(429).json({
        success: false,
        message: 'Rate limit exceeded. Too many requests from this user/IP.',
        retryAfter,
        limit: options.max || 100,
        windowMs: options.windowMs || 900000
      });
    }
  };

  // Merge custom options with defaults
  const finalOptions = { ...defaultOptions, ...options };

  return rateLimit(finalOptions);
};

/**
 * Preset rate limiters for common use cases
 */

// General API rate limiter
export const generalRateLimit = rateLimitMiddleware({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // 100 requests per 15 minutes
  message: {
    success: false,
    message: 'Too many API requests, please try again in 15 minutes.'
  }
});

// Strict rate limiter for sensitive operations
export const strictRateLimit = rateLimitMiddleware({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: 5, // 5 requests per hour
  message: {
    success: false,
    message: 'Too many sensitive operations, please try again in 1 hour.'
  }
});

// Authentication rate limiter
export const authRateLimit = rateLimitMiddleware({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 10, // 10 login attempts per 15 minutes
  message: {
    success: false,
    message: 'Too many authentication attempts, please try again in 15 minutes.'
  }
});

// Donation creation rate limiter
export const donationCreationLimit = rateLimitMiddleware({
  windowMs: 60 * 1000, // 1 minute
  max: 5, // 5 donations per minute
  message: {
    success: false,
    message: 'Too many donations created, please wait a minute before creating more.'
  }
});

// File upload rate limiter
export const uploadRateLimit = rateLimitMiddleware({
  windowMs: 60 * 1000, // 1 minute
  max: 10, // 10 uploads per minute
  message: {
    success: false,
    message: 'Too many file uploads, please wait a minute.'
  }
});

// Search/query rate limiter
export const searchRateLimit = rateLimitMiddleware({
  windowMs: 60 * 1000, // 1 minute
  max: 30, // 30 searches per minute
  message: {
    success: false,
    message: 'Too many search requests, please wait a minute.'
  }
});

export default {
  rateLimitMiddleware,
  generalRateLimit,
  strictRateLimit,
  authRateLimit,
  donationCreationLimit,
  uploadRateLimit,
  searchRateLimit
};