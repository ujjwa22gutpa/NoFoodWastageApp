import User from '../models/User.js';
import { generateToken, generateRefreshToken } from '../utils/jwt.js';
import { sendPasswordResetEmail, sendPasswordResetOTP } from '../utils/emailService.js';
import { 
  generateResetToken, 
  validateResetToken, 
  generateTokenExpiry
} from '../utils/passwordResetTokens.js';
import {
  generateOTPPackage,
  validateOTP,
  getOTPTimeRemaining
} from '../utils/otpUtilities.js';

/**
 * Authentication Controller for FoodConnect
 * 
 * Handles user registration, login, profile management, and logout
 * Ensures proper validation, security, and frontend compatibility
 */

/**
 * Register new user (donor or NGO)
 * POST /auth/register
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
export const register = async (req, res) => {
  try {
    const { name, email, password, role, organizationName } = req.body;

    // Input validation
    if (!name || !email || !password || !role) {
      return res.status(400).json({
        success: false,
        message: 'Name, email, password, and role are required'
      });
    }

    // Validate role
    if (!['donor', 'ngo'].includes(role)) {
      return res.status(400).json({
        success: false,
        message: 'Role must be either "donor" or "ngo"'
      });
    }

    // Validate organization name for NGOs
    if (role === 'ngo' && (!organizationName || organizationName.trim().length === 0)) {
      return res.status(400).json({
        success: false,
        message: 'Organization name is required for NGO registration'
      });
    }

    // Validate that donors don't provide organization name
    if (role === 'donor' && organizationName && organizationName.trim().length > 0) {
      return res.status(400).json({
        success: false,
        message: 'Organization name should not be provided for donor registration'
      });
    }

    // Validate email format
    const emailRegex = /^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/;
    if (!emailRegex.test(email)) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a valid email address'
      });
    }

    // Validate password length
    if (password.length < 6) {
      return res.status(400).json({
        success: false,
        message: 'Password must be at least 6 characters long'
      });
    }

    // Check if user already exists
    const existingUser = await User.findByEmail(email);
    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: 'User with this email already exists'
      });
    }

    // Create user data object
    const userData = {
      name: name.trim(),
      email: email.toLowerCase().trim(),
      password, // Will be hashed by User model pre-save hook
      role
    };

    // Add organization name for NGOs
    if (role === 'ngo') {
      userData.organizationName = organizationName.trim();
    }

    // Create new user
    const newUser = new User(userData);
    await newUser.save();

    // Generate JWT token for immediate login
    const token = generateToken({
      userId: newUser._id.toString(),
      role: newUser.role
    });

    // Prepare user object for response (password already excluded by User model)
    const userResponse = {
      id: newUser._id,
      name: newUser.name,
      email: newUser.email,
      role: newUser.role,
      createdAt: newUser.createdAt,
      updatedAt: newUser.updatedAt
    };

    // Add organization name to response for NGOs
    if (newUser.role === 'ngo' && newUser.organizationName) {
      userResponse.organizationName = newUser.organizationName;
    }

    // Success response
    const response = {
      success: true,
      message: 'User registered successfully and logged in.',
      token,
      user: userResponse
    };

    res.status(201).json(response);

  } catch (error) {
    console.error('Registration error:', error);

    // Handle mongoose validation errors
    if (error.name === 'ValidationError') {
      const validationErrors = Object.values(error.errors).map(err => err.message);
      return res.status(400).json({
        success: false,
        message: validationErrors.join(', ')
      });
    }

    // Handle duplicate key error (email already exists)
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: 'User with this email already exists'
      });
    }

    // Generic server error
    res.status(500).json({
      success: false,
      message: 'Internal server error during registration'
    });
  }
};

/**
 * Login user
 * POST /auth/login
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
export const login = async (req, res) => {
  try {
    const { email, password, role } = req.body;

    // Input validation
    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Email and password are required'
      });
    }

    // Validate role if provided
    if (role && !['donor', 'ngo'].includes(role)) {
      return res.status(400).json({
        success: false,
        message: 'Role must be either "donor" or "ngo"'
      });
    }

    // Find user by email
    const user = await User.findByEmail(email);
    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password'
      });
    }

    // Verify role if provided (frontend sends role for verification)
    if (role && user.role !== role) {
      return res.status(401).json({
        success: false,
        message: 'Invalid credentials for the specified role'
      });
    }

    // Verify password
    const isPasswordValid = await user.comparePassword(password);
    if (!isPasswordValid) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password'
      });
    }

    // Generate JWT token
    const token = generateToken({
      userId: user._id.toString(),
      role: user.role
    });

    // Prepare user object for response
    const userResponse = {
      id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt
    };

    // Add organization name to response for NGOs
    if (user.role === 'ngo' && user.organizationName) {
      userResponse.organizationName = user.organizationName;
    }

    // Success response
    res.status(200).json({
      success: true,
      message: 'Login successful',
      token,
      user: userResponse
    });

  } catch (error) {
    console.error('Login error:', error);

    res.status(500).json({
      success: false,
      message: 'Internal server error during login'
    });
  }
};

/**
 * Get user profile (protected route)
 * GET /auth/profile
 * @param {Object} req - Express request object (with user from auth middleware)
 * @param {Object} res - Express response object
 */
