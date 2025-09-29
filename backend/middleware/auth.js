import { verifyToken } from '../utils/jwt.js';
import User from '../models/User.js';

/**
 * Authentication Middleware for FoodConnect
 * 
 * Provides JWT token verification and user authentication
 * for protected routes in the application.
 */

/**
 * Verify JWT token and authenticate user
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object  
 * @param {Function} next - Express next middleware function
 */
export const auth = async (req, res, next) => {
  try {
    // Get token from Authorization header
    const authHeader = req.headers.authorization;
    
    if (!authHeader) {
      return res.status(401).json({
        success: false,
        message: 'No authorization header provided'
      });
    }

    // Extract token from "Bearer <token>" format
    if (!authHeader.startsWith('Bearer ')) {
      return res.status(401).json({
        success: false,
        message: 'Invalid authorization header format. Use "Bearer <token>"'
      });
    }

    const token = authHeader.slice(7); // Remove "Bearer " prefix

    if (!token) {
      return res.status(401).json({
        success: false,
        message: 'No token provided'
      });
    }

    // Verify token
    const decoded = verifyToken(token);
    
    if (!decoded || !decoded.userId) {
      return res.status(401).json({
        success: false,
        message: 'Invalid token payload'
      });
    }

    // Find user in database
    const user = await User.findById(decoded.userId);
    
    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'User not found'
      });
    }

    // Verify role consistency
    if (user.role !== decoded.role) {
      return res.status(401).json({
        success: false,
        message: 'Token role mismatch'
      });
    }

    // Attach user to request object for use in route handlers
    req.user = user;
    req.userId = user._id.toString();
    req.userRole = user.role;

    next();

  } catch (error) {
    console.error('Auth middleware error:', error);

    // Handle specific JWT errors
    if (error.message.includes('Token has expired')) {
      return res.status(401).json({
        success: false,
        message: 'Token has expired. Please login again.'
      });
    }

    if (error.message.includes('Invalid token')) {
      return res.status(401).json({
        success: false,
        message: 'Invalid token. Please login again.'
      });
    }

    // Generic authentication error
    res.status(401).json({
      success: false,
      message: 'Authentication failed'
    });
  }
};

/**
 * Role-based authorization middleware
 * @param {Array} allowedRoles - Array of allowed roles ['donor', 'ngo']
 * @returns {Function} - Express middleware function
 */
export const authorize = (allowedRoles) => {
  return (req, res, next) => {
    try {
      // Check if user is authenticated (auth middleware should run first)
      if (!req.user || !req.userRole) {
        return res.status(401).json({
          success: false,
          message: 'Authentication required'
        });
      }

      // Check if user's role is in allowed roles
      if (!allowedRoles.includes(req.userRole)) {
        return res.status(403).json({
          success: false,
          message: `Access denied. This endpoint requires ${allowedRoles.join(' or ')} role.`
        });
      }

      next();

    } catch (error) {
      console.error('Authorization middleware error:', error);

      res.status(403).json({
        success: false,
        message: 'Authorization failed'
      });
    }
  };
};

/**
 * Optional authentication middleware
 * Similar to auth middleware but doesn't fail if no token is provided
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object  
 * @param {Function} next - Express next middleware function
 */
export const optionalAuth = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    
    // If no authorization header, continue without authentication
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return next();
    }

    const token = authHeader.slice(7);
    
    if (!token) {
      return next();
    }

    // Try to verify token
    const decoded = verifyToken(token);
    
    if (decoded && decoded.userId) {
      // Find user in database
      const user = await User.findById(decoded.userId);
      
      if (user && user.role === decoded.role) {
        // Attach user to request if valid
        req.user = user;
        req.userId = user._id.toString();
        req.userRole = user.role;
      }
    }

    next();

  } catch (error) {
    // For optional auth, we continue even if token verification fails
    console.log('Optional auth failed:', error.message);
    next();
  }
};

/**
 * Middleware to ensure user owns the resource
 * @param {string} paramName - Name of the URL parameter containing the user ID
 * @returns {Function} - Express middleware function
 */
export const requireOwnership = (paramName = 'userId') => {
  return (req, res, next) => {
    try {
      // Check if user is authenticated
      if (!req.user || !req.userId) {
        return res.status(401).json({
          success: false,
          message: 'Authentication required'
        });
      }

      // Get resource user ID from URL parameters
      const resourceUserId = req.params[paramName];
      
      if (!resourceUserId) {
        return res.status(400).json({
          success: false,
          message: `Missing ${paramName} parameter`
        });
      }

      // Check if authenticated user owns the resource
      if (req.userId !== resourceUserId) {
        return res.status(403).json({
          success: false,
          message: 'Access denied. You can only access your own resources.'
        });
      }

      next();

    } catch (error) {
      console.error('Ownership middleware error:', error);

      res.status(403).json({
        success: false,
        message: 'Ownership verification failed'
      });
    }
  };
};

export default {
  auth,
  authorize,
  optionalAuth,
  requireOwnership
};