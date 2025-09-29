import jwt from 'jsonwebtoken';

/**
 * JWT Utilities for FoodConnect Authentication
 * 
 * Provides token generation and verification functionality
 * for secure user authentication across the application.
 */

/**
 * Generate JWT token for authenticated user
 * @param {Object} payload - User data to include in token
 * @param {string} payload.userId - User's MongoDB ObjectId
 * @param {string} payload.role - User's role (donor/ngo)
 * @returns {string} - Signed JWT token
 */
export const generateToken = (payload) => {
  try {
    const { userId, role } = payload;
    
    // Validate required payload fields
    if (!userId || !role) {
      throw new Error('UserId and role are required for token generation');
    }

    // Validate role
    if (!['donor', 'ngo'].includes(role)) {
      throw new Error('Invalid role provided for token generation');
    }

    // Generate token with 1 hour expiration
    const token = jwt.sign(
      { 
        userId, 
        role,
        iat: Math.floor(Date.now() / 1000) // Issued at timestamp
      },
      process.env.JWT_SECRET,
      { 
        expiresIn: '1h', // Token expires in 1 hour
        issuer: 'foodconnect-backend',
        audience: 'foodconnect-frontend'
      }
    );

    return token;
  } catch (error) {
    throw new Error(`Token generation failed: ${error.message}`);
  }
};

/**
 * Verify and decode JWT token
 * @param {string} token - JWT token to verify
 * @returns {Object} - Decoded token payload
 * @throws {Error} - If token is invalid or expired
 */
export const verifyToken = (token) => {
  try {
    if (!token) {
      throw new Error('No token provided');
    }

    // Remove 'Bearer ' prefix if present
    const cleanToken = token.startsWith('Bearer ') 
      ? token.slice(7) 
      : token;

    // Verify token
    const decoded = jwt.verify(
      cleanToken, 
      process.env.JWT_SECRET,
      {
        issuer: 'foodconnect-backend',
        audience: 'foodconnect-frontend'
      }
    );

    // Validate decoded payload structure
    if (!decoded.userId || !decoded.role) {
      throw new Error('Invalid token payload structure');
    }

    return decoded;
  } catch (error) {
    if (error.name === 'JsonWebTokenError') {
      throw new Error('Invalid token');
    } else if (error.name === 'TokenExpiredError') {
      throw new Error('Token has expired');
    } else if (error.name === 'NotBeforeError') {
      throw new Error('Token not active yet');
    } else {
      throw new Error(`Token verification failed: ${error.message}`);
    }
  }
};

/**
 * Generate refresh token (longer expiration)
 * @param {Object} payload - User data to include in token
 * @returns {string} - Signed refresh token
 */
export const generateRefreshToken = (payload) => {
  try {
    const { userId, role } = payload;
    
    if (!userId || !role) {
      throw new Error('UserId and role are required for refresh token generation');
    }

    // Generate refresh token with 7 days expiration
    const refreshToken = jwt.sign(
      { 
        userId, 
        role,
        type: 'refresh',
        iat: Math.floor(Date.now() / 1000)
      },
      process.env.JWT_SECRET,
      { 
        expiresIn: '7d', // Refresh token expires in 7 days
        issuer: 'foodconnect-backend',
        audience: 'foodconnect-frontend'
      }
    );

    return refreshToken;
  } catch (error) {
    throw new Error(`Refresh token generation failed: ${error.message}`);
  }
};

/**
 * Decode token without verification (for debugging)
 * @param {string} token - JWT token to decode
 * @returns {Object} - Decoded token payload
 */
export const decodeToken = (token) => {
  try {
    const cleanToken = token.startsWith('Bearer ') 
      ? token.slice(7) 
      : token;
    
    return jwt.decode(cleanToken);
  } catch (error) {
    throw new Error(`Token decode failed: ${error.message}`);
  }
};

/**
 * Check if token is expired
 * @param {string} token - JWT token to check
 * @returns {boolean} - True if token is expired
 */
export const isTokenExpired = (token) => {
  try {
    const decoded = decodeToken(token);
    const currentTime = Math.floor(Date.now() / 1000);
    
    return decoded.exp < currentTime;
  } catch (error) {
    return true; // Consider invalid tokens as expired
  }
};

export default {
  generateToken,
  verifyToken,
  generateRefreshToken,
  decodeToken,
  isTokenExpired
};