export const getProfile = async (req, res) => {
  try {
    // User is attached to req by auth middleware
    const user = req.user;

    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'User not found'
      });
    }

    // Prepare user object for response
    const userResponse = {
      id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt
    };

    // Add organization name to response for NGOs
    if (user.role === 'ngo' && user.organizationName) {
      userResponse.organizationName = user.organizationName;
    }

    res.status(200).json({
      success: true,
      user: userResponse
    });

  } catch (error) {
    console.error('Profile error:', error);

    res.status(500).json({
      success: false,
      message: 'Internal server error while fetching profile'
    });
  }
};

/**
 * Logout user
 * POST /auth/logout
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
export const logout = async (req, res) => {
  try {
    // In a stateless JWT system, logout is mainly handled on the frontend
    // by removing the token from storage. 
    
    // Check if user was authenticated (optional)
    const userName = req.user ? req.user.name : 'User';
    
    // Log the logout attempt for security monitoring
    if (req.user) {
      console.log(`User ${userName} (${req.user.email}) logged out successfully`);
    } else {
      console.log('Anonymous logout request processed');
    }
    
    res.status(200).json({
      success: true,
      message: 'Logged out successfully',
      data: {
        user: req.user ? req.user.name : null,
        timestamp: new Date().toISOString()
      }
    });

  } catch (error) {
    console.error('Logout error:', error);

    res.status(500).json({
      success: false,
      message: 'Internal server error during logout'
    });
  }
};

/**
 * Refresh JWT token
 * POST /auth/refresh
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
export const refreshToken = async (req, res) => {
  try {
    // User is attached to req by auth middleware
    const user = req.user;

    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'User not found'
      });
    }

    // Generate new access token
    const newToken = generateToken({
      userId: user._id.toString(),
      role: user.role
    });

    res.status(200).json({
      success: true,
      message: 'Token refreshed successfully',
      token: newToken
    });

  } catch (error) {
    console.error('Token refresh error:', error);

    res.status(500).json({
      success: false,
      message: 'Internal server error during token refresh'
    });
  }
};

/**
 * Forgot Password - Send password reset email
 * POST /auth/forgot-password
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
export const forgotPassword = async (req, res) => {
  try {
    const { email } = req.body;

    // Validate input
    if (!email) {
      return res.status(400).json({
        success: false,
        message: 'Email is required'
      });
    }

    // Validate email format
    const emailRegex = /^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/;
    if (!emailRegex.test(email)) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a valid email address'
      });
    }

    // Find user by email
    const user = await User.findByEmail(email.toLowerCase().trim());
    
    // Always return success to prevent email enumeration attacks
    // Don't reveal whether the email exists or not
    const successResponse = {
      success: true,
      message: 'If your email is registered with us, you will receive a password reset link shortly.'
    };

    if (!user) {
      // Log the attempt for security monitoring
      console.log(`🚨 Password reset attempted for non-existent email: ${email}`);
      return res.status(200).json(successResponse);
    }

    // Generate reset token
    const { rawToken, hashedToken } = generateResetToken();
    const tokenExpiry = generateTokenExpiry();

    // Save reset token to user record
    user.resetPasswordToken = hashedToken;
    user.resetPasswordExpires = tokenExpiry;
    await user.save();

    // Send password reset email
    try {
      await sendPasswordResetEmail(email, rawToken, user.name);
      
      console.log(`✅ Password reset email sent to: ${email}`);
      
      res.status(200).json(successResponse);

    } catch (emailError) {
      // Clear the token if email fails
      user.resetPasswordToken = undefined;
      user.resetPasswordExpires = undefined;
      await user.save();

      console.error('❌ Failed to send password reset email:', emailError);

      // For development: Log the token if email fails
      if (process.env.NODE_ENV !== 'production') {
        console.log('🔧 DEVELOPMENT MODE: Reset token for testing:', rawToken);
        console.log('🔧 Use this token in Postman to test reset-password endpoint');
        console.log('🔧 Token expires at:', tokenExpiry.toISOString());
        
        // Re-save the token for testing purposes in development
        user.resetPasswordToken = hashedToken;
        user.resetPasswordExpires = tokenExpiry;
        await user.save();
        
        // Return success but inform about email issue
        return res.status(200).json({
          success: true,
          message: 'Password reset initiated. Check console logs for reset token (development mode).',
          dev_token: rawToken, // Only in development
          expires: tokenExpiry
        });
      }

      res.status(500).json({
        success: false,
        message: 'Failed to send password reset email. Please try again later.'
      });
    }

  } catch (error) {
    console.error('Forgot password error:', error);

    res.status(500).json({
      success: false,
      message: 'Internal server error during password reset request'
    });
  }
};

/**
 * Reset Password - Update password with reset token
 * POST /auth/reset-password
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
export const resetPassword = async (req, res) => {
  try {
    const { token, newPassword } = req.body;

    // Validate input
    if (!token || !newPassword) {
      return res.status(400).json({
        success: false,
        message: 'Reset token and new password are required'
      });
    }

    // Validate password strength
    if (newPassword.length < 6) {
      return res.status(400).json({
        success: false,
        message: 'Password must be at least 6 characters long'
      });
    }

    // Find user with reset token (we'll validate the token next)
    const users = await User.find({
      resetPasswordToken: { $exists: true, $ne: null },
      resetPasswordExpires: { $exists: true, $ne: null }
    });

    let targetUser = null;

    // Check each user to find the one with matching token
    for (const user of users) {
      const validation = validateResetToken(
        token, 
        user.resetPasswordToken, 
        user.resetPasswordExpires
      );

      if (validation.valid) {
        targetUser = user;
        break;
      }
    }

    if (!targetUser) {
      return res.status(400).json({
        success: false,
        message: 'Invalid or expired reset token'
      });
    }

    // Hash the new password (let User model handle hashing with pre-save middleware)
    targetUser.password = newPassword; // User model will hash this automatically
    targetUser.resetPasswordToken = undefined;
    targetUser.resetPasswordExpires = undefined;
    
    await targetUser.save();

    console.log(`✅ Password reset successful for user: ${targetUser.email}`);

    res.status(200).json({
      success: true,
      message: 'Password reset successful. You can now login with your new password.',
      data: {
        email: targetUser.email,
        resetAt: new Date().toISOString()
      }
    });

  } catch (error) {
    console.error('Reset password error:', error);

    res.status(500).json({
      success: false,
      message: 'Internal server error during password reset'
    });
  }
};

/**
 * Request Password Reset OTP - Send OTP via email
 * POST /auth/request-password-reset-otp
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
export const requestPasswordResetOTP = async (req, res) => {
  try {
    const { email } = req.body;

    // Validate input
    if (!email) {
      return res.status(400).json({
        success: false,
        message: 'Email is required'
      });
    }

    // Validate email format
    const emailRegex = /^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/;
    if (!emailRegex.test(email)) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a valid email address'
      });
    }

    // Find user by email
    const user = await User.findByEmail(email.toLowerCase().trim());
    
    // Always return success to prevent email enumeration attacks
    const successResponse = {
      success: true,
      message: 'If your email is registered with us, you will receive a password reset OTP shortly.',
      expiryMinutes: 10
    };

    if (!user) {
      // Log the attempt for security monitoring
      console.log(`🚨 Password reset OTP attempted for non-existent email: ${email}`);
      return res.status(200).json(successResponse);
    }

    // Generate OTP package (6-digit OTP + 10-minute expiry)
    const { otp, expiryDate } = generateOTPPackage(6, 10);

    // Save OTP to user record
    user.resetPasswordOTP = otp;
    user.resetPasswordOTPExpires = expiryDate;
    await user.save();

    // Send OTP email
    try {
      await sendPasswordResetOTP(email, otp, user.name, 10);
      
      console.log(`✅ Password reset OTP sent to: ${email}`);
      console.log(`🔑 OTP: ${otp.substring(0, 2)}**** (expires: ${expiryDate.toISOString()})`);
      
      res.status(200).json(successResponse);

    } catch (emailError) {
      // Clear the OTP if email fails
      user.resetPasswordOTP = undefined;
      user.resetPasswordOTPExpires = undefined;
      await user.save();

      console.error('❌ Failed to send password reset OTP email:', emailError);

      // For development: Log the OTP if email fails
      if (process.env.NODE_ENV !== 'production') {
        console.log('🔧 DEVELOPMENT MODE: OTP for testing:', otp);
        console.log('🔧 Use this OTP in frontend to test reset-password-otp endpoint');
        console.log('🔧 OTP expires at:', expiryDate.toISOString());
        
        // Re-save the OTP for testing purposes in development
        user.resetPasswordOTP = otp;
        user.resetPasswordOTPExpires = expiryDate;
        await user.save();
        
        // Return success but inform about email issue
        return res.status(200).json({
          success: true,
          message: 'Password reset OTP generated. Check console logs for OTP (development mode).',
          dev_otp: otp, // Only in development
          expires: expiryDate,
          expiryMinutes: 10
        });
      }

      res.status(500).json({
        success: false,
        message: 'Failed to send password reset OTP. Please try again later.'
      });
    }

  } catch (error) {
    console.error('Request password reset OTP error:', error);

    res.status(500).json({
      success: false,
      message: 'Internal server error during password reset OTP request'
    });
  }
};

/**
 * Reset Password with OTP - Update password using OTP
 * POST /auth/reset-password-otp
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
export const resetPasswordWithOTP = async (req, res) => {
  try {
    const { email, otp, newPassword } = req.body;

    // Validate input
    if (!email || !otp || !newPassword) {
      return res.status(400).json({
        success: false,
        message: 'Email, OTP, and new password are required'
      });
    }

    // Validate email format
    const emailRegex = /^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/;
    if (!emailRegex.test(email)) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a valid email address'
      });
    }

    // Validate password length
    if (newPassword.length < 6) {
      return res.status(400).json({
        success: false,
        message: 'Password must be at least 6 characters long'
      });
    }

    // Validate OTP format (should be 6 digits)
    if (!/^\d{6}$/.test(otp)) {
      return res.status(400).json({
        success: false,
        message: 'OTP must be a 6-digit number'
      });
    }

    // Find user by email
    const user = await User.findByEmail(email.toLowerCase().trim());
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    // Check if user has an OTP set
    if (!user.resetPasswordOTP || !user.resetPasswordOTPExpires) {
      return res.status(400).json({
        success: false,
        message: 'No valid OTP found. Please request a new password reset OTP.',
        errorCode: 'NO_OTP_FOUND'
      });
    }

    // Validate OTP - ADD DEBUG LOGGING
    console.log('🔍 OTP Validation Debug:', {
      providedOTP: otp,
      storedOTP: user.resetPasswordOTP,
      expiryDate: user.resetPasswordOTPExpires,
      email: user.email
    });
    
    const validation = validateOTP(otp, user.resetPasswordOTP, user.resetPasswordOTPExpires);
    
    console.log('🔍 OTP Validation Result:', validation);
    
    if (!validation.valid) {
      let message = 'Invalid OTP';
      let errorCode = validation.errorCode;

      console.log('❌ OTP Validation Failed:', {
        errorCode: validation.errorCode,
        reason: validation.reason,
        email: user.email
      });

      if (validation.errorCode === 'EXPIRED_OTP') {
        message = 'OTP has expired. Please request a new password reset OTP.';
        
        // Clear expired OTP
        user.resetPasswordOTP = undefined;
        user.resetPasswordOTPExpires = undefined;
        await user.save();
      } else if (validation.errorCode === 'INVALID_OTP') {
        message = 'Invalid OTP code. Please check your email and try again.';
      }

      return res.status(400).json({
        success: false,
        message,
        errorCode,
        reason: validation.reason
      });
    }
    
    console.log('✅ OTP Validation Successful - proceeding with password reset');

    // Update password (User model pre-save hook will hash it)
    user.password = newPassword;
    
    // Clear OTP after successful use
    user.resetPasswordOTP = undefined;
    user.resetPasswordOTPExpires = undefined;
    
    // Also clear any existing token-based reset data for security
    user.resetPasswordToken = undefined;
    user.resetPasswordExpires = undefined;
    
    await user.save();

    console.log(`✅ Password reset successful for user: ${user.email}`);

    // Generate new JWT token for immediate login
    const token = generateToken({
      userId: user._id.toString(),
      role: user.role
    });

    // Prepare user object for response
    const userResponse = {
      id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt
    };

    // Add organization name to response for NGOs
    if (user.role === 'ngo' && user.organizationName) {
      userResponse.organizationName = user.organizationName;
    }

    res.status(200).json({
      success: true,
      message: 'Password reset successful! You are now logged in.',
      token,
      user: userResponse
    });

  } catch (error) {
    console.error('Reset password with OTP error:', error);

    // Handle mongoose validation errors
    if (error.name === 'ValidationError') {
      const validationErrors = Object.values(error.errors).map(err => err.message);
      return res.status(400).json({
        success: false,
        message: validationErrors.join(', ')
      });
    }

    res.status(500).json({
      success: false,
      message: 'Internal server error during password reset'
    });
  }
};

/**
 * Check OTP Status - Get remaining time for current OTP
 * POST /auth/check-otp-status
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
export const checkOTPStatus = async (req, res) => {
  try {
    const { email } = req.body;

    // Validate input
    if (!email) {
      return res.status(400).json({
        success: false,
        message: 'Email is required'
      });
    }

    // Find user by email
    const user = await User.findByEmail(email.toLowerCase().trim());
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    // Check if user has an active OTP
    if (!user.resetPasswordOTP || !user.resetPasswordOTPExpires) {
      return res.status(200).json({
        success: true,
        hasActiveOTP: false,
        message: 'No active OTP found'
      });
    }

    // Get time remaining
    const timeRemaining = getOTPTimeRemaining(user.resetPasswordOTPExpires);

    if (timeRemaining.expired) {
      // Clear expired OTP
      user.resetPasswordOTP = undefined;
      user.resetPasswordOTPExpires = undefined;
      await user.save();

      return res.status(200).json({
        success: true,
        hasActiveOTP: false,
        message: 'OTP has expired'
      });
    }

    res.status(200).json({
      success: true,
      hasActiveOTP: true,
      timeRemaining: timeRemaining,
      expiresAt: user.resetPasswordOTPExpires,
      message: `OTP is valid for ${timeRemaining.formattedTime} more`
    });

  } catch (error) {
    console.error('Check OTP status error:', error);

    res.status(500).json({
      success: false,
      message: 'Internal server error while checking OTP status'
    });
  }
};

export default {
  register,
  login,
  getProfile,
  logout,
  refreshToken,
  forgotPassword,
  resetPassword,
  requestPasswordResetOTP,
  resetPasswordWithOTP,
  checkOTPStatus
};