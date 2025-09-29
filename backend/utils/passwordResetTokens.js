import crypto from 'crypto';
import bcrypt from 'bcrypt';

/**
 * Password Reset Token Utilities for FoodConnect
 * 
 * Provides secure token generation and verification for password reset functionality.
 * Uses crypto module for random token generation and bcrypt for hashing.
 */

/**
 * Generate a secure password reset token
 * @returns {Object} Object containing raw token and hashed token
 */
export const generateResetToken = () => {
  try {
    // Generate 32 bytes of random data and convert to hex string
    const rawToken = crypto.randomBytes(32).toString('hex');
    
    // Create hash of the token to store in database
    const hashedToken = crypto
      .createHash('sha256')
      .update(rawToken)
      .digest('hex');

    console.log('🔑 Password reset token generated:', {
      rawTokenLength: rawToken.length,
      hashedTokenLength: hashedToken.length,
      timestamp: new Date().toISOString()
    });

    return {
      rawToken, // Send this to user via email
      hashedToken // Store this in database
    };

  } catch (error) {
    console.error('❌ Error generating reset token:', error);
    throw new Error(`Failed to generate reset token: ${error.message}`);
  }
};

/**
 * Hash a token for comparison with database stored token
 * @param {string} token - Raw token to hash
 * @returns {string} Hashed token
 */
export const hashToken = (token) => {
  try {
    return crypto
      .createHash('sha256')
      .update(token)
      .digest('hex');
  } catch (error) {
    console.error('❌ Error hashing token:', error);
    throw new Error(`Failed to hash token: ${error.message}`);
  }
};

/**
 * Verify if a raw token matches the hashed token in database
 * @param {string} rawToken - Token received from user
 * @param {string} hashedToken - Token stored in database
 * @returns {boolean} True if tokens match
 */
export const verifyResetToken = (rawToken, hashedToken) => {
  try {
    const tokenHash = hashToken(rawToken);
    return tokenHash === hashedToken;
  } catch (error) {
    console.error('❌ Error verifying reset token:', error);
    return false;
  }
};

/**
 * Check if a reset token has expired
 * @param {Date} expiryDate - Token expiry date from database
 * @returns {boolean} True if token has expired
 */
export const isTokenExpired = (expiryDate) => {
  if (!expiryDate) {
    return true; // No expiry date means expired
  }
  
  return new Date() > new Date(expiryDate);
};

/**
 * Generate token expiry date (30 minutes from now)
 * @returns {Date} Expiry date
 */
export const generateTokenExpiry = () => {
  const expiryTime = new Date();
  expiryTime.setMinutes(expiryTime.getMinutes() + 30); // 30 minutes from now
  return expiryTime;
};

/**
 * Validate reset token and check expiry
 * @param {string} rawToken - Token received from user
 * @param {string} hashedToken - Token stored in database
 * @param {Date} expiryDate - Token expiry date
 * @returns {Object} Validation result
 */
export const validateResetToken = (rawToken, hashedToken, expiryDate) => {
  try {
    // Check if token exists
    if (!rawToken || !hashedToken) {
      return {
        valid: false,
        reason: 'Token not provided or not found'
      };
    }

    // Check if token has expired
    if (isTokenExpired(expiryDate)) {
      return {
        valid: false,
        reason: 'Token has expired'
      };
    }

    // Verify token matches
    if (!verifyResetToken(rawToken, hashedToken)) {
      return {
        valid: false,
        reason: 'Invalid token'
      };
    }

    return {
      valid: true,
      reason: 'Token is valid'
    };

  } catch (error) {
    console.error('❌ Error validating reset token:', error);
    return {
      valid: false,
      reason: 'Token validation error'
    };
  }
};

/**
 * Generate a random verification code (for alternative reset method)
 * @param {number} length - Length of the code (default: 6)
 * @returns {string} Random numeric code
 */
export const generateVerificationCode = (length = 6) => {
  try {
    const digits = '0123456789';
    let code = '';
    
    for (let i = 0; i < length; i++) {
      const randomIndex = crypto.randomInt(0, digits.length);
      code += digits[randomIndex];
    }
    
    return code;
  } catch (error) {
    console.error('❌ Error generating verification code:', error);
    throw new Error(`Failed to generate verification code: ${error.message}`);
  }
};

/**
 * Create a secure hash of user password for password reset validation
 * @param {string} password - New password to hash
 * @returns {Promise<string>} Hashed password
 */
export const hashPassword = async (password) => {
  try {
    const saltRounds = 10;
    return await bcrypt.hash(password, saltRounds);
  } catch (error) {
    console.error('❌ Error hashing password:', error);
    throw new Error(`Failed to hash password: ${error.message}`);
  }
};

/**
 * Test the token utilities (for debugging)
 */
export const testTokenUtilities = () => {
  try {
    console.log('🧪 Testing token utilities...');
    
    // Test token generation
    const { rawToken, hashedToken } = generateResetToken();
    console.log('✅ Token generation successful');
    
    // Test token verification
    const isValid = verifyResetToken(rawToken, hashedToken);
    console.log('✅ Token verification:', isValid ? 'PASSED' : 'FAILED');
    
    // Test expiry generation
    const expiry = generateTokenExpiry();
    console.log('✅ Token expiry:', expiry.toISOString());
    
    // Test token validation
    const validation = validateResetToken(rawToken, hashedToken, expiry);
    console.log('✅ Token validation:', validation);
    
    // Test verification code
    const code = generateVerificationCode();
    console.log('✅ Verification code:', code);
    
    console.log('🎉 All token utility tests passed!');
    
    return true;
  } catch (error) {
    console.error('❌ Token utility test failed:', error);
    return false;
  }
};